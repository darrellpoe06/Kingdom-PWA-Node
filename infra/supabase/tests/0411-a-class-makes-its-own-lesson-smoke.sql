-- 0411 smoke: a class's own lesson stays in the class. One transaction; ROLLS BACK.
-- A owns the church. B teaches class one, D teaches class two. C is a parent in class one. 9 is a stranger.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0411')::uuid, 'authenticated', 'authenticated', k || '0411@test.local', '', now(), now()
  FROM unnest(ARRAY['a','b','c','d','9']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010411', 'smoke-0411', 'Lesson Smoke Church', 'church'), ('00000000-0000-4000-b000-000000020411', 'smoke-0411-b', 'Other Church', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name)
SELECT '00000000-0000-4000-b000-000000010411', ('00000000-0000-4000-a000-0000000' || k || '0411')::uuid, r, 'Person ' || k FROM (VALUES ('a','owner'), ('b','member'), ('c','member'), ('d','member')) v(k, r);
INSERT INTO lesson_questions (id, instance_id, question, same_as, band) VALUES
  ('00000000-0000-4000-c000-000000010411', '00000000-0000-4000-b000-000000010411', 'Why do we pray out loud?', 'x1', 'child'),
  ('00000000-0000-4000-c000-000000020411', '00000000-0000-4000-b000-000000020411', 'Another church asks this?', 'x2', 'child');

CREATE OR REPLACE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  IF k = 'anon' THEN PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true); PERFORM set_config('role', 'anon', true); RETURN; END IF;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0411', 'role', 'authenticated')::text, true);
  PERFORM set_config('role', 'authenticated', true);
END $$;
CREATE OR REPLACE FUNCTION pg_temp.ok(yes boolean, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF yes IS NOT TRUE THEN RAISE EXCEPTION '0411: %', what; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.refused(q text) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE n int;
BEGIN EXECUTE q; GET DIAGNOSTICS n = ROW_COUNT; RETURN n = 0;
EXCEPTION WHEN insufficient_privilege OR check_violation THEN RETURN true; END $$;

DO $$
DECLARE one uuid; two uuid; l uuid; r church_class_lessons;
  ready text := 'UPDATE church_class_lessons SET state = ''ready'' WHERE id = %L';
BEGIN
  PERFORM pg_temp.be('a');
  INSERT INTO church_classes (instance_id, name) VALUES ('00000000-0000-4000-b000-000000010411', 'One') RETURNING id INTO one;
  INSERT INTO church_classes (instance_id, name) VALUES ('00000000-0000-4000-b000-000000010411', 'Two') RETURNING id INTO two;
  INSERT INTO church_class_teachers (class_id, user_id, display_name) VALUES (one, '00000000-0000-4000-a000-0000000b0411', 'B'), (two, '00000000-0000-4000-a000-0000000d0411', 'D');
  INSERT INTO church_class_students (class_id, first_name, guardian_user_id) VALUES (one, 'Kid', '00000000-0000-4000-a000-0000000c0411');

  PERFORM pg_temp.be('b');
  INSERT INTO church_class_lessons (class_id, title, question_id, made_by, approved_by) VALUES (one, 'Praying out loud', '00000000-0000-4000-c000-000000010411', NULL, '00000000-0000-4000-a000-0000000a0411') RETURNING id INTO l;
  SELECT * INTO r FROM church_class_lessons WHERE id = l;
  PERFORM pg_temp.ok(r.made_by = '00000000-0000-4000-a000-0000000b0411' AND r.approved_by IS NULL, 'the phone says who made or approved it');
  PERFORM pg_temp.ok(pg_temp.refused(format(ready, l)), 'an empty lesson is made ready');
  PERFORM pg_temp.ok(pg_temp.refused(format('INSERT INTO church_class_lessons (class_id, title) VALUES (%L, ''x'')', two)), 'a teacher writes in another class');
  PERFORM pg_temp.ok(pg_temp.refused(format('UPDATE church_class_lessons SET question_id = ''00000000-0000-4000-c000-000000020411'' WHERE id = %L', l)), 'another church''s question');
  PERFORM pg_temp.ok(pg_temp.refused(format('UPDATE church_class_lessons SET word = ARRAY[''For God so loved the world''] WHERE id = %L', l)), 'a verse typed by hand');

  -- While it is being made, only the class's teachers and the office see it.
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.ok(NOT EXISTS (SELECT 1 FROM church_class_lessons WHERE id = l), 'a parent reads one that is not ready');

  PERFORM pg_temp.be('b');
  UPDATE church_class_lessons SET question = 'Why do we pray out loud?', word = ARRAY['Matthew 6:5-6', 'Psalms 5', '1 John 5:14'], live_it = 'Pray once out loud.', teach_back = '["Who hears us?"]', found = '[{"says":"A fact","who":""}]' WHERE id = l;
  PERFORM pg_temp.ok(pg_temp.refused(format(ready, l)), 'a fact with nobody behind it is made ready');
  UPDATE church_class_lessons SET found = '[{"says":"A fact","who":"A book"}]' WHERE id = l;
  PERFORM pg_temp.ok(NOT pg_temp.refused(format(ready, l)), 'a teacher makes it ready');
  SELECT * INTO r FROM church_class_lessons WHERE id = l;
  PERFORM pg_temp.ok(r.approved_by = '00000000-0000-4000-a000-0000000b0411' AND r.approved_at IS NOT NULL, 'who approved it is kept');
  PERFORM pg_temp.ok(pg_temp.refused(format('DELETE FROM church_class_lessons WHERE id = %L', l)), 'a teacher erases one');

  PERFORM pg_temp.be('c');
  PERFORM pg_temp.ok(EXISTS (SELECT 1 FROM church_class_lessons WHERE id = l), 'a parent reads the ready one');
  PERFORM pg_temp.ok(pg_temp.refused(format('UPDATE church_class_lessons SET title = ''mine'' WHERE id = %L', l)), 'a parent changes it');
  PERFORM pg_temp.be('d');
  PERFORM pg_temp.ok(NOT EXISTS (SELECT 1 FROM church_class_lessons WHERE id = l), 'the teacher of another class reads it');
  PERFORM pg_temp.be('9');
  PERFORM pg_temp.ok(NOT EXISTS (SELECT 1 FROM church_class_lessons WHERE id = l), 'a stranger reads it');
  PERFORM pg_temp.be('anon');
  PERFORM pg_temp.ok(pg_temp.refused('SELECT 1 FROM church_class_lessons'), 'a phone with no sign-in reads it');

  PERFORM pg_temp.be('b');
  UPDATE church_class_lessons SET state = 'working' WHERE id = l;
  PERFORM pg_temp.ok((SELECT approved_by IS NULL AND approved_at IS NULL FROM church_class_lessons WHERE id = l), 'taken back, it is no longer approved');
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.ok(NOT EXISTS (SELECT 1 FROM church_class_lessons WHERE id = l), 'a parent reads one taken back');
  PERFORM pg_temp.be('a');
  PERFORM pg_temp.ok(NOT pg_temp.refused(format('DELETE FROM church_class_lessons WHERE id = %L', l)), 'the office erases one');
  PERFORM set_config('role', 'none', true);
END $$;
ROLLBACK;
SELECT '0411 A CLASS MAKES ITS OWN LESSON SMOKE: PASS' AS result;
