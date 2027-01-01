-- 0486 SMOKE (DR-2630). One transaction, ROLLS BACK. PASS prints 'ARI KEEPS THE CALENDAR SMOKE: PASS'. a the office - f a plain member
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0486')::uuid, 'authenticated', 'authenticated', k || '486@test.local', '', now(), now() FROM unnest(ARRAY['a', 'f']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000486', 'ari-486', 'N', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000000486', '00000000-0000-4000-a000-0000000a0486', 'owner', 'Olive Owner'), ('00000000-0000-4000-b000-000000000486', '00000000-0000-4000-a000-0000000f0486', 'member', 'Mary Member');
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0486', 'role', 'authenticated')::text, true), set_config('request.jwt.claim.sub', '00000000-0000-4000-a000-0000000' || k || '0486', true) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '%', what; END IF; END $$;
CREATE FUNCTION pg_temp.row_of(t text) RETURNS ministry_ops LANGUAGE sql AS $$ SELECT * FROM ministry_ops WHERE instance_id = '00000000-0000-4000-b000-000000000486' AND title = t $$;
DO $$
DECLARE c uuid := '00000000-0000-4000-b000-000000000486'; d date := church_today() + 9; old date := church_today() - 400; r jsonb; t jsonb; o ministry_ops; pic text := '/uploads/6/0/6/7/1/night.jpg';
BEGIN
  INSERT INTO ministry_ops (instance_id, ministry, title, week_of, member_visible) VALUES (c, 'calendar', 'Gospel Fest 2027', d, true);
  t := jsonb_build_array(
    jsonb_build_object('key', 'k-night', 'title', 'Night of Praise', 'day', d, 'time', '7:00 PM', 'place', 'Sanctuary', 'picture', pic, 'found_in', 'its flyer'),
    jsonb_build_object('key', 'k-fest', 'title', 'Gospel Fest', 'day', d, 'picture', pic),
    jsonb_build_object('key', 'k-old', 'title', 'Battle Cry Sunday', 'day', old, 'picture', pic),
    jsonb_build_object('key', 'k-wrong', 'title', 'Not ours', 'day', d),
    jsonb_build_object('key', 'k-bad', 'title', 'No day', 'day', 'soon'));
  r := calendar_gather('ari-486', t);
  PERFORM pg_temp.must(r = '{"put_on":3,"changed":0,"left_off":0,"the_same":1}', 'three go up, and the fest is there already: ' || r::text);
  PERFORM pg_temp.must((pg_temp.row_of('Gospel Fest 2027')).picture_site = pic, 'the one that was there gains its flyer');
  PERFORM pg_temp.must((pg_temp.row_of('Night of Praise')).detail = E'Time: 7:00 PM\nPlace: Sanctuary', 'with its time and place');
  r := calendar_gather('ari-486', t);
  PERFORM pg_temp.must(r = '{"put_on":0,"changed":0,"left_off":0,"the_same":4}', 'a second look puts up nothing: ' || r::text);
  -- The flyer is put out again with a new time: Ari keeps his own right.
  r := calendar_gather('ari-486', jsonb_build_array((t -> 0) || '{"time":"6:00 PM"}'));
  PERFORM pg_temp.must((pg_temp.row_of('Night of Praise')).detail LIKE 'Time: 6:00 PM%', 'a changed flyer changes its day');
  -- The office changes one and takes one off. Both stand.
  PERFORM pg_temp.be('a');
  o := pg_temp.row_of('Night of Praise');
  PERFORM calendar_save(gen_random_uuid(), c, o.id, jsonb_build_object('title', 'Night of Praise and Prayer', 'day', d, 'from', '19:30'));
  PERFORM pg_temp.must(calendar_off((pg_temp.row_of('Not ours')).id, NULL), 'the office takes one off');
  PERFORM pg_temp.must(calendar_off((pg_temp.row_of('Battle Cry Sunday')).id, NULL), 'and one that is past');
  r := calendar_gather('ari-486', t);
  PERFORM pg_temp.must((r ->> 'left_off')::int = 2 AND (r ->> 'put_on')::int = 0 AND (r ->> 'changed')::int = 0, 'nothing is put back or put over: ' || r::text);
  PERFORM pg_temp.must((pg_temp.row_of('Night of Praise and Prayer')).id IS NOT NULL AND (pg_temp.row_of('Night of Praise')).id IS NULL AND (pg_temp.row_of('Not ours')).id IS NULL, 'her words stand');
  r := calendar_gather('ari-486', jsonb_build_array(jsonb_build_object('key', 'k-again', 'title', 'Not ours day', 'day', d)));
  PERFORM pg_temp.must((r ->> 'put_on')::int = 0, 'nor under another telling: ' || r::text);
  -- The flyer reaches the calendar, and the record says who did what.
  PERFORM pg_temp.must(EXISTS (SELECT 1 FROM jsonb_array_elements(calendar_things(d, d) -> 'things') x WHERE x ->> 'title' = 'Gospel Fest 2027' AND x ->> 'picture' = pic), 'the day has its flyer');
  r := calendar_record(c);
  PERFORM pg_temp.must(EXISTS (SELECT 1 FROM jsonb_array_elements(r) x WHERE x ->> 'who' = 'Ari' AND x ->> 'did' = 'put on' AND x ->> 'title' = 'Night of Praise')
    AND EXISTS (SELECT 1 FROM jsonb_array_elements(r) x WHERE x ->> 'who' = 'Olive Owner' AND x ->> 'did' = 'changed' AND x ->> 'words' LIKE 'was Night of Praise%')
    AND EXISTS (SELECT 1 FROM jsonb_array_elements(r) x WHERE x ->> 'who' = 'Olive Owner' AND x ->> 'did' = 'taken off' AND x ->> 'title' = 'Not ours')
    AND (SELECT count(*) FROM jsonb_array_elements(r) x WHERE x ->> 'did' = 'left off') = 2, 'the record: ' || r::text);
  -- A draft service shows to the office and not to a member.
  INSERT INTO church_service_programs (instance_id, service_date, service_type, title, theme, start_time, status, created_by) VALUES (c, d, 'special', 'x', 'Watch Night', '22:30', 'draft', '00000000-0000-4000-a000-0000000a0486');
  PERFORM pg_temp.must(EXISTS (SELECT 1 FROM jsonb_array_elements(calendar_things(d, d) -> 'things') x WHERE x ->> 'title' = 'Watch Night' AND (x ->> 'draft')::boolean), 'the office sees what it is still making');
  PERFORM pg_temp.be('f');
  PERFORM pg_temp.must(NOT EXISTS (SELECT 1 FROM jsonb_array_elements(calendar_things(d, d) -> 'things') x WHERE x ->> 'title' = 'Watch Night') AND EXISTS (SELECT 1 FROM jsonb_array_elements(calendar_things(d, d) -> 'things') x WHERE x ->> 'title' = 'Gospel Fest 2027'), 'a member sees the event and not the draft');
  PERFORM pg_temp.must(calendar_record(c) = '[]', 'and not the record');
  SET LOCAL ROLE authenticated;
  BEGIN PERFORM calendar_gather('ari-486', t); RAISE EXCEPTION 'a member filled the calendar'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM pg_temp.must((SELECT count(*) FROM calendar_log) = 0 AND (SELECT count(*) FROM calendar_book) = 0, 'nor by reading the tables');
  RESET ROLE;
  RAISE NOTICE 'ARI KEEPS THE CALENDAR SMOKE: PASS';
END $$;
ROLLBACK;
