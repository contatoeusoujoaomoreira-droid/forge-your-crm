ALTER TABLE public.products_services ADD COLUMN IF NOT EXISTS ncm text, ADD COLUMN IF NOT EXISTS cfop text, ADD COLUMN IF NOT EXISTS csosn text, ADD COLUMN IF NOT EXISTS cst text, ADD COLUMN IF NOT EXISTS fiscal_origin text;
ALTER TABLE public.products_services ADD CONSTRAINT product_ncm_format CHECK(ncm IS NULL OR ncm ~ '^[0-9]{8}$'), ADD CONSTRAINT product_cfop_format CHECK(cfop IS NULL OR cfop ~ '^[123567][0-9]{3}$'), ADD CONSTRAINT product_csosn_format CHECK(csosn IS NULL OR csosn IN ('101','102','103','201','202','203','300','400','500','900')), ADD CONSTRAINT product_cst_format CHECK(cst IS NULL OR cst ~ '^[0-9]{2}$'), ADD CONSTRAINT product_origin_format CHECK(fiscal_origin IS NULL OR fiscal_origin ~ '^[0-8]$');
ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS customer_document text, ADD COLUMN IF NOT EXISTS fiscal_access_key text, ADD COLUMN IF NOT EXISTS fiscal_qr_url text, ADD COLUMN IF NOT EXISTS fiscal_number text, ADD COLUMN IF NOT EXISTS fiscal_series text, ADD COLUMN IF NOT EXISTS fiscal_protocol text, ADD COLUMN IF NOT EXISTS fiscal_issued_at timestamptz, ADD COLUMN IF NOT EXISTS delivery_info jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.store_orders ADD CONSTRAINT order_fiscal_key_format CHECK(fiscal_access_key IS NULL OR fiscal_access_key ~ '^[0-9]{44}$'), ADD CONSTRAINT order_fiscal_number_format CHECK(fiscal_number IS NULL OR fiscal_number ~ '^[0-9]{1,9}$'), ADD CONSTRAINT order_fiscal_series_format CHECK(fiscal_series IS NULL OR fiscal_series ~ '^[0-9]{1,3}$'), ADD CONSTRAINT order_fiscal_protocol_format CHECK(fiscal_protocol IS NULL OR fiscal_protocol ~ '^[0-9]{15}$'), ADD CONSTRAINT order_fiscal_qr_format CHECK(fiscal_qr_url IS NULL OR (length(fiscal_qr_url)<=4096 AND fiscal_qr_url ~ '^https://[a-zA-Z0-9.-]+\.gov\.br(:443)?([/?#].*)?$'));
CREATE OR REPLACE FUNCTION public.store_fiscal_snapshot() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE line jsonb; result jsonb:='[]'::jsonb; p public.products_services%ROWTYPE;
BEGIN
FOR line IN SELECT value FROM jsonb_array_elements(NEW.items) LOOP
 SELECT * INTO p FROM public.products_services WHERE id=(line->>'id')::uuid AND user_id=NEW.user_id;
 result:=result||jsonb_build_array((line-'ncm'-'cfop'-'csosn'-'cst'-'fiscal_origin'-'sku'-'unit'-'variant')||jsonb_build_object('ncm',p.ncm,'cfop',p.cfop,'csosn',p.csosn,'cst',p.cst,'fiscal_origin',p.fiscal_origin,'sku',p.sku,'unit',p.unit,'variant',p.metadata->'attributes'));
END LOOP;NEW.items:=result;RETURN NEW;END $$;
CREATE TRIGGER z_store_fiscal_snapshot BEFORE INSERT ON public.store_orders FOR EACH ROW EXECUTE FUNCTION public.store_fiscal_snapshot();
REVOKE EXECUTE ON FUNCTION public.store_fiscal_snapshot() FROM PUBLIC,anon,authenticated;
CREATE TABLE public.user_push_subscriptions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL,endpoint text NOT NULL,subscription jsonb NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),UNIQUE(user_id,endpoint));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.user_push_subscriptions TO authenticated;
GRANT ALL ON public.user_push_subscriptions TO service_role;
ALTER TABLE public.user_push_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY push_subscriptions_owner ON public.user_push_subscriptions TO authenticated USING(user_id=auth.uid()) WITH CHECK(user_id=auth.uid());
CREATE INDEX push_subscriptions_user ON public.user_push_subscriptions(user_id);
CREATE TABLE public.store_push_credentials(singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),public_key text NOT NULL,private_key text NOT NULL,dispatch_url text NOT NULL);
GRANT ALL ON public.store_push_credentials TO service_role;
ALTER TABLE public.store_push_credentials ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.omni_order_doorbell() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE uid uuid;
BEGIN
IF TG_OP='DELETE' THEN FOR uid IN SELECT DISTINCT user_id FROM old_rows LOOP PERFORM realtime.send('{}'::jsonb,'orders-changed','omni-orders:'||uid::text,true);END LOOP;
ELSIF TG_OP='UPDATE' THEN FOR uid IN SELECT user_id FROM new_rows UNION SELECT user_id FROM old_rows LOOP PERFORM realtime.send('{}'::jsonb,'orders-changed','omni-orders:'||uid::text,true);END LOOP;
ELSE FOR uid IN SELECT DISTINCT user_id FROM new_rows LOOP PERFORM realtime.send('{}'::jsonb,'orders-changed','omni-orders:'||uid::text,true);END LOOP;END IF;
RETURN NULL;END $$;
CREATE POLICY omni_orders_private_topic ON realtime.messages FOR SELECT TO authenticated USING(realtime.topic()='omni-orders:'||auth.uid()::text);
CREATE TRIGGER omni_orders_insert AFTER INSERT ON public.store_orders REFERENCING NEW TABLE AS new_rows FOR EACH STATEMENT EXECUTE FUNCTION public.omni_order_doorbell();
CREATE TRIGGER omni_orders_update AFTER UPDATE ON public.store_orders REFERENCING NEW TABLE AS new_rows OLD TABLE AS old_rows FOR EACH STATEMENT EXECUTE FUNCTION public.omni_order_doorbell();
CREATE TRIGGER omni_orders_delete AFTER DELETE ON public.store_orders REFERENCING OLD TABLE AS old_rows FOR EACH STATEMENT EXECUTE FUNCTION public.omni_order_doorbell();
REVOKE EXECUTE ON FUNCTION public.omni_order_doorbell() FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.omni_order_push() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE cfg public.store_push_credentials%ROWTYPE; o record;
BEGIN
SELECT * INTO cfg FROM public.store_push_credentials WHERE singleton=true;
IF NOT FOUND THEN RETURN NULL; END IF;
FOR o IN SELECT id,user_id FROM new_rows WHERE status IN ('novo','pending') LOOP
 IF EXISTS(SELECT 1 FROM public.user_push_subscriptions WHERE user_id=o.user_id) THEN
  PERFORM net.http_post(url:=cfg.dispatch_url,headers:=jsonb_build_object('Content-Type','application/json','x-omni-push-signature',encode(extensions.hmac(o.id::text,cfg.private_key,'sha256'),'hex')),body:=jsonb_build_object('action','dispatch','order_id',o.id),timeout_milliseconds:=5000);
 END IF;
END LOOP;RETURN NULL;
EXCEPTION WHEN OTHERS THEN RAISE WARNING 'Push dispatch unavailable; order preserved'; RETURN NULL;
END $$;
CREATE TRIGGER omni_orders_push AFTER INSERT ON public.store_orders REFERENCING NEW TABLE AS new_rows FOR EACH STATEMENT EXECUTE FUNCTION public.omni_order_push();
REVOKE EXECUTE ON FUNCTION public.omni_order_push() FROM PUBLIC,anon,authenticated;