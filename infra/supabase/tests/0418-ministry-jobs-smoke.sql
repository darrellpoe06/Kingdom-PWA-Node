-- 0418 smoke: a leader keeps their own team and nothing else. One transaction; ROLLS BACK.
-- a is the office, b leads the ushers, c is an usher, d is a member on no team, 9 is outside.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0418')::uuid, 'authenticated', 'authenticated', k || '0418@test.local', '', now(), now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd', '9']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010418', 'smoke-0418', 'Jobs Smoke Church', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name)
SELECT '00000000-0000-4000-b000-000000010418', ('00000000-0000-4000-a000-0000000' || k || '0418')::uuid, r, 'Person ' || k FROM (VALUES ('a', 'owner'), ('b', 'member'), ('c', 'member'), ('d', 'member')) v(k, r);
CREATE OR REPLACE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0418', 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', '00000000-0000-4000-a000-0000000' || k || '0418', true);
  PERFORM set_config('role', 'authenticated', true);
END $$;
CREATE OR REPLACE FUNCTION pg_temp.ok(yes boolean, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF yes IS NOT TRUE THEN RAISE EXCEPTION '0418: %', what; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.did(q text) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE n int;
BEGIN EXECUTE q; GET DIAGNOSTICS n = ROW_COUNT; RETURN n > 0; EXCEPTION WHEN insufficient_privilege OR check_violation THEN RETURN false; END $$;
DO $$
DECLARE i text := '00000000-0000-4000-b000-000000010418'; u text := '00000000-0000-4000-a000-0000000';
  add_ text := 'INSERT INTO ministry_members (instance_id, ministry, display_name, job, user_id) VALUES (%L, %L, ''New'', %L, %L)';
  guide text := 'INSERT INTO ministry_guides (instance_id, ministry, guidelines) VALUES (%L, %L, ''Doors open early.'') ON CONFLICT (instance_id, ministry) DO UPDATE SET guidelines = excluded.guidelines';
BEGIN
  PERFORM pg_temp.be('a');
  PERFORM pg_temp.ok(pg_temp.did(format(add_, i, 'ushers', 'leader', u || 'b0418')) AND pg_temp.did(format(add_, i, 'ushers', 'member', u || 'c0418')) AND pg_temp.did(format(add_, i, 'media', 'leader', NULL)), 'the office seats a team');
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.ok(pg_temp.did(format(add_, i, 'ushers', 'member', NULL)), 'a leader adds to their team');
  PERFORM pg_temp.ok(pg_temp.did(format(guide, i, 'ushers')), 'a leader writes the guidelines');
  PERFORM pg_temp.ok(NOT pg_temp.did(format(add_, i, 'media', 'member', NULL)) AND NOT pg_temp.did(format(guide, i, 'media')), 'a leader reaches another ministry');
  PERFORM pg_temp.ok(NOT pg_temp.did(format(add_, i, 'ushers', 'leader', NULL)) AND NOT pg_temp.did('UPDATE ministry_members SET job = ''leader'' WHERE job = ''member'''), 'a leader makes a leader');
  PERFORM pg_temp.ok(NOT pg_temp.did(format(add_, i, 'ushers', 'member', u || '90418')) AND NOT pg_temp.did(format('UPDATE ministry_members SET user_id = %L WHERE user_id IS NULL', u || '90418')), 'a leader brings in a sign-in');
  PERFORM pg_temp.ok(NOT pg_temp.did('UPDATE ministry_members SET ministry = ''media'' WHERE job = ''member'''), 'a leader moves someone to another ministry');
  PERFORM pg_temp.ok(NOT pg_temp.did('DELETE FROM ministry_members WHERE job = ''leader''') AND NOT church_area(i::uuid, 'ministries') AND NOT church_office(i::uuid), 'a leader holds more than the team');
  PERFORM pg_temp.ok(NOT EXISTS (SELECT 1 FROM ministry_members WHERE ministry = 'media'), 'a leader reads another team');
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.ok(NOT pg_temp.did(format(add_, i, 'ushers', 'member', NULL)) AND NOT pg_temp.did('UPDATE ministry_guides SET guidelines = ''x'''), 'someone on the team changes it');
  PERFORM pg_temp.be('d');
  PERFORM pg_temp.ok((SELECT count(*) = 2 FROM ministry_leaders(i::uuid)) AND (SELECT count(*) = 1 FROM ministry_guides) AND NOT EXISTS (SELECT 1 FROM ministry_members), 'a member sees who leads, and the guidelines, and no roster');
  PERFORM pg_temp.be('9');
  PERFORM pg_temp.ok(NOT EXISTS (SELECT 1 FROM ministry_leaders(i::uuid)) AND NOT EXISTS (SELECT 1 FROM ministry_guides), 'someone outside reads it');
END $$;
SELECT '0418 MINISTRY JOBS SMOKE: PASS' AS result;
ROLLBACK;
