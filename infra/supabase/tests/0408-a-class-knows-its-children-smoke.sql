-- 0408 smoke: who may see a child in a class. One transaction; ROLLS BACK.
-- P owns the church. T teaches class A. U teaches class B. G is the parent of
-- Ana in class A. K is Ana's own sign-in. S has a church seat and no class.
-- X is a stranger.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0408')::uuid, 'authenticated', 'authenticated', k || '0408@test.local', '', now(), now()
  FROM unnest(ARRAY['a','b','c','d','e','f','9']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010408', 'church-0408', 'Class Smoke Church', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name)
SELECT '00000000-0000-4000-b000-000000010408', ('00000000-0000-4000-a000-0000000' || k || '0408')::uuid, r, 'Person ' || k
  FROM (VALUES ('a','owner'), ('b','member'), ('c','member'), ('d','member'), ('e','member'), ('f','member')) v(k, r);

CREATE OR REPLACE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0408', 'role', 'authenticated')::text, true);
  PERFORM set_config('role', 'authenticated', true);
END $$;
CREATE OR REPLACE FUNCTION pg_temp.ok(yes boolean, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF yes IS NOT TRUE THEN RAISE EXCEPTION '0408: %', what; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.refused(q text) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE n int;
BEGIN EXECUTE q; GET DIAGNOSTICS n = ROW_COUNT; RETURN n = 0;
EXCEPTION WHEN insufficient_privilege OR check_violation OR foreign_key_violation THEN RETURN true; END $$;

DO $$
DECLARE
  inst uuid := '00000000-0000-4000-b000-000000010408';
  a uuid; b uuid; ana uuid; ben uuid; cy uuid; dee uuid; j jsonb;
  k uuid := '00000000-0000-4000-a000-0000000e0408'; g uuid := '00000000-0000-4000-a000-0000000d0408';
BEGIN
  PERFORM pg_temp.be('a');
  INSERT INTO church_classes (instance_id, name) VALUES (inst, 'Class A') RETURNING id INTO a;
  INSERT INTO church_classes (instance_id, name) VALUES (inst, 'Class B') RETURNING id INTO b;
  INSERT INTO church_class_teachers (class_id, user_id, display_name) VALUES (a, '00000000-0000-4000-a000-0000000b0408', 'T'), (b, '00000000-0000-4000-a000-0000000c0408', 'U');

  -- The teacher seats a child who came on the van, with no account and no parent here.
  PERFORM pg_temp.be('b');
  INSERT INTO church_class_students (class_id, first_name) VALUES (a, 'Ana') RETURNING id INTO ana;
  INSERT INTO church_class_students (class_id, first_name) VALUES (a, 'Ben') RETURNING id INTO ben;
  INSERT INTO church_class_students (class_id, first_name, parent_yes) VALUES (a, 'Cy', 'not-yet') RETURNING id INTO cy;
  INSERT INTO church_class_marks (student_id, class_id, class_date) VALUES (ana, a, '2026-12-27'), (cy, a, '2026-12-27');
  INSERT INTO church_class_reads (student_id, class_id, lesson_id, read_on, score_pct) VALUES (ana, a, 'l1', '2026-12-20', 80), (ana, a, 'l1', '2026-12-27', 100), (ben, a, 'l1', '2026-12-27', 60);
  INSERT INTO church_class_honors (student_id, class_id, words, given_on) VALUES (ana, a, 'Read the whole lesson out loud', '2026-12-27');
  PERFORM pg_temp.ok((SELECT count(*) = 3 FROM church_class_students), 'a teacher reads their class');
  PERFORM pg_temp.ok(pg_temp.refused(format('INSERT INTO church_class_students (class_id, first_name) VALUES (%L, ''Z'')', b)), 'a teacher adds to another class');
  PERFORM pg_temp.ok(pg_temp.refused(format('INSERT INTO church_class_reads (student_id, class_id, lesson_id, read_on) VALUES (%L, %L, ''l1'', ''2026-12-27'')', ana, b)), 'a record crosses classes');
  PERFORM pg_temp.ok(pg_temp.refused(format('UPDATE church_class_students SET user_id = %L WHERE id = %L', k, ana)), 'a teacher links a sign-in');
  PERFORM pg_temp.ok(pg_temp.refused(format('DELETE FROM church_class_students WHERE id = %L', ana)), 'a teacher erases a child');
  PERFORM pg_temp.ok(pg_temp.refused(format('INSERT INTO church_class_teachers (class_id, user_id, display_name) VALUES (%L, %L, ''Z'')', a, g)), 'a teacher seats a teacher');
  PERFORM pg_temp.ok(pg_temp.refused(format('INSERT INTO church_classes (instance_id, name) VALUES (%L, ''Z'')', inst)), 'a teacher opens a class');
  PERFORM pg_temp.ok((SELECT (class_together(a) ->> 'average') IS NULL), 'an average of two children is shown');
  INSERT INTO church_class_reads (student_id, class_id, lesson_id, read_on, score_pct) VALUES (cy, a, 'l1', '2026-12-27', 80);

  -- The other teacher sees none of it.
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.ok((SELECT count(*) = 1 FROM church_classes), 'teacher B reads class A');
  PERFORM pg_temp.ok((SELECT count(*) = 0 FROM church_class_students) AND (SELECT count(*) = 0 FROM church_class_reads) AND (SELECT count(*) = 0 FROM church_class_marks) AND (SELECT count(*) = 0 FROM church_class_honors), 'teacher B reads a child of class A');
  PERFORM pg_temp.ok(class_together(a) IS NULL, 'teacher B reads class A together');
  INSERT INTO church_class_students (class_id, first_name) VALUES (b, 'Dee') RETURNING id INTO dee;

  -- The child keeps their own lesson record; the office links it.
  PERFORM pg_temp.be('e');
  INSERT INTO learner_lesson_records (lesson_id, completed_at, quiz_pct) VALUES ('l2', now(), 90);
  PERFORM pg_temp.ok((SELECT count(*) = 0 FROM church_classes), 'an unlinked child reads a class');
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.ok((SELECT count(*) = 0 FROM class_app_reads(a)), 'a teacher reads an unlinked record');
  PERFORM pg_temp.be('a');
  PERFORM pg_temp.ok((SELECT count(*) = 4 FROM church_class_students), 'the office reads the flock');
  PERFORM pg_temp.ok(pg_temp.refused(format('UPDATE church_class_students SET user_id = ''00000000-0000-4000-a000-000000090408'' WHERE id = %L', ana)), 'a stranger to the church is linked');
  UPDATE church_class_students SET user_id = k, guardian_user_id = g WHERE id = ana;

  PERFORM pg_temp.be('b');
  PERFORM pg_temp.ok((SELECT count(*) = 1 FROM class_app_reads(a) WHERE student_id = ana AND lesson_id = 'l2' AND score_pct = 90), 'a teacher does not see the linked reading');
  PERFORM pg_temp.ok((SELECT count(*) = 0 FROM learner_lesson_records), 'a teacher reads the record table itself');
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.ok((SELECT count(*) = 0 FROM class_app_reads(a)), 'teacher B sees the linked reading');

  -- The parent, and the child, read that one child.
  PERFORM pg_temp.be('d');
  PERFORM pg_temp.ok((SELECT count(*) = 1 AND min(first_name) = 'Ana' FROM church_class_students), 'a parent reads another child');
  PERFORM pg_temp.ok((SELECT count(*) = 2 FROM church_class_reads), 'a parent reads another child''s scores');
  j := class_together(a);
  PERFORM pg_temp.ok((j ->> 'children')::int = 3 AND (j ->> 'lessons')::int = 4 AND (j ->> 'average')::int = 83, 'together is wrong: ' || j::text);
  PERFORM pg_temp.ok(j -> 'honors' -> 0 ->> 'name' = 'Ana', 'the honor is not shared');
  PERFORM pg_temp.ok(pg_temp.refused(format('UPDATE church_class_reads SET score_pct = 100 WHERE class_id = %L', a)), 'a parent changes a score');
  PERFORM pg_temp.be('e');
  PERFORM pg_temp.ok((SELECT count(*) = 1 FROM church_class_students), 'a child reads another child');

  -- A seat in the church, or none, is not a class.
  PERFORM pg_temp.be('f');
  PERFORM pg_temp.ok((SELECT count(*) = 0 FROM church_classes) AND (SELECT count(*) = 0 FROM church_class_students) AND class_together(a) IS NULL, 'a seat reads the children');
  PERFORM pg_temp.be('9');
  PERFORM pg_temp.ok((SELECT count(*) = 0 FROM church_classes) AND (SELECT count(*) = 0 FROM church_class_students), 'a stranger reads the children');

  -- Only the office erases, everything goes, and the log keeps no name.
  PERFORM pg_temp.be('a');
  DELETE FROM church_class_students WHERE id = ana;
  PERFORM pg_temp.ok((SELECT count(*) = 0 FROM church_class_reads WHERE student_id = ana), 'erased, but the scores stayed');
  PERFORM pg_temp.ok((SELECT count(*) = 1 FROM put_out_log WHERE instance_id = inst AND what = 'class record erased' AND person = ''), 'the erasing was not logged, or kept a name');
  PERFORM set_config('role', 'postgres', true);
END $$;
\echo '0408 SMOKE: PASS'
ROLLBACK;
