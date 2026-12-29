-- 0446 SMOKE — a roommate gives a cell and email; the owner reads first and latest; the tenant and a stranger read neither. Made-up people only. Rolls back.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0446')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '0446@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'homes-0446', 'Homes', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'June Park');
INSERT INTO rental_tenancies (id, instance_id, tenant_name, tenant_user_id) VALUES (pg_temp.u('3'), pg_temp.u('1'), 'Tia Cole', pg_temp.u('b'));
INSERT INTO tenancy_household (instance_id, tenancy_id, member_user_id, display_name, relationship) VALUES (pg_temp.u('1'), pg_temp.u('3'), pg_temp.u('c'), 'Lena Cole', 'Sister');
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN check_violation THEN n := 'not whole'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'ROOMMATE SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE say text := 'SELECT tell_us_how_to_reach_me(%L, %L, %L)::text'; seen text := format('SELECT coalesce(string_agg(name || '' '' || jsonb_array_length(told) || '' '' || coalesce(told -> 0 ->> ''phone'', ''-'') || '' '' || coalesce(told -> -1 ->> ''phone'', ''-''), '',''), ''nobody'') FROM who_else_lives_here(%L)', pg_temp.u('3'));
  rows text := 'SELECT count(*)::text FROM household_told_us WHERE user_id::text LIKE ''00000000-0000-4000-a000-0000000%0446''';
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('a', seen), 'Lena Cole 0 - -', 'the owner sees who else lives here before anything is given');
  PERFORM pg_temp.as_('c', format(say, pg_temp.u('3'), '(217) 555-0101', 'lena@test.local'));
  PERFORM pg_temp.as_('c', format(say, pg_temp.u('3'), '2175550102', ''));
  PERFORM pg_temp.as_('c', format(say, pg_temp.u('3'), '2175550102', 'lena@test.local'));
  PERFORM pg_temp.want(pg_temp.as_('a', seen), 'Lena Cole 2 2175550102 2175550101', 'the latest and the first, and the same thing twice is kept once');
  PERFORM pg_temp.want((SELECT email FROM household_told_us WHERE user_id = pg_temp.u('c') ORDER BY at DESC LIMIT 1), 'lena@test.local', 'an email left empty is not lost');
  PERFORM pg_temp.want(pg_temp.as_('c', format(say, pg_temp.u('3'), '555', '')), 'not whole', 'a short number is refused');
  PERFORM pg_temp.want(pg_temp.as_('b', format(say, pg_temp.u('3'), '2175550109', '')), 'refused', 'the tenant does not write a roommate''s');
  PERFORM pg_temp.want(pg_temp.as_('d', format(say, pg_temp.u('3'), '2175550109', '')), 'refused', 'nor a stranger');
  PERFORM pg_temp.want(pg_temp.as_('c', rows), '2', 'she reads her own');
  PERFORM pg_temp.want(pg_temp.as_('b', rows), '0', 'the tenant reads none of it');
  PERFORM pg_temp.want(pg_temp.as_('d', rows), '0', 'nor a stranger');
  PERFORM pg_temp.want(pg_temp.as_('b', seen), 'nobody', 'the list is for the people who run the home');
END $$;
SELECT 'ROOMMATE SMOKE: PASS';
ROLLBACK;
