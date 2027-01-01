-- 0483 SMOKE -- one live calendar, as each kind of person (DR-2618). One transaction, ROLLS BACK. PASS prints 'LIVE CALENDAR SMOKE: PASS'.
-- a owner (the office) - b choir leader - c choir team, not a member of the church - d media team - e IT team - f plain member - g a stranger
-- h the family (owner of a family space) - i the family's assistant - j another business
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0483')::uuid, 'authenticated', 'authenticated', k || '483@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd', 'e', 'f', '1', '2', '3', '4']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000483', 'cal-483', 'Practice church', 'church'), ('00000000-0000-4000-b000-000000010483', 'fam-483', 'Practice family', 'family'), ('00000000-0000-4000-b000-000000020483', 'biz-483', 'Practice shop', 'business');
CREATE FUNCTION pg_temp.who(k text) RETURNS uuid LANGUAGE sql AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0483')::uuid $$;
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT ('00000000-0000-4000-b000-0000000' || i || '0483')::uuid, pg_temp.who(k), r, 'P ' || k
  FROM (VALUES ('0', 'a', 'owner'), ('0', 'b', 'member'), ('0', 'd', 'member'), ('0', 'e', 'member'), ('0', 'f', 'member'), ('1', '2', 'owner'), ('1', '3', 'assistant'), ('2', '4', 'owner')) x(i, k, r);
INSERT INTO ministry_members (instance_id, ministry, user_id, display_name, job) SELECT '00000000-0000-4000-b000-000000000483', m, pg_temp.who(k), 'P ' || k, j FROM (VALUES ('choir', 'b', 'leader'), ('choir', 'c', 'member'), ('media', 'd', 'member'), ('it', 'e', 'member')) x(m, k, j);
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', pg_temp.who(k), 'role', 'authenticated')::text, true) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '0483: %', what; END IF; END $$;
CREATE FUNCTION pg_temp.sees(p_title text) RETURNS boolean LANGUAGE sql AS $$ SELECT EXISTS (SELECT 1 FROM jsonb_array_elements(calendar_things(current_date - 40, current_date + 60) -> 'things') t WHERE t ->> 'title' = p_title) $$;
CREATE FUNCTION pg_temp.no(i text, thing jsonb, id uuid DEFAULT NULL) RETURNS boolean LANGUAGE plpgsql AS $$ BEGIN PERFORM calendar_save(gen_random_uuid(), ('00000000-0000-4000-b000-0000000' || i || '0483')::uuid, id, thing); RETURN false; EXCEPTION WHEN insufficient_privilege OR check_violation THEN RETURN true; END $$;
CREATE TEMP TABLE k (what text PRIMARY KEY, id uuid); GRANT ALL ON k TO authenticated;
INSERT INTO church_projects (instance_id, key, title, stage, due_on) VALUES ('00000000-0000-4000-b000-000000000483', 'sound-483', 'New sound system', 'plan', current_date + 9);
SET LOCAL ROLE authenticated;
DO $$ DECLARE c uuid := '00000000-0000-4000-b000-000000000483'; f uuid := '00000000-0000-4000-b000-000000010483'; d date := current_date + 3; s uuid := gen_random_uuid(); one uuid; two uuid; x jsonb; BEGIN
  -- The choir leader adds for the choir: once to everybody, once behind the scenes.
  PERFORM pg_temp.be('b');
  one := calendar_save(s, c, NULL, jsonb_build_object('title', 'Choir concert', 'day', d, 'from', '18:00', 'to', '20:00', 'place', 'Sanctuary', 'area', 'choir'));
  PERFORM pg_temp.must(calendar_save(s, c, NULL, jsonb_build_object('title', 'Choir concert', 'day', d, 'area', 'choir')) = one, 'the same send tried twice is one thing');
  two := calendar_save(gen_random_uuid(), c, NULL, jsonb_build_object('title', 'Choir robes meeting', 'day', d, 'area', 'choir', 'who', 'team', 'repeats', 'weekly'));
  INSERT INTO k VALUES ('open', one), ('back', two);
  PERFORM pg_temp.must(pg_temp.sees('Choir concert') AND pg_temp.sees('Choir robes meeting'), 'she sees both');
  PERFORM pg_temp.must(pg_temp.no('0', jsonb_build_object('title', 'X', 'day', d, 'area', 'media')), 'not for another ministry');
  PERFORM pg_temp.must(pg_temp.no('0', jsonb_build_object('title', 'X', 'day', d)), 'and not for the whole church');
  PERFORM pg_temp.must(pg_temp.no('0', jsonb_build_object('title', '', 'day', d, 'area', 'choir')) AND pg_temp.no('0', jsonb_build_object('title', 'X', 'area', 'choir')) AND pg_temp.no('0', jsonb_build_object('title', 'X', 'day', d, 'from', '25:00', 'area', 'choir')), 'a thing has a name, a day and a real time');
  PERFORM pg_temp.must(pg_temp.no('0', jsonb_build_object('title', 'X', 'day', d, 'who', 'team')), 'behind the scenes says whose');
  -- Somebody on the choir who is not a member of the church: the choir's own, and nothing of the house.
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.must(pg_temp.sees('Choir robes meeting'), 'a team member sees what the team keeps to itself');
  -- A plain member: what everybody sees.
  PERFORM pg_temp.be('f');
  PERFORM pg_temp.must(pg_temp.sees('Choir concert') AND NOT pg_temp.sees('Choir robes meeting') AND pg_temp.sees('New sound system'), 'a member sees the concert and what the church is working on, and not the robes');
  PERFORM pg_temp.must(pg_temp.no('0', jsonb_build_object('title', 'X', 'day', d, 'area', 'choir')) AND pg_temp.no('0', jsonb_build_object('title', 'Mine', 'day', d, 'area', 'choir'), one) AND NOT calendar_off(one, NULL), 'and adds, changes and takes off nothing');
  -- Media and IT oversee: they read each other's own, and not the choir's.
  PERFORM pg_temp.be('d');
  PERFORM calendar_save(gen_random_uuid(), c, NULL, jsonb_build_object('title', 'Camera check', 'day', d, 'area', 'media', 'who', 'team'));
  PERFORM pg_temp.must(calendar_oversees(c) AND pg_temp.sees('Camera check') AND NOT pg_temp.sees('Choir robes meeting'), 'media sees its own and not the choir''s own');
  PERFORM pg_temp.be('e');
  PERFORM pg_temp.must(calendar_oversees(c) AND pg_temp.sees('Camera check'), 'IT sees what media keeps behind the scenes');
  PERFORM pg_temp.must(pg_temp.no('0', jsonb_build_object('title', 'X', 'day', d, 'area', 'media')), 'and does not write in it');
  -- The office: all of it, and puts anything right.
  PERFORM pg_temp.be('a');
  PERFORM pg_temp.must(pg_temp.sees('Choir robes meeting') AND pg_temp.sees('Camera check') AND pg_temp.sees('Choir concert'), 'the office sees all of it');
  PERFORM calendar_save(gen_random_uuid(), c, one, jsonb_build_object('title', 'Choir concert at 7', 'day', d, 'from', '19:00', 'area', 'choir'));
  PERFORM pg_temp.must(pg_temp.sees('Choir concert at 7') AND NOT pg_temp.sees('Choir concert'), 'and changes one that does not look right');
  PERFORM calendar_save(gen_random_uuid(), c, NULL, jsonb_build_object('title', 'Prayer breakfast', 'day', d, 'repeats', 'monthly'));
  PERFORM pg_temp.must(calendar_off(two, d + 7), 'one day of a weekly thing is called off');
  SELECT t INTO x FROM jsonb_array_elements(calendar_things(current_date, current_date + 60) -> 'things') t WHERE t ->> 'title' = 'Choir robes meeting';
  PERFORM pg_temp.must(x ->> 'repeats' = 'weekly' AND x -> 'skips' = to_jsonb(ARRAY[d + 7]) AND (x ->> 'mine')::boolean AND (x ->> 'team')::boolean, 'the rest of it stays: ' || x::text);
  -- The family.
  PERFORM pg_temp.be('2');
  one := calendar_save(gen_random_uuid(), f, NULL, jsonb_build_object('title', 'Family dinner', 'day', d, 'from', '17:00', 'repeats', 'weekly', 'place', 'Home'));
  PERFORM pg_temp.must(pg_temp.sees('Family dinner') AND NOT pg_temp.sees('Prayer breakfast'), 'the family sees its own and nobody else''s church');
  PERFORM calendar_save(gen_random_uuid(), f, one, jsonb_build_object('title', 'Family supper', 'day', d));
  PERFORM pg_temp.must(pg_temp.sees('Family supper') AND NOT pg_temp.sees('Family dinner'), 'and changes it');
  INSERT INTO k VALUES ('fam', one);
  PERFORM pg_temp.be('3');
  PERFORM pg_temp.must(NOT pg_temp.sees('Family supper') AND pg_temp.no('1', jsonb_build_object('title', 'X', 'day', d)), 'an assistant sees and writes none of the family''s');
  PERFORM pg_temp.be('4');
  PERFORM pg_temp.must(NOT pg_temp.sees('Family supper') AND NOT pg_temp.sees('Prayer breakfast') AND NOT calendar_off(one, NULL) AND pg_temp.no('1', jsonb_build_object('title', 'X', 'day', d), one), 'another business sees none of it and moves none of it');
  -- A stranger, signed in, in nothing.
  PERFORM pg_temp.be('1');
  PERFORM pg_temp.must(calendar_things(current_date, current_date + 60) -> 'things' = '[]' AND calendar_mine() = '[]' AND calendar_church(c, current_date, current_date + 60) = '[]' AND NOT calendar_oversees(c), 'a stranger sees nothing');
  PERFORM pg_temp.be('2');
  PERFORM pg_temp.must(calendar_off(one, NULL), 'taken off');
  PERFORM pg_temp.must(NOT pg_temp.sees('Family supper'), 'and gone');
  PERFORM pg_temp.be('a'); x := calendar_things(current_date, current_date + 60) -> 'not_read';
  IF to_regclass('public.class_sessions') IS NOT NULL AND to_regclass('public.door_stays') IS NOT NULL AND to_regclass('public.dev_projects') IS NOT NULL THEN PERFORM pg_temp.must(x = '[]', 'every list was read: ' || x::text); END IF;
  BEGIN PERFORM 1 FROM calendar_sends; RAISE EXCEPTION '0483: the sends were read'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET LOCAL ROLE anon;
DO $$ BEGIN PERFORM calendar_things(current_date, current_date + 5); RAISE EXCEPTION '0483: signed out'; EXCEPTION WHEN insufficient_privilege THEN NULL; END $$;
RESET ROLE;
SELECT 'LIVE CALENDAR SMOKE: PASS' AS result;
ROLLBACK;
