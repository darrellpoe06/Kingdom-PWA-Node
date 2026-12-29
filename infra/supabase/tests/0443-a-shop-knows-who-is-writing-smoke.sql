-- 0443 SMOKE — the shop reads its customers' names; a customer and another shop read none. Made-up people only. Rolls back.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0443')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '0443@test.local', '', jsonb_strip_nulls(jsonb_build_object('name', n)), now(), now()
  FROM (VALUES ('a', NULL), ('b', 'Tia Cole'), ('c', NULL)) v(k, n);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'shop-0443', 'A Shop', 'business'), (pg_temp.u('2'), 'other-0443', 'Another', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'June Park'), (pg_temp.u('2'), pg_temp.u('c'), 'owner', 'Ray Holt');
INSERT INTO business_messages (instance_id, customer_user_id, sender, sender_user_id, body) VALUES (pg_temp.u('1'), pg_temp.u('b'), 'customer', pg_temp.u('b'), 'hello');
CREATE OR REPLACE FUNCTION pg_temp.reads(k text, expected text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  SELECT coalesce(string_agg(name, ', '), 'none') INTO n FROM business_customer_names('shop-0443');
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true);
  IF n <> expected THEN RAISE EXCEPTION 'SHOP NAMES SMOKE FAIL: person % reads %', k, n; END IF;
END $$;
SELECT pg_temp.reads('a', 'Tia Cole'), pg_temp.reads('b', 'none'), pg_temp.reads('c', 'none');
SELECT 'SHOP NAMES SMOKE: PASS';
ROLLBACK;
