CREATE OR REPLACE FUNCTION public.apply_stock_inventory(_items jsonb, _note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
  _line jsonb;
  _product public.products_services%ROWTYPE;
  _product_id uuid;
  _expected numeric;
  _counted numeric;
  _seen uuid[] := ARRAY[]::uuid[];
  _count integer := 0;
  _adjusted integer := 0;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Faça login para auditar o estoque.';
  END IF;
  IF jsonb_typeof(_items) IS DISTINCT FROM 'array' OR jsonb_array_length(_items) NOT BETWEEN 1 AND 1000 THEN
    RAISE EXCEPTION 'Envie entre 1 e 1000 produtos contados.';
  END IF;

  FOR _line IN SELECT value FROM jsonb_array_elements(_items) LOOP
    _product_id := (_line->>'product_id')::uuid;
    _expected := (_line->>'expected')::numeric;
    _counted := (_line->>'counted')::numeric;
    IF _product_id IS NULL OR _expected IS NULL OR _counted IS NULL OR _expected < 0 OR _counted < 0 OR _counted > 1000000000 THEN
      RAISE EXCEPTION 'Quantidade de inventário inválida.';
    END IF;
    IF _product_id = ANY(_seen) THEN
      RAISE EXCEPTION 'Há produtos repetidos na contagem.';
    END IF;
    _seen := array_append(_seen, _product_id);

    SELECT * INTO _product
      FROM public.products_services
      WHERE id = _product_id AND user_id = _uid AND item_type = 'product'
      FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Produto não encontrado nesta conta.';
    END IF;
    IF _product.stock_qty IS DISTINCT FROM _expected THEN
      RAISE EXCEPTION 'O estoque de % mudou durante a contagem. Atualize a tela e revise antes de salvar.', _product.name;
    END IF;

    UPDATE public.products_services SET stock_qty = _counted WHERE id = _product.id;
    IF _counted IS DISTINCT FROM _expected THEN
      INSERT INTO public.stock_movements(user_id, product_id, delta, balance_after, movement_type, reason, note)
      VALUES (_uid, _product.id, _counted - _expected, _counted, 'inventario', 'Auditoria por código de barras', NULLIF(left(_note, 300), ''));
      _adjusted := _adjusted + 1;
    END IF;
    _count := _count + 1;
  END LOOP;

  RETURN jsonb_build_object('ok', true, 'counted', _count, 'adjusted', _adjusted);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.apply_stock_inventory(jsonb, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.apply_stock_inventory(jsonb, text) TO authenticated, service_role;