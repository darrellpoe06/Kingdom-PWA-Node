-- 0473 SMOKE (DR-2599). One transaction, ROLLS BACK. PASS prints 'TEAM IN ORDER SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0473')::uuid, 'authenticated', 'authenticated', k || '473@test.local', '', now(), now()
    FROM unnest(ARRAY['a', 'b', 'c']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000473', 'order-473', 'O', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT '00000000-0000-4000-b000-000000000473', ('00000000-0000-4000-a000-0000000' || k || '0473')::uuid, r, n
  FROM (VALUES ('a', 'owner', 'Office Ann'), ('b', 'member', 'Lead Bo'), ('c', 'member', 'Cam Reed')) v(k, r, n);
INSERT INTO ministry_members (id, instance_id, ministry, user_id, display_name, job) VALUES
  ('00000000-0000-4000-c000-000000473001', '00000000-0000-4000-b000-000000000473', 'media', NULL, 'Abe Able', 'leader'),
  ('00000000-0000-4000-c000-000000473002', '00000000-0000-4000-b000-000000000473', 'media', '00000000-0000-4000-a000-0000000b0473', 'Lead Bo', 'leader'),
  ('00000000-0000-4000-c000-000000473003', '00000000-0000-4000-b000-000000000473', 'media', '00000000-0000-4000-a000-0000000c0473', 'Cam Reed', 'member'),
  ('00000000-0000-4000-c000-000000473004', '00000000-0000-4000-b000-000000000473', 'ushers', NULL, 'Una Usher', 'leader');
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0473', 'role', 'authenticated')::text, true) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '0473: %', what; END IF; END $$;
CREATE FUNCTION pg_temp.team() RETURNS text LANGUAGE sql AS $$ SELECT string_agg(name, ', ' ORDER BY n) FROM ministry_teams('00000000-0000-4000-b000-000000000473') WITH ORDINALITY t(ministry, id, name, job, part, picture, serves_with, mine, n) WHERE ministry = 'media' $$;
GRANT USAGE ON SCHEMA public TO authenticated;
SET LOCAL ROLE authenticated;
DO $$ DECLARE inst uuid := '00000000-0000-4000-b000-000000000473'; i text := '00000000-0000-4000-c000-00000047300'; BEGIN
  PERFORM pg_temp.be('a');
  PERFORM pg_temp.must(pg_temp.team() = 'Abe Able, Lead Bo, Cam Reed', 'before anybody is placed, those who lead come first, by name');
  PERFORM pg_temp.must(ministry_put_in_order(inst, 'media', ARRAY[i || '2', i || '3', i || '1', i || '4']::uuid[]), 'the office puts the team in order');
  PERFORM pg_temp.must(pg_temp.team() = 'Lead Bo, Cam Reed, Abe Able', 'everybody sees that order: ' || pg_temp.team());
  PERFORM pg_temp.must((SELECT string_agg(name, ', ' ORDER BY n) FROM ministry_leaders(inst) WITH ORDINALITY t(ministry, name, job, duties, picture, mine, n) WHERE ministry = 'media') = 'Lead Bo, Abe Able', 'and so do those who lead');
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.must(ministry_put_in_order(inst, 'media', ARRAY[i || '1', i || '2', i || '3']::uuid[]), 'whoever leads the team may too');
  PERFORM pg_temp.must(NOT ministry_put_in_order(inst, 'ushers', ARRAY[i || '4']::uuid[]), 'a leader of one team never orders another');
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.must(NOT ministry_put_in_order(inst, 'media', ARRAY[i || '3', i || '1']::uuid[]), 'someone who only serves cannot');
  PERFORM pg_temp.must(pg_temp.team() = 'Abe Able, Lead Bo, Cam Reed', 'and nothing moved');
END $$;
RESET ROLE;
DO $$ BEGIN PERFORM pg_temp.must((SELECT place FROM ministry_members WHERE id = '00000000-0000-4000-c000-000000473004') IS NULL, 'the other team was not touched'); RAISE NOTICE 'TEAM IN ORDER SMOKE: PASS'; END $$;
SELECT 'TEAM IN ORDER SMOKE: PASS' AS result;
ROLLBACK;
