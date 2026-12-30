-- 0426: who may read a product's file. Any failure RAISEs. Everything is this test's own and rolled back.
\set ON_ERROR_STOP on
BEGIN;
INSERT INTO auth.users (id, email) VALUES
  ('a0000000-0000-0000-0000-000000000009', 'academy-smoke-reader@example.invalid'),
  ('a0000000-0000-0000-0000-00000000000a', 'academy-smoke-nobuy@example.invalid');
CREATE FUNCTION pg_temp.act(u text) RETURNS void LANGUAGE sql AS $$
  SELECT set_config('request.jwt.claims', json_build_object('sub', 'a0000000-0000-0000-0000-00000000000' || u)::text, true) $$;
CREATE FUNCTION pg_temp.expect(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$
  BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION 'ACADEMY FILE WALL BROKEN: %', what; END IF; END $$;
CREATE FUNCTION pg_temp.blocked(q text, what text) RETURNS void LANGUAGE plpgsql AS $$
  DECLARE n bigint;
  BEGIN
    BEGIN EXECUTE q; GET DIAGNOSTICS n = ROW_COUNT; EXCEPTION WHEN insufficient_privilege THEN RETURN; END;
    PERFORM pg_temp.expect(n = 0, what);
  END $$;

INSERT INTO academy_product_files (product_id, path, label) VALUES ('digital', 'smoke/digital.pdf', 'Book');
INSERT INTO storage.objects (bucket_id, name) VALUES ('academy-media', 'smoke/digital.pdf');
-- The reader holds the Complete Academy, which includes the digital book.
INSERT INTO academy_entitlements (user_id, product_id, source)
  VALUES ('a0000000-0000-0000-0000-000000000009', 'complete-academy', 'grant');
INSERT INTO academy_orders (user_id, product_id, price_cents, square_order_id)
  VALUES ('a0000000-0000-0000-0000-000000000009', 'printed', 5900, 'smoke-ship');

SELECT pg_temp.act('9'); SET LOCAL ROLE authenticated;
SELECT pg_temp.expect((SELECT count(*) FROM academy_product_files WHERE path = 'smoke/digital.pdf') = 1, 'a bundle buyer cannot list the book');
-- Since 0444 the download is recorded first; then the file opens.
SELECT pg_temp.expect((SELECT count(*) FROM storage.objects WHERE name = 'smoke/digital.pdf') = 0, 'the book opens with no download recorded');
SELECT academy_record_download((SELECT id FROM academy_product_files WHERE path = 'smoke/digital.pdf'));
SELECT pg_temp.expect((SELECT count(*) FROM storage.objects WHERE name = 'smoke/digital.pdf') = 1, 'a bundle buyer cannot open the book');
SELECT pg_temp.blocked($q$INSERT INTO academy_product_files (product_id, path, label) VALUES ('digital', 'x', 'x')$q$, 'a buyer added a file');
SELECT pg_temp.blocked($q$DELETE FROM academy_product_files$q$, 'a buyer removed a file');
SELECT pg_temp.blocked($q$UPDATE academy_orders SET shipped_at = now()$q$, 'a buyer marked an order shipped');
RESET ROLE; SELECT pg_temp.act('a'); SET LOCAL ROLE authenticated;
SELECT pg_temp.expect((SELECT count(*) FROM academy_product_files WHERE path = 'smoke/digital.pdf') = 0, 'a non-buyer lists the book');
SELECT pg_temp.expect((SELECT count(*) FROM storage.objects WHERE name = 'smoke/digital.pdf') = 0, 'a non-buyer opens the book');
RESET ROLE; SET LOCAL ROLE anon;
SELECT pg_temp.blocked($q$SELECT * FROM academy_product_files$q$, 'a visitor lists files');
RESET ROLE;
ROLLBACK;
\echo 'ACADEMY FILES SMOKE: PASS'
