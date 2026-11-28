CREATE TABLE public.store_coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  code text NOT NULL,
  discount_type text NOT NULL DEFAULT 'percent',
  discount_value numeric NOT NULL DEFAULT 0,
  min_order numeric NOT NULL DEFAULT 0,
  max_uses integer,
  used_count integer NOT NULL DEFAULT 0,
  expires_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT store_coupons_type CHECK (discount_type IN ('percent','fixed')),
  CONSTRAINT store_coupons_value CHECK (discount_value >= 0)
);
CREATE UNIQUE INDEX store_coupons_user_code ON public.store_coupons (user_id, upper(code));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.store_coupons TO authenticated;
GRANT ALL ON public.store_coupons TO service_role;
ALTER TABLE public.store_coupons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner manages store coupons" ON public.store_coupons FOR ALL TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS discount numeric NOT NULL DEFAULT 0;
ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS coupon_code text;
ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS shipping_method text;

CREATE OR REPLACE FUNCTION public.redeem_store_coupon(_user uuid, _code text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _id uuid;
BEGIN
  UPDATE public.store_coupons SET used_count = used_count + 1
   WHERE user_id = _user AND upper(code) = upper(_code) AND is_active
     AND (max_uses IS NULL OR used_count < max_uses)
     AND (expires_at IS NULL OR expires_at > now())
  RETURNING id INTO _id;
  RETURN _id IS NOT NULL;
END $$;
REVOKE EXECUTE ON FUNCTION public.redeem_store_coupon(uuid, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.redeem_store_coupon(uuid, text) TO service_role;