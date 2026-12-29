-- 0449 SMOKE: a church technician reads and keeps what the job is for, and nothing of the money or the people. Made-up people. Rolls back.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0449')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '0449@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'tech-0449', 'Practice church', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'June Park'), (pg_temp.u('1'), pg_temp.u('b'), 'member', 'Ray Holt'), (pg_temp.u('1'), pg_temp.u('c'), 'member', 'Pat Low');
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR raise_exception THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'TECHNICIAN SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE i text := quote_literal(pg_temp.u('1')); t text;
  speakers text := 'SELECT count(*)::text FROM church_speakers WHERE instance_id = ' || quote_literal(pg_temp.u('1'));
  add_project text := format('WITH d AS (INSERT INTO church_projects (instance_id, key, title) VALUES (%L, %%L, ''Camera two'') RETURNING 1) SELECT count(*)::text FROM d', pg_temp.u('1'));
BEGIN
  INSERT INTO church_speakers (instance_id, canonical_name, name_key) VALUES (pg_temp.u('1'), 'Guest', 'guest');
  PERFORM pg_temp.want(pg_temp.as_('b', speakers), '0', 'a member reads no recordings');
  PERFORM pg_temp.want(pg_temp.as_('b', format(add_project, 'k1')), 'refused', 'and adds no project');
  -- What the one tap does: the office opens each area of the job.
  FOREACH t IN ARRAY ARRAY['write:projects', 'write:media'] LOOP
    PERFORM pg_temp.as_('a', format('SELECT set_member_capability(%s::uuid, %L::uuid, %L, true)::text', i, pg_temp.u('b'), t));
  END LOOP;
  PERFORM pg_temp.want(pg_temp.as_('b', speakers), '1', 'the technician reads the recordings');
  PERFORM pg_temp.want(pg_temp.as_('b', format(add_project, 'k2')), '1', 'and adds a project');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT church_area(%s::uuid, ''media'')::text || church_area(%s::uuid, ''choir'')::text', i, i)), 'truefalse', 'the media part, and not the choir office');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT church_office(%s::uuid)::text', i)), 'false', 'never the office: giving, the books, the people');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT set_member_capability(%s::uuid, %L::uuid, ''write:media'', true)::text', i, pg_temp.u('c'))), 'refused', 'and gives nothing to anybody');
  PERFORM pg_temp.want(pg_temp.as_('c', speakers), '0', 'another member still reads none');
  PERFORM pg_temp.as_('a', format('SELECT set_member_capability(%s::uuid, %L::uuid, ''write:media'', false)::text', i, pg_temp.u('b')));
  PERFORM pg_temp.want(pg_temp.as_('b', speakers), '0', 'taken back, it shuts at once');
END $$;
SELECT 'TECHNICIAN SMOKE: PASS';
ROLLBACK;
