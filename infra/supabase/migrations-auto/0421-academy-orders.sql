-- 0421: Academy orders. The payment server creates an order at the server's price and marks it paid only on
-- Square's signed word; a full refund takes back the access that order gave. Additive: one new table, two
-- functions only the payment server may call. No existing permission changes.
BEGIN;
SET LOCAL check_function_bodies = off;

CREATE TABLE IF NOT EXISTS public.academy_orders (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  buyer_email       text NOT NULL DEFAULT '',
  product_id        text NOT NULL REFERENCES public.academy_products(id),
  price_cents       integer NOT NULL CHECK (price_cents > 0),
  status            text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','refunded')),
  test              boolean NOT NULL DEFAULT false,
  square_order_id   text UNIQUE,
  square_payment_id text,
  created_at        timestamptz NOT NULL DEFAULT now(),
  paid_at           timestamptz,
  refunded_at       timestamptz
);

ALTER TABLE public.academy_orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_orders FROM anon, authenticated;
GRANT SELECT ON public.academy_orders TO authenticated;
GRANT ALL ON public.academy_orders TO service_role;
DROP POLICY IF EXISTS academy_orders_read ON public.academy_orders;
CREATE POLICY academy_orders_read ON public.academy_orders FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.academy_is_admin());

-- Square says a payment completed. Only a waiting order of ours is granted, once.
CREATE OR REPLACE FUNCTION public.academy_fulfil_order(p_square_order text, p_payment text, p_amount integer)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o academy_orders%ROWTYPE;
BEGIN
  SELECT * INTO o FROM academy_orders WHERE square_order_id = p_square_order FOR UPDATE;
  IF NOT FOUND THEN RETURN 'unknown'; END IF;
  IF o.status <> 'pending' THEN RETURN 'already'; END IF;
  IF p_amount IS NULL OR p_amount < o.price_cents THEN RETURN 'short'; END IF;
  UPDATE academy_orders SET status = 'paid', square_payment_id = p_payment, paid_at = now() WHERE id = o.id;
  IF o.user_id IS NULL THEN RETURN 'paid'; END IF;
  INSERT INTO academy_entitlements (user_id, product_id, source, order_ref)
    VALUES (o.user_id, o.product_id, 'purchase', o.id::text)
    ON CONFLICT (user_id, product_id) DO UPDATE
      SET source = 'purchase', order_ref = excluded.order_ref, granted_at = now(), revoked_at = NULL
      WHERE academy_entitlements.revoked_at IS NOT NULL;
  RETURN 'paid';
END $$;

-- A refund of the whole price takes back only what this order gave. A part refund changes nothing.
-- A refund heard before the payment closes the order, so the late payment word grants nothing.
CREATE OR REPLACE FUNCTION public.academy_refund_order(p_square_order text, p_refunded integer)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o academy_orders%ROWTYPE;
BEGIN
  SELECT * INTO o FROM academy_orders WHERE square_order_id = p_square_order FOR UPDATE;
  IF NOT FOUND THEN RETURN 'unknown'; END IF;
  IF o.status = 'refunded' THEN RETURN 'already'; END IF;
  IF p_refunded IS NULL OR p_refunded < o.price_cents THEN RETURN 'partial'; END IF;
  UPDATE academy_orders SET status = 'refunded', refunded_at = now() WHERE id = o.id;
  UPDATE academy_entitlements SET revoked_at = now() WHERE order_ref = o.id::text AND revoked_at IS NULL;
  RETURN 'refunded';
END $$;

REVOKE ALL ON FUNCTION public.academy_fulfil_order(text, text, integer), public.academy_refund_order(text, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.academy_fulfil_order(text, text, integer), public.academy_refund_order(text, integer)
  TO service_role;
COMMIT;
