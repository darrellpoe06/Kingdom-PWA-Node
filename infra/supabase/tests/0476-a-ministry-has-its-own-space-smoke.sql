-- 0476 SMOKE (DR-2607): one person from asking to serving. One transaction, ROLLS BACK. PASS prints 'MINISTRY SPACE SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0476')::uuid, 'authenticated', 'authenticated', k || '476@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000476', 'space-476', 'S', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT '00000000-0000-4000-b000-000000000476', ('00000000-0000-4000-a000-0000000' || k || '0476')::uuid, r, n
  FROM (VALUES ('a', 'owner', 'Office Ann'), ('b', 'member', 'Lead Bo')) v(k, r, n);
INSERT INTO ministry_members (instance_id, ministry, user_id, display_name, job) VALUES ('00000000-0000-4000-b000-000000000476', 'men', '00000000-0000-4000-a000-0000000b0476', 'Lead Bo', 'leader'),
  ('00000000-0000-4000-b000-000000000476', 'women', '00000000-0000-4000-a000-0000000a0476', 'Office Ann', 'leader');
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0476', 'role', 'authenticated')::text, true) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '0476: %', what; END IF; END $$;
CREATE TEMP TABLE k (what text PRIMARY KEY, id uuid); GRANT ALL ON k TO authenticated;
SET LOCAL ROLE authenticated;
DO $$ DECLARE inst uuid := '00000000-0000-4000-b000-000000000476'; day date := (now() AT TIME ZONE 'America/Chicago')::date + 3; ask uuid; who uuid; n uuid; BEGIN
  PERFORM pg_temp.be('c'); -- somebody new, with no seat in the church's app
  PERFORM pg_temp.must(serving_board(inst, day, day) IS NULL AND team_space(inst, 'men') IS NULL AND team_say(inst, 'men', 'Hello') IS NULL, 'before anybody says yes there is nothing for them here');
  ask := (join_ask(inst, 'men', 'I would like to help.') ->> 'id')::uuid;
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.must(join_answer(ask, 'on-the-team') ->> 'status' = 'on-the-team', 'the leader says yes');
  SELECT t.id INTO who FROM ministry_teams(inst) t WHERE t.ministry = 'men' AND t.job = 'member';
  PERFORM shift_make(inst, 'men', day, '12:00', '14:00', 'Set up', 2, 1);
  INSERT INTO k SELECT 'shift', (x ->> 'id')::uuid FROM jsonb_array_elements(serving_board(inst, day, day)) x;
  PERFORM pg_temp.must(shift_put((SELECT id FROM k WHERE what = 'shift'), who, false) = '{"ok": true}', 'and asks them to serve');
  PERFORM pg_temp.be('a'); PERFORM shift_make(inst, 'women', day, '12:00', '14:00', 'Other', 1, 1);
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.must(jsonb_array_length(serving_board(inst, day, day)) = 1 AND (SELECT count(*) FROM ministry_teams(inst)) = 2, 'now they see their own team and its times, and no other team''s');
  PERFORM pg_temp.must((team_space(inst, 'men') ->> 'on_team')::boolean AND team_space(inst, 'women') IS NULL, 'and their own space, and no other');
  n := team_say(inst, 'men', 'I can bring tables.'); INSERT INTO k VALUES ('note', n);
  PERFORM pg_temp.must(n IS NOT NULL AND team_say(inst, 'women', 'Hi') IS NULL, 'and write to their own team');
  BEGIN PERFORM serve_to_ring(NULL); RAISE EXCEPTION '0476: a person read who is rung'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM pg_temp.be('a');
  PERFORM pg_temp.must(jsonb_array_length(team_space(inst, 'men') -> 'notes') = 1, 'the office reads any team''s notes');
  PERFORM pg_temp.be('d');
  PERFORM pg_temp.must(NOT team_unsay(n), 'a stranger takes nothing back');
END $$;
RESET ROLE;
DO $$ DECLARE s uuid := (SELECT id FROM k WHERE what = 'shift'); cam uuid := '00000000-0000-4000-a000-0000000c0476'; bo uuid := '00000000-0000-4000-a000-0000000b0476'; BEGIN
  PERFORM pg_temp.must((SELECT count(*) = 1 AND bool_and(side = 'serve' AND user_ids = ARRAY[cam]) FROM serve_to_ring(s)), 'whoever was asked hears it, and nobody else');
  PERFORM pg_temp.must((SELECT user_ids = ARRAY[bo] AND side = 'teamnote' FROM notes_to_ring((SELECT id FROM k WHERE what = 'note'))), 'the rest of the team hears that somebody wrote');
  PERFORM pg_temp.be('c'); PERFORM pg_temp.must(shift_answer((SELECT id FROM church_shift_people WHERE shift_id = s), 'no'), 'they cannot');
  PERFORM pg_temp.must((SELECT count(*) = 1 AND bool_and(side = 'servenot' AND user_ids = ARRAY[bo]) FROM serve_to_ring(s)), 'and whoever leads hears that');
  PERFORM shift_answer((SELECT id FROM church_shift_people WHERE shift_id = s), 'yes');
  UPDATE church_shift_people SET put_at = now() - interval '1 day' WHERE shift_id = s; UPDATE church_shifts SET starts_at = now() + interval '20 hours', ends_at = now() + interval '22 hours' WHERE id = s;
  PERFORM pg_temp.must((SELECT count(*) FROM serve_to_ring(NULL) r WHERE r.instance_id = '00000000-0000-4000-b000-000000000476') = CASE WHEN extract(hour FROM now() AT TIME ZONE 'America/Chicago') BETWEEN 9 AND 19 THEN 1 ELSE 0 END, 'the day before, in the daytime, they are reminded');
  INSERT INTO push_sends (instance_id, topic, dedupe_key, title, body) SELECT r.instance_id, 'rental', r.once, 't', 'b' FROM serve_to_ring(NULL) r WHERE r.instance_id = '00000000-0000-4000-b000-000000000476';
  PERFORM pg_temp.must(NOT EXISTS (SELECT 1 FROM serve_to_ring(NULL) r WHERE r.instance_id = '00000000-0000-4000-b000-000000000476'), 'once');
END $$;
SELECT 'MINISTRY SPACE SMOKE: PASS' AS result;
ROLLBACK;
