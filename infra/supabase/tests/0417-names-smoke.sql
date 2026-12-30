-- 0417 smoke: the title is the church's, the name is the person's, and every list says the same. One transaction; ROLLS BACK.
-- a is the owner, b an administrator, c the person, 9 is outside. c is also in a family's space.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0417')::uuid, 'authenticated', 'authenticated', k || '0417@test.local', '', now(), now(), now() FROM unnest(ARRAY['a', 'b', 'c', '9']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010417', 'smoke-0417', 'Name Smoke Church', 'church'), ('00000000-0000-4000-b000-000000020417', 'smoke-0417f', 'Name Smoke Home', 'family');
INSERT INTO instance_members (instance_id, user_id, role, display_name)
SELECT '00000000-0000-4000-b000-000000010417', ('00000000-0000-4000-a000-0000000' || k || '0417')::uuid, r, 'Person ' || k FROM (VALUES ('a', 'owner'), ('b', 'admin'), ('c', 'member')) v(k, r);
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000020417', '00000000-0000-4000-a000-0000000c0417', 'owner', 'Sam');
CREATE OR REPLACE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  IF k = '' THEN PERFORM set_config('role', 'postgres', true); RETURN; END IF;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0417', 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', '00000000-0000-4000-a000-0000000' || k || '0417', true);
  PERFORM set_config('role', 'authenticated', true);
END $$;
CREATE OR REPLACE FUNCTION pg_temp.ok(yes boolean, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF yes IS NOT TRUE THEN RAISE EXCEPTION '0417: %', what; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.refused(q text) RETURNS boolean LANGUAGE plpgsql AS $$
BEGIN EXECUTE q; RETURN false; EXCEPTION WHEN insufficient_privilege OR check_violation THEN RETURN true; END $$;
CREATE OR REPLACE FUNCTION pg_temp.church_says() RETURNS text LANGUAGE plpgsql AS $$
DECLARE x text;
BEGIN
  PERFORM pg_temp.be('');
  SELECT display_name INTO x FROM instance_members WHERE instance_id = '00000000-0000-4000-b000-000000010417' AND user_id = '00000000-0000-4000-a000-0000000c0417';
  RETURN x;
END $$;
DO $$
DECLARE i uuid := '00000000-0000-4000-b000-000000010417'; c uuid := '00000000-0000-4000-a000-0000000c0417'; r record;
BEGIN
  INSERT INTO ministry_members (instance_id, ministry, user_id, display_name) VALUES (i, 'ushers', c, 'Sam');
  PERFORM pg_temp.be('a');
  PERFORM pg_temp.ok(church_set_person_name(i, c, 'deacon', 'Sam', 'Hill') = 'Deacon Sam Hill', 'the office names him');
  PERFORM pg_temp.ok(pg_temp.church_says() = 'Deacon Sam Hill' AND (SELECT display_name FROM ministry_members WHERE user_id = c) = 'Deacon Sam Hill', 'the ushers'' list says the same');
  PERFORM pg_temp.ok((SELECT display_name FROM instance_members WHERE user_id = c AND instance_id <> i) = 'Sam', 'the church changed his name at home');
  -- He saves his profile: the name moves, the title stays, and it is written once.
  PERFORM pg_temp.be('c');
  PERFORM set_my_name('Samuel', 'Hill'); PERFORM upsert_my_profile('Samuel Hill');
  PERFORM pg_temp.ok(pg_temp.church_says() = 'Deacon Samuel Hill', 'title lost: ' || pg_temp.church_says());
  PERFORM pg_temp.ok((SELECT display_name FROM instance_members WHERE user_id = c AND instance_id <> i) = 'Samuel Hill', 'a church title went home with him');
  PERFORM pg_temp.be('c'); PERFORM upsert_my_profile('Deacon Samuel Hill');
  PERFORM pg_temp.ok(pg_temp.church_says() = 'Deacon Samuel Hill', 'written twice: ' || pg_temp.church_says());
  -- Nobody gives himself a title.
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.ok(pg_temp.refused(format('SELECT church_set_person_name(%L, %L, ''Bishop'', ''Sam'', ''Hill'')', i, c)), 'he made himself Bishop');
  PERFORM pg_temp.ok(NOT EXISTS (SELECT 1 FROM church_names(i)), 'a member reads the office''s name list');
  BEGIN UPDATE instance_members SET honor_title = 'Bishop' WHERE user_id = c; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM pg_temp.ok(pg_temp.church_says() = 'Deacon Samuel Hill', 'he typed a title in');
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.ok(pg_temp.refused(format('SELECT church_set_person_name(%L, ''00000000-0000-4000-a000-0000000a0417'', '''', ''X'', '''')', i)), 'an administrator renamed the owner');
  PERFORM pg_temp.ok(pg_temp.refused(format('SELECT church_set_person_name(%L, %L, ''King'', ''Sam'', '''')', i, c)), 'a title the church does not have');
  SELECT * INTO r FROM church_names(i) WHERE user_id = c;
  PERFORM pg_temp.ok((r.title, r.first_name, r.last_name, r.shown) = ('Deacon', 'Samuel', 'Hill', 'Deacon Samuel Hill'), 'the list: ' || r::text);
  -- The title changes, and comes off.
  PERFORM church_set_person_name(i, c, 'Elder', 'Samuel', 'Hill');
  PERFORM pg_temp.ok(pg_temp.church_says() = 'Elder Samuel Hill', 'a new title: ' || pg_temp.church_says());
  PERFORM pg_temp.be('b'); PERFORM church_set_person_name(i, c, '', 'Samuel', 'Hill');
  PERFORM pg_temp.ok(pg_temp.church_says() = 'Samuel Hill', 'the title off: ' || pg_temp.church_says());
  -- The title the office typed on the bus list is kept when he signs in.
  INSERT INTO bus_drivers (instance_id, user_id, display_name, driver_role) VALUES (i, c, 'Deacon Samuel Hill', 'driver');
  PERFORM pg_temp.ok(pg_temp.church_says() = 'Deacon Samuel Hill', 'the bus title was dropped');
  PERFORM pg_temp.ok(title_in('Assistant Pastor Lee Park') = 'Assistant Pastor' AND title_in('Bishop') IS NULL AND title_in('Sisteron Lee') IS NULL, 'reading a title');
END $$;
SELECT '0417 NAMES SMOKE: PASS' AS result;
ROLLBACK;
