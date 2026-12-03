CREATE TABLE public.store_cash_sessions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, opened_at timestamptz NOT NULL DEFAULT now(), closed_at timestamptz, opening_amount numeric(14,2) NOT NULL DEFAULT 0 CHECK(opening_amount>=0), counted_amount numeric(14,2) CHECK(counted_amount>=0), expected_amount numeric(14,2), notes text);
GRANT SELECT ON public.store_cash_sessions TO authenticated; GRANT ALL ON public.store_cash_sessions TO service_role;
ALTER TABLE public.store_cash_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY cash_sessions_owner ON public.store_cash_sessions FOR SELECT TO authenticated USING(user_id=(select auth.uid()));
CREATE UNIQUE INDEX store_cash_one_open ON public.store_cash_sessions(user_id) WHERE closed_at IS NULL;
CREATE TABLE public.store_financial_entries (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, session_id uuid REFERENCES public.store_cash_sessions(id), kind text NOT NULL CHECK(kind IN ('supply','withdrawal','operating','fixed')), amount numeric(14,2) NOT NULL CHECK(amount>0), description text NOT NULL CHECK(char_length(description) BETWEEN 1 AND 500), occurred_at timestamptz NOT NULL DEFAULT now(), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.store_financial_entries TO authenticated; GRANT ALL ON public.store_financial_entries TO service_role;
ALTER TABLE public.store_financial_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY financial_entries_owner ON public.store_financial_entries FOR SELECT TO authenticated USING(user_id=(select auth.uid()));
CREATE INDEX store_financial_owner_date ON public.store_financial_entries(user_id,occurred_at);
ALTER TABLE public.store_orders ADD COLUMN cash_session_id uuid REFERENCES public.store_cash_sessions(id);
CREATE INDEX store_orders_cash_session ON public.store_orders(cash_session_id);
CREATE OR REPLACE FUNCTION public.store_cash_action(p_action text,p_amount numeric DEFAULT 0,p_description text DEFAULT '',p_kind text DEFAULT 'operating') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); s public.store_cash_sessions; expected numeric;
BEGIN
IF uid IS NULL THEN RAISE EXCEPTION 'Sessão necessária'; END IF;
PERFORM pg_advisory_xact_lock(hashtext(uid::text));
IF p_amount IS NULL OR p_amount<0 OR p_amount>999999999 THEN RAISE EXCEPTION 'Valor inválido'; END IF;
SELECT * INTO s FROM public.store_cash_sessions WHERE user_id=uid AND closed_at IS NULL FOR UPDATE;
IF p_action='open' THEN
 IF s.id IS NOT NULL THEN RAISE EXCEPTION 'Já existe um caixa aberto'; END IF;
 INSERT INTO public.store_cash_sessions(user_id,opening_amount,notes) VALUES(uid,round(p_amount,2),left(p_description,500)) RETURNING * INTO s;
ELSIF p_action='entry' THEN
 IF p_kind NOT IN ('supply','withdrawal','operating','fixed') OR p_amount<=0 OR length(trim(p_description))=0 OR length(p_description)>500 THEN RAISE EXCEPTION 'Informe tipo, valor e descrição'; END IF;
 IF p_kind IN ('supply','withdrawal') AND s.id IS NULL THEN RAISE EXCEPTION 'Abra o caixa primeiro'; END IF;
 INSERT INTO public.store_financial_entries(user_id,session_id,kind,amount,description) VALUES(uid,CASE WHEN p_kind IN ('supply','withdrawal') THEN s.id ELSE NULL END,p_kind,round(p_amount,2),trim(p_description));
ELSIF p_action='close' THEN
 IF s.id IS NULL THEN RAISE EXCEPTION 'Nenhum caixa aberto'; END IF;
 SELECT s.opening_amount+coalesce((SELECT sum(total) FROM public.store_orders WHERE user_id=uid AND cash_session_id=s.id AND status<>'cancelado' AND lower(payment_status) IN ('pago','paid','approved','completed') AND lower(payment_method) IN ('dinheiro','cash')),0)+coalesce((SELECT sum(CASE WHEN kind='supply' THEN amount ELSE -amount END) FROM public.store_financial_entries WHERE user_id=uid AND session_id=s.id AND kind IN ('supply','withdrawal')),0) INTO expected;
 UPDATE public.store_cash_sessions SET closed_at=now(),counted_amount=round(p_amount,2),expected_amount=expected,notes=left(p_description,500) WHERE id=s.id RETURNING * INTO s;
ELSE RAISE EXCEPTION 'Ação inválida'; END IF;
RETURN to_jsonb(s);
END $$;
REVOKE ALL ON FUNCTION public.store_cash_action(text,numeric,text,text) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.store_cash_action(text,numeric,text,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.store_order_operational_snapshot() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE line jsonb; result jsonb:='[]'::jsonb; cost numeric;
BEGIN
IF NEW.channel='balcao' THEN
 PERFORM pg_advisory_xact_lock(hashtext(NEW.user_id::text));
 SELECT id INTO NEW.cash_session_id FROM public.store_cash_sessions WHERE user_id=NEW.user_id AND closed_at IS NULL;
ELSE NEW.cash_session_id:=NULL; END IF;
FOR line IN SELECT value FROM jsonb_array_elements(NEW.items) LOOP
 SELECT cost_price INTO cost FROM public.products_services WHERE id=(line->>'id')::uuid AND user_id=NEW.user_id;
 result:=result||jsonb_build_array((line-'cost_price')||jsonb_build_object('cost_price',cost));
END LOOP;
NEW.items:=result;
RETURN NEW;
END $$;
CREATE TRIGGER store_order_operational_snapshot BEFORE INSERT ON public.store_orders FOR EACH ROW EXECUTE FUNCTION public.store_order_operational_snapshot();