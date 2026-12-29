-- 0447 SMOKE — every name, cell and email is kept for a worker, a bus driver and a member; only the owner reads it. Made-up people only. Rolls back.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0447')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '0447@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'keeps-0447', 'Keeps', 'business'), (pg_temp.u('2'), 'other-0447', 'Other', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'June Park'), (pg_temp.u('1'), pg_temp.u('b'), 'member', 'Ray Holt'), (pg_temp.u('2'), pg_temp.u('c'), 'owner', 'Pat Low');
INSERT INTO bus_drivers (id, instance_id, display_name, phone, driver_role) VALUES (pg_temp.u('5'), pg_temp.u('1'), 'Hank Moss', '2175550101', 'driver');
INSERT INTO property_access_invites (id, instance_id, email, invited_phone, role_label, display_name, invited_by) VALUES (pg_temp.u('6'), pg_temp.u('1'), '12175550103@phone.poetech.us', NULL, 'field_worker', 'Paul Dean', pg_temp.u('a'));
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'KEPT SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE story text := 'SELECT coalesce(string_agg(coalesce(changes -> %L ->> ''was'', ''-'') || ''>'' || coalesce(changes -> %L ->> ''now'', ''-''), '' '' ORDER BY at, changes::text), ''none'') FROM first_to_latest(%L, ARRAY[%L::uuid]) WHERE changes ? %L'; f text;
BEGIN
  UPDATE bus_drivers SET phone = '(217) 555-0101' WHERE id = pg_temp.u('5'); -- the same number, written another way
  UPDATE bus_drivers SET phone = '2175550102', notes = 'x' WHERE id = pg_temp.u('5');
  f := format(story, 'cell', 'cell', 'bus_drivers', pg_temp.u('5'), 'cell');
  PERFORM pg_temp.want((SELECT count(*)::text FROM who_they_were WHERE subject = pg_temp.u('5') AND changes ? 'cell'), '2', 'the first and the new, and the same number twice is once');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT count(*)::text FROM first_to_latest(%L, ARRAY[%L::uuid])', 'bus_drivers', pg_temp.u('5'))), '2', 'the owner reads it');
  PERFORM pg_temp.want(pg_temp.as_('b', f), 'none', 'a member does not');
  PERFORM pg_temp.want(pg_temp.as_('c', f), 'none', 'nor the owner of another space');
  PERFORM pg_temp.want(pg_temp.as_('b', 'SELECT count(*)::text FROM who_they_were WHERE instance_id = ''' || pg_temp.u('1') || ''''), '0', 'nor by the table');
  PERFORM pg_temp.want(pg_temp.as_('a', 'WITH d AS (DELETE FROM who_they_were WHERE instance_id = ''' || pg_temp.u('1') || ''' RETURNING 1) SELECT count(*)::text FROM d'), 'refused', 'and nobody removes a line');
  PERFORM pg_temp.want((SELECT changes -> 'cell' ->> 'now' || ' ' || (changes ? 'email')::text FROM who_they_were WHERE subject = pg_temp.u('6')), '2175550103 false', 'a cell sign-in is a cell and not an email');
  UPDATE instance_members SET display_name = 'Ray Holt Jr' WHERE user_id = pg_temp.u('b') AND instance_id = pg_temp.u('1');
  PERFORM pg_temp.want((SELECT changes -> 'name' ->> 'was' FROM who_they_were WHERE record = 'instance_members' AND subject = pg_temp.u('b') AND changes -> 'name' ->> 'was' IS NOT NULL), 'Ray Holt', 'a member''s earlier name is kept');
  INSERT INTO contractors_1099 (id, instance_id, created_by, slug, name, phone) VALUES (pg_temp.u('7'), pg_temp.u('1'), pg_temp.u('a'), 'k-0447', 'Lee Ford', '2175550104');
  PERFORM pg_temp.want((SELECT changes -> 'name' ->> 'now' FROM who_they_were WHERE record = 'contractors_1099' AND subject = pg_temp.u('7')), 'Lee Ford', 'the 1099 list is kept too');
  DELETE FROM bus_drivers WHERE id = pg_temp.u('5');
  PERFORM pg_temp.want((SELECT count(*)::text FROM who_they_were WHERE subject = pg_temp.u('5')), '0', 'deleted for good is gone');
  DELETE FROM instance_members WHERE user_id = pg_temp.u('b') AND instance_id = pg_temp.u('1');
  PERFORM pg_temp.want((SELECT (count(*) > 0)::text FROM who_they_were WHERE record = 'instance_members' AND subject = pg_temp.u('b')), 'true', 'a seat that ends keeps its history');
END $$;
SELECT 'KEPT SMOKE: PASS';
ROLLBACK;
