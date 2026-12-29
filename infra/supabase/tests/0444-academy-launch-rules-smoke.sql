-- 0444: the download record and the proved email address. Any failure RAISEs. Rolled back.
\set ON_ERROR_STOP on
BEGIN;
INSERT INTO auth.users (id, email) VALUES
  ('a0000000-0000-0000-0000-00000000000b', 'academy-smoke-taker@example.invalid'),
  ('a0000000-0000-0000-0000-00000000000c', 'academy-smoke-other@example.invalid');
CREATE FUNCTION pg_temp.act(u text) RETURNS void LANGUAGE sql AS $$
  SELECT set_config('request.jwt.claims', json_build_object('sub', 'a0000000-0000-0000-0000-00000000000' || u)::text, true) $$;
CREATE FUNCTION pg_temp.expect(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$
  BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION 'ACADEMY LAUNCH RULE BROKEN: %', what; END IF; END $$;
CREATE FUNCTION pg_temp.refused(q text, what text) RETURNS void LANGUAGE plpgsql AS $$
  DECLARE n bigint;
  BEGIN
    BEGIN EXECUTE q; GET DIAGNOSTICS n = ROW_COUNT; EXCEPTION WHEN insufficient_privilege OR raise_exception THEN RETURN; END;
    PERFORM pg_temp.expect(n = 0, what);
  END $$;

INSERT INTO academy_customers (user_id, full_name) VALUES ('a0000000-0000-0000-0000-00000000000b', 'Taker');
INSERT INTO academy_product_files (id, product_id, path, label)
  VALUES ('b0000000-0000-0000-0000-000000000001', 'workbook', 'smoke/workbook.pdf', 'Workbook');
INSERT INTO academy_entitlements (user_id, product_id, source) VALUES ('a0000000-0000-0000-0000-00000000000b', 'workbook', 'grant');

SELECT pg_temp.act('b'); SET LOCAL ROLE authenticated;
SELECT pg_temp.refused($q$UPDATE academy_customers SET verified_email = 'x@example.invalid'$q$, 'a student proved their own address');
SELECT pg_temp.refused($q$INSERT INTO academy_downloads (user_id, product_id, path) VALUES (auth.uid(), 'workbook', 'x')$q$, 'a student wrote a download record');
SELECT academy_record_download('b0000000-0000-0000-0000-000000000001');
SELECT academy_record_download('b0000000-0000-0000-0000-000000000001');
SELECT pg_temp.expect((SELECT count(*) FROM academy_downloads) = 1, 'one file taken is one record');
SELECT pg_temp.refused($q$DELETE FROM academy_downloads$q$, 'a student erased the record');
RESET ROLE; SELECT pg_temp.act('c'); SET LOCAL ROLE authenticated;
SELECT pg_temp.expect((SELECT count(*) FROM academy_downloads) = 0, 'another student sees the record');
SELECT pg_temp.refused($q$SELECT academy_record_download('b0000000-0000-0000-0000-000000000001')$q$, 'a non-buyer recorded a download');
RESET ROLE; SET LOCAL ROLE anon;
SELECT pg_temp.refused($q$SELECT academy_record_download('b0000000-0000-0000-0000-000000000001')$q$, 'a visitor recorded a download');
RESET ROLE;
ROLLBACK;
\echo 'ACADEMY LAUNCH SMOKE: PASS'
