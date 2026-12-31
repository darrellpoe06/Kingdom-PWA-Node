-- 0474 SMOKE (DR-2603). One transaction, ROLLS BACK. PASS prints 'EVERYBODY MOVES SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0474')::uuid, 'authenticated', 'authenticated', k || '474@test.local', '', now(), now()
    FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000474', 'move-474', 'M', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT '00000000-0000-4000-b000-000000000474', ('00000000-0000-4000-a000-0000000' || k || '0474')::uuid, r, n
  FROM (VALUES ('a', 'owner', 'Office Ann'), ('b', 'member', 'Lead Bo'), ('c', 'member', 'Cam Reed'), ('d', 'member', 'Dee Director')) v(k, r, n);
INSERT INTO ministry_members (id, instance_id, ministry, user_id, display_name, job) VALUES
  ('00000000-0000-4000-c000-000000474001', '00000000-0000-4000-b000-000000000474', 'media', NULL, 'Abe Able', 'leader'),
  ('00000000-0000-4000-c000-000000474002', '00000000-0000-4000-b000-000000000474', 'media', '00000000-0000-4000-a000-0000000b0474', 'Lead Bo', 'leader'),
  ('00000000-0000-4000-c000-000000474003', '00000000-0000-4000-b000-000000000474', 'media', '00000000-0000-4000-a000-0000000c0474', 'Cam Reed', 'member');
INSERT INTO choir_members (id, instance_id, user_id, display_name, choir_role) VALUES
  ('00000000-0000-4000-c000-000000474011', '00000000-0000-4000-b000-000000000474', '00000000-0000-4000-a000-0000000d0474', 'Dee Director', 'director'),
  ('00000000-0000-4000-c000-000000474012', '00000000-0000-4000-b000-000000000474', NULL, 'Al Alto', 'member'),
  ('00000000-0000-4000-c000-000000474013', '00000000-0000-4000-b000-000000000474', NULL, 'Zed Tech', 'tech'),
  ('00000000-0000-4000-c000-000000474014', '00000000-0000-4000-b000-000000000474', NULL, 'Kay Keys', 'musician');
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0474', 'role', 'authenticated')::text, true) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '0474: %', what; END IF; END $$;
CREATE FUNCTION pg_temp.team(w text) RETURNS text LANGUAGE sql AS $$ SELECT string_agg(name || coalesce('<' || right(serves_with::text, 2), ''), ', ' ORDER BY n) FROM ministry_teams('00000000-0000-4000-b000-000000000474') WITH ORDINALITY t(ministry, id, name, job, part, picture, serves_with, mine, n) WHERE ministry = w $$;
SET LOCAL ROLE authenticated;
DO $$ DECLARE inst uuid := '00000000-0000-4000-b000-000000000474'; i text := '00000000-0000-4000-c000-0000004740'; BEGIN
  PERFORM pg_temp.be('a');
  PERFORM pg_temp.must(teams_i_arrange(inst) = ARRAY['*'], 'the office arranges every team');
  PERFORM pg_temp.must(ministry_arrange(inst, 'media', ARRAY[i || '02', i || '03', i || '01']::uuid[], ARRAY[NULL, i || '02', i || '02']::uuid[]), 'the office moves the media team');
  PERFORM pg_temp.must(pg_temp.team('media') = 'Lead Bo, Cam Reed<02, Abe Able', 'each stands where they were put, and a leader serves under nobody: ' || pg_temp.team('media'));
  PERFORM pg_temp.must(ministry_arrange(inst, 'choir', ARRAY[i || '13', i || '11', i || '12', i || '14']::uuid[], ARRAY[NULL, NULL, i || '11', NULL]::uuid[]), 'and the choir''s own list');
  PERFORM pg_temp.must(pg_temp.team('choir') = 'Zed Tech, Dee Director, Al Alto<11', 'the choir stands where it was put: ' || pg_temp.team('choir'));
  PERFORM pg_temp.must(NOT ministry_arrange(inst, 'media', ARRAY[i || '02', i || '02']::uuid[], ARRAY[NULL, NULL]::uuid[]), 'one person is in one place');
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.must(teams_i_arrange(inst) = ARRAY['media'], 'a leader arranges the team they lead');
  PERFORM pg_temp.must(NOT ministry_arrange(inst, 'choir', ARRAY[i || '12']::uuid[], ARRAY[NULL]::uuid[]), 'and no other');
  PERFORM pg_temp.be('d');
  PERFORM pg_temp.must(ministry_arrange(inst, 'choir', ARRAY[i || '11', i || '12', i || '13']::uuid[], ARRAY[NULL, i || '11', i || '11']::uuid[]), 'the choir''s director arranges the choir');
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.must(teams_i_arrange(inst) = '{}' AND NOT ministry_arrange(inst, 'media', ARRAY[i || '03']::uuid[], ARRAY[NULL]::uuid[]), 'someone who only serves moves nobody');
END $$;
RESET ROLE;
DO $$ BEGIN PERFORM pg_temp.must((SELECT place FROM choir_members WHERE id = '00000000-0000-4000-c000-000000474014') IS NULL, 'a musician is not moved with the singers'); RAISE NOTICE 'EVERYBODY MOVES SMOKE: PASS'; END $$;
SELECT 'EVERYBODY MOVES SMOKE: PASS' AS result;
ROLLBACK;
