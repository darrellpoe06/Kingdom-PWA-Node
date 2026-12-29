-- 0442 SMOKE — the office sees who came and says yes; nobody joins by signing in. Reads its own made-up people only, never a real visitor's name. Rolls back. PASS prints 'WHO CAME SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0442')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, '', jsonb_strip_nulls(jsonb_build_object('name', n)), now(), now()
  FROM (VALUES ('a', 'office0442@test.local', NULL), ('b', 'grace.bell@test.local', 'Grace Bell'), ('c', '15550100442@phone.poetech.us', 'Sam Hill'), ('d', 'member0442@test.local', NULL), ('e', 'elsewhere0442@test.local', 'Not Here'), ('f', 'grace.b@test.local', NULL)) v(k, m, n);
INSERT INTO instances (id, slug, display_name, instance_type) SELECT pg_temp.u('0'), 'colg', 'The Church', 'church' WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = 'colg');
CREATE OR REPLACE FUNCTION pg_temp.ch() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT id FROM instances WHERE slug = 'colg' $$;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.ch(), pg_temp.u('a'), 'admin', 'Office'), (pg_temp.ch(), pg_temp.u('d'), 'member', 'Ann Lee');
INSERT INTO bus_drivers (instance_id, display_name, phone, driver_role) VALUES (pg_temp.ch(), 'Deacon Hill', '(555) 010-0442', 'driver');
INSERT INTO usage_events (owner, kind, name, door) VALUES (pg_temp.u('b'), 'view', 'home', 'lovecorner'), (pg_temp.u('c'), 'view', 'home', 'lovecorner'), (pg_temp.u('d'), 'view', 'home', 'lovecorner'), (pg_temp.u('e'), 'view', 'home', 'tlc'), (pg_temp.u('f'), 'view', 'home', 'lovecorner');
INSERT INTO person_links (primary_user, door_user) VALUES (pg_temp.u('b'), pg_temp.u('f'));
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'WHO CAME SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
DO $$
DECLARE list text := 'SELECT coalesce(string_agg(name || coalesce('' ('' || nullif(array_to_string(written, ''; ''), '''') || '')'', '''') || CASE WHEN visitor THEN '' visitor'' ELSE '''' END, '' | '' ORDER BY name), ''nobody'') FROM church_newcomers() WHERE user_id::text LIKE ''00000000-0000-4000-a000-0000000%0442'''; go text := 'SELECT answer_newcomer(%L, %L)';
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('a', list), 'Grace Bell | Sam Hill (Deacon Hill, on the bus ministry)', 'the office sees who came, and whom it had written down');
  PERFORM pg_temp.want(pg_temp.as_('d', list), 'nobody', 'a member does not');
  PERFORM pg_temp.want(pg_temp.as_('b', list), 'nobody', 'nor somebody who came');
  PERFORM pg_temp.want(pg_temp.as_('b', format(go, pg_temp.u('b'), 'member')), 'refused', 'nobody brings themselves in');
  PERFORM pg_temp.want(pg_temp.as_('d', format(go, pg_temp.u('b'), 'member')), 'refused', 'a member brings nobody in');
  PERFORM pg_temp.want(pg_temp.as_('a', format(go, pg_temp.u('e'), 'member')), 'refused', 'the office reaches nobody who did not come');
  PERFORM pg_temp.want(pg_temp.as_('a', format(go, pg_temp.u('b'), 'visitor')), 'Grace Bell', 'a visitor');
  PERFORM pg_temp.want((SELECT count(*)::text FROM instance_members WHERE user_id = pg_temp.u('b')), '0', 'joins nothing');
  PERFORM pg_temp.want(pg_temp.as_('a', format(go, pg_temp.u('b'), 'member')), 'Grace Bell', 'and is brought in later');
  PERFORM pg_temp.want((SELECT display_name || ' ' || role FROM instance_members WHERE user_id = pg_temp.u('b') AND instance_id = pg_temp.ch()), 'Grace Bell member', 'as a member, by the name she gave');
  PERFORM pg_temp.want(pg_temp.as_('a', list), 'Sam Hill (Deacon Hill, on the bus ministry)', 'and is off the list');
  RAISE NOTICE 'WHO CAME SMOKE: PASS';
END $$;
SELECT 'WHO CAME SMOKE: PASS';
ROLLBACK;
