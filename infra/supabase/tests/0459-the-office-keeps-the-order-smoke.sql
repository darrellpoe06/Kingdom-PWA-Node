-- 0459 SMOKE: the church office keeps the order of service and its other areas, and nothing of the money or the people. Made-up people. Rolls back.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0459')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '0459@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'office-0459', 'Practice church', 'church'), (pg_temp.u('2'), 'office-0459-b', 'Another church', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'June Park'), (pg_temp.u('1'), pg_temp.u('b'), 'member', 'Ray Holt'), (pg_temp.u('1'), pg_temp.u('c'), 'member', 'Ann Lee');
INSERT INTO church_service_programs (id, instance_id, service_date, service_type, title) VALUES (pg_temp.u('5'), pg_temp.u('1'), '2027-01-03', 'sunday', 'Order of Worship'), (pg_temp.u('6'), pg_temp.u('2'), '2027-01-03', 'sunday', 'Theirs');
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR raise_exception THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'OFFICE ORDER SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE t text;
  line text := format('WITH d AS (INSERT INTO church_service_segments (instance_id, program_id, title, sector, sort_order) VALUES (%L, %L, ''Announcements'', ''worship'', 10) RETURNING 1) SELECT count(*)::text FROM d', pg_temp.u('1'), pg_temp.u('5'));
  edit text := 'WITH d AS (UPDATE church_service_programs SET title = ''Changed'' WHERE service_date = ''2027-01-03'' RETURNING 1) SELECT count(*)::text FROM d';
  give text := 'SELECT set_member_capability(pg_temp.u(''1''), pg_temp.u(%L), %L, %s)::text';
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('b', line), 'refused', 'a member adds no line');
  PERFORM pg_temp.want(pg_temp.as_('b', edit), '0', 'and changes no order');
  FOREACH t IN ARRAY ARRAY['write:calendar', 'write:events', 'write:ministries', 'write:bus', 'write:service'] LOOP PERFORM pg_temp.as_('a', format(give, 'b', t, 'true')); END LOOP;
  PERFORM pg_temp.want((SELECT count(*)::text FROM member_capabilities WHERE user_id = pg_temp.u('b')), '5', 'every area of the office is given');
  PERFORM pg_temp.want(pg_temp.as_('b', line), '1', 'the office adds a line');
  PERFORM pg_temp.want(pg_temp.as_('b', edit), '1', 'and changes this church''s order, and no other church''s');
  PERFORM pg_temp.want(pg_temp.as_('b', format('WITH d AS (INSERT INTO church_service_program_changes (instance_id, program_id, actor, action, summary) VALUES (%L, %L, %L, ''edit-segment'', ''x'') RETURNING 1) SELECT count(*)::text FROM d', pg_temp.u('1'), pg_temp.u('5'), pg_temp.u('c'))), 'refused', 'and not in somebody else''s name');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT church_office(%L)::text', pg_temp.u('1'))), 'false', 'never giving, the books or the people');
  PERFORM pg_temp.want(pg_temp.as_('b', format(give, 'c', 'write:service', 'true')), 'refused', 'and gives nothing to anybody');
  PERFORM pg_temp.want(pg_temp.as_('c', line), 'refused', 'another member still adds none');
  PERFORM pg_temp.as_('a', format(give, 'b', 'write:service', 'false'));
  PERFORM pg_temp.want(pg_temp.as_('b', line), 'refused', 'taken back, it shuts at once');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT church_area(%L, ''calendar'')::text', pg_temp.u('1'))), 'true', 'and the rest stays');
END $$;
SELECT 'OFFICE ORDER SMOKE: PASS';
ROLLBACK;
