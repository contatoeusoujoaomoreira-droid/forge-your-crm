CREATE TABLE public.store_suppliers(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL,name text NOT NULL,document text,phone text,email text,address text,created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.store_suppliers TO authenticated;
GRANT ALL ON public.store_suppliers TO service_role;
ALTER TABLE public.store_suppliers ENABLE ROW LEVEL SECURITY;
CREATE POLICY supplier_owner ON public.store_suppliers TO authenticated USING(user_id=auth.uid()) WITH CHECK(user_id=auth.uid());
CREATE INDEX supplier_user_idx ON public.store_suppliers(user_id);
CREATE TABLE public.store_purchases(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL,supplier_id uuid NOT NULL REFERENCES public.store_suppliers(id),invoice_number text,items jsonb NOT NULL,total numeric NOT NULL CHECK(total>0),created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.store_purchases TO authenticated;
GRANT ALL ON public.store_purchases TO service_role;
ALTER TABLE public.store_purchases ENABLE ROW LEVEL SECURITY;
CREATE POLICY purchase_owner ON public.store_purchases FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE INDEX purchase_user_idx ON public.store_purchases(user_id);
CREATE TABLE public.store_payables(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL,purchase_id uuid NOT NULL UNIQUE REFERENCES public.store_purchases(id),amount numeric NOT NULL CHECK(amount>0),due_date date,paid_at timestamptz,created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.store_payables TO authenticated;
GRANT ALL ON public.store_payables TO service_role;
ALTER TABLE public.store_payables ENABLE ROW LEVEL SECURITY;
CREATE POLICY payable_owner ON public.store_payables FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE INDEX payable_user_idx ON public.store_payables(user_id);
CREATE OR REPLACE FUNCTION public.receive_store_purchase(p_supplier uuid,p_invoice text,p_due date,p_items jsonb,p_reference uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE uid uuid:=auth.uid();line jsonb;p public.products_services%ROWTYPE;qty numeric;cost numeric;total numeric:=0;next_cost numeric;pid uuid;seen uuid[]:='{}';
BEGIN
IF uid IS NULL THEN RAISE EXCEPTION 'Faça login'; END IF;
PERFORM pg_advisory_xact_lock(hashtext(uid::text));
IF EXISTS(SELECT 1 FROM public.store_purchases WHERE id=p_reference AND user_id=uid) THEN RETURN jsonb_build_object('id',p_reference,'existing',true);END IF;
IF NOT EXISTS(SELECT 1 FROM public.store_suppliers WHERE id=p_supplier AND user_id=uid) THEN RAISE EXCEPTION 'Fornecedor não pertence a esta conta';END IF;
IF jsonb_typeof(p_items) IS DISTINCT FROM 'array' OR jsonb_array_length(p_items) NOT BETWEEN 1 AND 200 THEN RAISE EXCEPTION 'Informe de 1 a 200 produtos';END IF;
FOR line IN SELECT value FROM jsonb_array_elements(p_items) ORDER BY value->>'id' LOOP
 pid:=(line->>'id')::uuid;qty:=(line->>'qty')::numeric;cost:=(line->>'cost')::numeric;
 IF pid IS NULL OR qty IS NULL OR cost IS NULL OR qty<=0 OR cost<0 OR qty>1000000000 OR cost>1000000000 OR pid=ANY(seen) THEN RAISE EXCEPTION 'Itens de compra inválidos';END IF;seen:=array_append(seen,pid);
 SELECT * INTO p FROM public.products_services WHERE id=pid AND user_id=uid AND item_type='product' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Produto não encontrado';END IF;
 IF p.cost_price IS NULL AND p.stock_qty>0 THEN RAISE EXCEPTION 'Informe o custo atual de % antes de calcular o custo médio',p.name;END IF;
 next_cost:=CASE WHEN p.stock_qty>0 THEN round((p.stock_qty*p.cost_price+qty*cost)/(p.stock_qty+qty),4) ELSE cost END;
 UPDATE public.products_services SET stock_qty=stock_qty+qty,cost_price=next_cost WHERE id=pid;
 INSERT INTO public.stock_movements(user_id,product_id,delta,balance_after,movement_type,reason,unit_cost,note) VALUES(uid,pid,qty,p.stock_qty+qty,'entrada_compra','Compra de fornecedor',cost,left(p_invoice,300));
 total:=total+qty*cost;
END LOOP;
IF total<=0 THEN RAISE EXCEPTION 'Compra deve ter valor maior que zero';END IF;
INSERT INTO public.store_purchases(id,user_id,supplier_id,invoice_number,items,total) VALUES(p_reference,uid,p_supplier,NULLIF(left(p_invoice,100),''),p_items,round(total,2));
INSERT INTO public.store_payables(user_id,purchase_id,amount,due_date) VALUES(uid,p_reference,round(total,2),p_due);
RETURN jsonb_build_object('id',p_reference,'total',round(total,2));END $$;
REVOKE EXECUTE ON FUNCTION public.receive_store_purchase(uuid,text,date,jsonb,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.receive_store_purchase(uuid,text,date,jsonb,uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.pay_store_purchase(p_payable uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Faça login';END IF;UPDATE public.store_payables SET paid_at=now() WHERE id=p_payable AND user_id=auth.uid() AND paid_at IS NULL;END $$;
REVOKE EXECUTE ON FUNCTION public.pay_store_purchase(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.pay_store_purchase(uuid) TO authenticated;
CREATE TABLE public.store_couriers(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL,name text NOT NULL,phone text,plate text,pix_key text,delivery_rate numeric NOT NULL DEFAULT 0 CHECK(delivery_rate>=0),created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.store_couriers TO authenticated;
GRANT ALL ON public.store_couriers TO service_role;
ALTER TABLE public.store_couriers ENABLE ROW LEVEL SECURITY;
CREATE POLICY courier_owner ON public.store_couriers TO authenticated USING(user_id=auth.uid()) WITH CHECK(user_id=auth.uid());
CREATE INDEX courier_user_idx ON public.store_couriers(user_id);
CREATE OR REPLACE FUNCTION public.dispatch_store_orders(p_orders uuid[],p_courier uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE uid uuid:=auth.uid();courier public.store_couriers%ROWTYPE;o public.store_orders%ROWTYPE;oid uuid;n integer:=0;
BEGIN IF uid IS NULL THEN RAISE EXCEPTION 'Faça login';END IF;
IF cardinality(p_orders) NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'Selecione de 1 a 100 pedidos';END IF;
SELECT * INTO courier FROM public.store_couriers WHERE id=p_courier AND user_id=uid;IF NOT FOUND THEN RAISE EXCEPTION 'Entregador não encontrado';END IF;
FOR oid IN SELECT DISTINCT unnest(p_orders) ORDER BY 1 LOOP
SELECT * INTO o FROM public.store_orders WHERE id=oid AND user_id=uid FOR UPDATE;
IF NOT FOUND OR o.status NOT IN ('separado','em expedição') OR o.shipping_method='pickup' OR NULLIF(o.address,'') IS NULL THEN RAISE EXCEPTION 'Há pedido que não está pronto para despacho';END IF;
UPDATE public.store_orders SET status='em transporte',delivery_info=delivery_info||jsonb_build_object('courier_id',courier.id,'courier_name',courier.name,'courier_phone',courier.phone,'cost',courier.delivery_rate,'dispatched_at',now(),'paid_at',NULL) WHERE id=oid;n:=n+1;
END LOOP;RETURN n;END $$;
REVOKE EXECUTE ON FUNCTION public.dispatch_store_orders(uuid[],uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.dispatch_store_orders(uuid[],uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.settle_store_delivery(p_order uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE o public.store_orders%ROWTYPE;cost numeric;
BEGIN IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Faça login';END IF;
SELECT * INTO o FROM public.store_orders WHERE id=p_order AND user_id=auth.uid() FOR UPDATE;
IF NOT FOUND OR o.status NOT IN ('entregue','concluído') THEN RAISE EXCEPTION 'Entrega não concluída';END IF;
IF o.delivery_info->>'paid_at' IS NOT NULL THEN RETURN;END IF;cost:=(o.delivery_info->>'cost')::numeric;
IF cost IS NULL OR cost<=0 THEN RAISE EXCEPTION 'Custo de entrega não informado';END IF;
INSERT INTO public.store_financial_entries(user_id,kind,amount,description) VALUES(auth.uid(),'operating',cost,'Entrega pedido #'||o.order_no);
UPDATE public.store_orders SET delivery_info=delivery_info||jsonb_build_object('paid_at',now()) WHERE id=o.id;END $$;
REVOKE EXECUTE ON FUNCTION public.settle_store_delivery(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.settle_store_delivery(uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.apply_stock_inventory(_items jsonb,_note text DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE uid uuid:=auth.uid();line jsonb;p public.products_services%ROWTYPE;pid uuid;expected numeric;counted numeric;seen uuid[]:='{}';n integer:=0;adjusted integer:=0;
BEGIN
IF uid IS NULL THEN RAISE EXCEPTION 'Faça login para auditar o estoque';END IF;
IF jsonb_typeof(_items) IS DISTINCT FROM 'array' OR jsonb_array_length(_items) NOT BETWEEN 1 AND 1000 THEN RAISE EXCEPTION 'Envie entre 1 e 1000 produtos';END IF;
FOR line IN SELECT value FROM jsonb_array_elements(_items) ORDER BY value->>'product_id' LOOP
pid:=(line->>'product_id')::uuid;expected:=(line->>'expected')::numeric;counted:=(line->>'counted')::numeric;
IF pid IS NULL OR expected IS NULL OR counted IS NULL OR expected<0 OR counted<0 OR counted>1000000000 OR pid=ANY(seen) THEN RAISE EXCEPTION 'Quantidade de inventário inválida';END IF;seen:=array_append(seen,pid);
SELECT * INTO p FROM public.products_services WHERE id=pid AND user_id=uid AND item_type='product' FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Produto não encontrado nesta conta';END IF;
IF p.stock_qty IS DISTINCT FROM expected THEN RAISE EXCEPTION 'O estoque de % mudou durante a contagem',p.name;END IF;
IF counted IS DISTINCT FROM expected THEN
 IF NULLIF(trim(_note),'') IS NULL THEN RAISE EXCEPTION 'Informe o motivo da divergência';END IF;
 UPDATE public.products_services SET stock_qty=counted WHERE id=pid;
 INSERT INTO public.stock_movements(user_id,product_id,delta,balance_after,movement_type,reason,note,unit_cost) VALUES(uid,pid,counted-expected,counted,'inventario','Auditoria por código de barras',left(_note,300),p.cost_price);adjusted:=adjusted+1;
END IF;n:=n+1;END LOOP;RETURN jsonb_build_object('ok',true,'counted',n,'adjusted',adjusted);END $$;