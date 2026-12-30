-- 0410 smoke: a child leaves a question, and only this church's teachers read it. One transaction; ROLLS BACK.
-- P owns the church. T teaches. S has a seat and no class. X is a stranger.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0410')::uuid, 'authenticated', 'authenticated', k || '0410@test.local', '', now(), now()
  FROM unnest(ARRAY['a','b','c','9']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010410', 'colg', 'Question Smoke Church', 'church') ON CONFLICT (slug) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name)
SELECT (SELECT id FROM instances WHERE slug = 'colg'), ('00000000-0000-4000-a000-0000000' || k || '0410')::uuid, r, 'Person ' || k FROM (VALUES ('a','owner'), ('b','member'), ('c','member')) v(k, r);

CREATE OR REPLACE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  IF k = 'anon' THEN PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true); PERFORM set_config('role', 'anon', true); RETURN; END IF;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0410', 'role', 'authenticated')::text, true);
  PERFORM set_config('role', 'authenticated', true);
END $$;
CREATE OR REPLACE FUNCTION pg_temp.ok(yes boolean, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF yes IS NOT TRUE THEN RAISE EXCEPTION '0410: %', what; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.refused(q text) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE n int;
BEGIN EXECUTE q; GET DIAGNOSTICS n = ROW_COUNT; RETURN n = 0;
EXCEPTION WHEN insufficient_privilege OR check_violation THEN RETURN true; END $$;

DO $$
DECLARE home uuid; c uuid; was int; f text;
BEGIN
  SELECT id INTO home FROM instances WHERE slug = 'colg';
  SELECT count(*) INTO was FROM lesson_questions;
  PERFORM pg_temp.be('a');
  INSERT INTO church_classes (instance_id, name) VALUES (home, 'Smoke 0410') RETURNING id INTO c;
  INSERT INTO church_class_teachers (class_id, user_id, display_name) VALUES (c, '00000000-0000-4000-a000-0000000b0410', 'T');

  -- A child with no account leaves one, and the same one again.
  PERFORM pg_temp.be('anon');
  PERFORM pg_temp.ok(leave_a_question('How do airplanes  fly smoke0410?', 'child', 'll1-x'), 'a child leaves a question');
  PERFORM pg_temp.ok(leave_a_question('how do airplanes fly, smoke0410', 'child', NULL), 'the same one again');
  FOREACH f IN ARRAY ARRAY['my name is Ana and why', 'call me at 217 555 0100 ok', 'write a@b.co please why', 'see www.x.com now', 'I live on Elm street why', 'why?', repeat('a', 201)] LOOP
    PERFORM pg_temp.ok(NOT leave_a_question(f, 'child', NULL), 'words that say who or where are kept: ' || left(f, 20));
  END LOOP;
  PERFORM pg_temp.ok(NOT leave_a_question('How do airplanes fly smoke?', 'nobody', NULL), 'an age that is not one');
  PERFORM pg_temp.ok(pg_temp.refused('SELECT 1 FROM lesson_questions'), 'a stranger reads the questions');
  PERFORM pg_temp.ok(pg_temp.refused(format('INSERT INTO lesson_questions (instance_id, question, same_as, band) VALUES (%L, ''Straight in, why?'', ''z'', ''child'')', home)), 'a row goes in past the door');

  PERFORM pg_temp.be('b');
  PERFORM pg_temp.ok((SELECT count(*) = was + 1 FROM lesson_questions), 'a teacher reads it, once');
  PERFORM pg_temp.ok((SELECT times = 2 AND question = 'How do airplanes fly smoke0410?' FROM lesson_questions WHERE same_as LIKE '%smoke0410'), 'counted, not kept twice');
  PERFORM pg_temp.ok(pg_temp.refused('UPDATE lesson_questions SET question = ''Changed words here'' WHERE same_as LIKE ''%smoke0410'''), 'a teacher changes a child''s words');
  PERFORM pg_temp.ok(NOT pg_temp.refused('UPDATE lesson_questions SET state = ''lesson'', decided_by = auth.uid() WHERE same_as LIKE ''%smoke0410'''), 'a teacher decides it');
  PERFORM pg_temp.ok(pg_temp.refused('DELETE FROM lesson_questions WHERE same_as LIKE ''%smoke0410'''), 'a teacher erases one');
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.ok((SELECT count(*) = 0 FROM lesson_questions), 'a seat with no class reads them');
  PERFORM pg_temp.be('9');
  PERFORM pg_temp.ok((SELECT count(*) = 0 FROM lesson_questions), 'an outsider reads them');
  PERFORM pg_temp.be('a');
  PERFORM pg_temp.ok(NOT pg_temp.refused('DELETE FROM lesson_questions WHERE same_as LIKE ''%smoke0410'''), 'the office erases one');
  PERFORM set_config('role', 'none', true);

  -- The row can never say who asked or at what hour.
  PERFORM pg_temp.ok(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'lesson_questions'
    AND (column_name ~ '(asked_by|user|student|phone|device|_ip)' OR data_type LIKE 'timestamp%')), 'the row says who, or when to the minute');
  -- A flood stops at the day's limit.
  FOR i IN 1..230 LOOP PERFORM leave_a_question('Flood number smoke ' || i || ' here?', 'teen', NULL); END LOOP;
  PERFORM pg_temp.ok((SELECT count(*) <= 200 FROM lesson_questions WHERE first_on = (now() AT TIME ZONE 'America/Chicago')::date), 'a flood gets in');
END $$;
ROLLBACK;
SELECT '0410 A QUESTION BECOMES A LESSON SMOKE: PASS' AS result;
