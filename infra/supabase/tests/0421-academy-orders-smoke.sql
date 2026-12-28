-- 0421: orders and what they grant. Any failure RAISEs. Everything is this test's own and rolled back.
\set ON_ERROR_STOP on
BEGIN;
INSERT INTO auth.users (id, email) VALUES
  ('a0000000-0000-0000-0000-000000000007', 'academy-smoke-buyer@example.invalid'),
  ('a0000000-0000-0000-0000-000000000008', 'academy-smoke-other@example.invalid');
CREATE FUNCTION pg_temp.act(n int) RETURNS void LANGUAGE sql AS $$
  SELECT set_config('request.jwt.claims', json_build_object('sub', 'a0000000-0000-0000-0000-00000000000' || n)::text, true) $$;
CREATE FUNCTION pg_temp.expect(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$
  BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION 'ACADEMY ORDER WALL BROKEN: %', what; END IF; END $$;
CREATE FUNCTION pg_temp.denied(q text, what text) RETURNS void LANGUAGE plpgsql AS $$
  BEGIN
    BEGIN EXECUTE q; EXCEPTION WHEN insufficient_privilege THEN RETURN; END;
    PERFORM pg_temp.expect(false, what);
  END $$;
CREATE FUNCTION pg_temp.held() RETURNS boolean LANGUAGE sql AS $$
  SELECT EXISTS (SELECT 1 FROM public.academy_entitlements
    WHERE user_id = 'a0000000-0000-0000-0000-000000000007' AND product_id = 'investor' AND revoked_at IS NULL) $$;

INSERT INTO academy_orders (user_id, product_id, price_cents, square_order_id) VALUES
  ('a0000000-0000-0000-0000-000000000007', 'investor', 39700, 'smoke-sq-1'),
  ('a0000000-0000-0000-0000-000000000007', 'investor', 39700, 'smoke-sq-2');

SELECT pg_temp.act(7); SET LOCAL ROLE authenticated;
SELECT pg_temp.expect((SELECT count(*) FROM academy_orders WHERE square_order_id LIKE 'smoke-%') = 2, 'a buyer cannot see their orders');
SELECT pg_temp.denied($q$SELECT academy_fulfil_order('smoke-sq-1', 'p', 39700)$q$, 'a buyer marked their own order paid');
SELECT pg_temp.denied($q$SELECT academy_refund_order('smoke-sq-1', 39700)$q$, 'a buyer called the refund');
SELECT pg_temp.denied($q$UPDATE academy_orders SET status = 'paid'$q$, 'a buyer edited an order');
SELECT pg_temp.denied($q$INSERT INTO academy_orders (product_id, price_cents) VALUES ('investor', 1)$q$, 'a buyer wrote an order');
RESET ROLE;
SELECT pg_temp.act(8); SET LOCAL ROLE authenticated;
SELECT pg_temp.expect((SELECT count(*) FROM academy_orders WHERE square_order_id LIKE 'smoke-%') = 0, 'one student reads another’s orders');
RESET ROLE; SET LOCAL ROLE anon;
SELECT pg_temp.denied($q$SELECT * FROM academy_orders$q$, 'a visitor reads orders');
SELECT pg_temp.denied($q$SELECT academy_fulfil_order('smoke-sq-1', 'p', 39700)$q$, 'a visitor marked an order paid');
RESET ROLE; SET LOCAL ROLE service_role;
SELECT pg_temp.expect(academy_fulfil_order('smoke-none', 'p', 39700) = 'unknown', 'an order we never made was accepted');
SELECT pg_temp.expect(academy_fulfil_order('smoke-sq-1', 'p1', 100) = 'short', 'an underpayment was accepted');
SELECT pg_temp.expect(NOT pg_temp.held(), 'access came before payment');
SELECT pg_temp.expect(academy_fulfil_order('smoke-sq-1', 'p1', 39700) = 'paid', 'a paid order was not granted');
SELECT pg_temp.expect(pg_temp.held(), 'a paid order gave no access');
SELECT pg_temp.expect(academy_fulfil_order('smoke-sq-1', 'p1', 39700) = 'already', 'one payment counted twice');
SELECT pg_temp.expect(academy_refund_order('smoke-sq-1', 100) = 'partial' AND pg_temp.held(), 'a part refund took access');
SELECT pg_temp.expect(academy_refund_order('smoke-sq-1', 39700) = 'refunded', 'a full refund was not recorded');
SELECT pg_temp.expect(NOT pg_temp.held(), 'a refunded buyer kept access');
SELECT pg_temp.expect(academy_fulfil_order('smoke-sq-1', 'p1', 39700) = 'already' AND NOT pg_temp.held(), 'a replay restored access');
SELECT pg_temp.expect(academy_refund_order('smoke-sq-2', 39700) = 'refunded', 'a refund heard first was lost');
SELECT pg_temp.expect(academy_fulfil_order('smoke-sq-2', 'p2', 39700) = 'already' AND NOT pg_temp.held(), 'a late payment word granted a refunded order');
RESET ROLE;
ROLLBACK;
\echo 'ACADEMY ORDERS SMOKE: PASS'
