-- =============================================================================
-- 0409 SMOKE — a certificate names its lessons (DR-2432)
-- =============================================================================
-- One transaction; ROLLS BACK. PASS prints 'CERTIFICATE NAMES ITS LESSONS SMOKE: PASS'.
-- Every account and instance here is a test row inside this rollback.
-- =============================================================================
BEGIN;
\set o '00000000-0000-4000-a000-0000000a0409'
\set a '00000000-0000-4000-a000-0000000b0409'
\set b '00000000-0000-4000-a000-0000000c0409'
\set s '00000000-0000-4000-a000-0000000d0409'
\set c '00000000-0000-4000-b000-000000010409'
\set c2 '00000000-0000-4000-b000-000000020409'
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at) VALUES
  ('00000000-0000-0000-0000-000000000000', :'o', 'authenticated','authenticated','o0409@test.local','', now(), now()),
  ('00000000-0000-0000-0000-000000000000', :'a', 'authenticated','authenticated','a0409@test.local','', now(), now()),
  ('00000000-0000-0000-0000-000000000000', :'b', 'authenticated','authenticated','b0409@test.local','', now(), now()),
  ('00000000-0000-0000-0000-000000000000', :'s', 'authenticated','authenticated','s0409@test.local','', now(), now());
INSERT INTO instances (id, slug, display_name, instance_type) VALUES
  (:'c',  'church-0409a', 'Church 0409 (smoke)', 'church'),
  (:'c2', 'church-0409b', 'Other church 0409 (smoke)', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES
  (:'c',  :'o', 'admin',  'Office O'),
  (:'c',  :'a', 'member', 'Applicant A'),
  (:'c',  :'b', 'member', 'Member B'),
  (:'c2', :'s', 'admin',  'Other office S');
INSERT INTO institute_settings (instance_id) VALUES (:'c');
CREATE OR REPLACE FUNCTION pg_temp.as_user(_who uuid) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', _who, 'role', 'authenticated')::text, true);
  PERFORM set_config('role', 'authenticated', true);
END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_anon() RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  PERFORM set_config('role', 'anon', true);
END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_postgres() RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('role', 'postgres', true);
END $$;
GRANT EXECUTE ON FUNCTION pg_temp.as_user(uuid) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION pg_temp.as_anon() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION pg_temp.as_postgres() TO authenticated, anon;
DO $$
DECLARE
  o uuid := '00000000-0000-4000-a000-0000000a0409';
  a uuid := '00000000-0000-4000-a000-0000000b0409';
  b uuid := '00000000-0000-4000-a000-0000000c0409';
  s uuid := '00000000-0000-4000-a000-0000000d0409';
  c uuid := '00000000-0000-4000-b000-000000010409';
  v_enroll uuid;
  v_plain uuid;
  v_ids text[];
  v_n int;
  v_done jsonb;
  v_refused boolean;
BEGIN
  -- 1. A member, and another church's office, cannot write what a certificate requires.
  FOREACH v_plain IN ARRAY ARRAY[a, s] LOOP
    PERFORM pg_temp.as_user(v_plain);
    v_refused := false;
    BEGIN
      INSERT INTO institute_cores (instance_id, program_key, version, lesson_ids) VALUES (c, 'ministry-leadership', 'x', ARRAY['one']);
    EXCEPTION WHEN OTHERS THEN v_refused := true;
    END;
    IF NOT v_refused THEN RAISE EXCEPTION '0409: someone who is not this church''s office set the required lessons'; END IF;
  END LOOP;

  -- 2. The office approves three lessons and opens enrollment; anyone can read them.
  PERFORM pg_temp.as_user(o);
  INSERT INTO institute_cores (instance_id, program_key, version, lesson_ids) VALUES (c, 'ministry-leadership', 'v1', ARRAY['l1', 'l2', 'l3']);
  UPDATE institute_settings SET exemption_status = 'confirmed', enrollment_open = true WHERE instance_id = c;
  PERFORM pg_temp.as_anon();
  SELECT count(*) INTO v_n FROM institute_cores WHERE instance_id = c;
  IF v_n <> 1 THEN RAISE EXCEPTION '0409: a visitor cannot read what the certificate requires'; END IF;

  -- 3. A applies and sends a shorter list of their own: the server keeps the approved one.
  PERFORM pg_temp.as_user(a);
  INSERT INTO institute_enrollments (instance_id, program_key, program_title, course_keys, lesson_ids)
    VALUES (c, 'ministry-leadership', 'Ministry Leadership', '{}', ARRAY['l1']) RETURNING id, lesson_ids INTO v_enroll, v_ids;
  IF v_ids IS DISTINCT FROM ARRAY['l1', 'l2', 'l3'] THEN RAISE EXCEPTION '0409: the browser chose its own required lessons: %', v_ids; END IF;
  PERFORM pg_temp.as_user(o);
  UPDATE institute_enrollments SET status = 'accepted' WHERE id = v_enroll;

  -- 4. PROVEN-TO-CATCH: one passed quiz in the course is not the course.
  PERFORM pg_temp.as_user(a);
  INSERT INTO learner_lesson_records (user_id, lesson_id, course_key, quiz_pct, quiz_passed, quiz_at) VALUES (a, 'l1', 'church-offices', 90, true, now());
  INSERT INTO learner_lesson_records (user_id, lesson_id, course_key, quiz_pct, quiz_passed, quiz_at) VALUES (a, 'l2', 'church-offices', 40, false, now());
  v_done := institute_completion(v_enroll);
  IF (v_done->>'complete')::boolean THEN RAISE EXCEPTION '0409: complete with two of three lessons not passed'; END IF;
  IF v_done->'lessonsMissing' IS DISTINCT FROM '["l2", "l3"]'::jsonb THEN RAISE EXCEPTION '0409: the lessons still to pass are named wrongly: %', v_done::text; END IF;

  -- 5. The office changes the list later: A is held to the one that stood when they applied.
  PERFORM pg_temp.as_user(o);
  UPDATE institute_cores SET lesson_ids = ARRAY['l1', 'l2', 'l3', 'l4'], version = 'v2' WHERE instance_id = c AND program_key = 'ministry-leadership';
  PERFORM pg_temp.as_user(a);
  UPDATE learner_lesson_records SET quiz_passed = true, quiz_pct = 90 WHERE user_id = a AND lesson_id = 'l2';
  INSERT INTO learner_lesson_records (user_id, lesson_id, course_key, quiz_pct, quiz_passed, quiz_at) VALUES (a, 'l3', 'church-offices', 80, true, now());
  v_done := institute_completion(v_enroll);
  IF NOT (v_done->>'complete')::boolean THEN RAISE EXCEPTION '0409: every required lesson is passed and it does not read complete: %', v_done::text; END IF;

  -- 6. Nothing required is never complete, and a program with no approved list keeps the older rule.
  PERFORM pg_temp.as_user(b);
  INSERT INTO institute_enrollments (instance_id, program_key, program_title, course_keys)
    VALUES (c, 'biblical-studies', 'Biblical Studies', '{}') RETURNING id INTO v_plain;
  PERFORM pg_temp.as_user(o);
  UPDATE institute_enrollments SET status = 'accepted' WHERE id = v_plain;
  IF (institute_completion(v_plain)->>'complete')::boolean THEN RAISE EXCEPTION '0409: an enrollment that requires nothing reads complete'; END IF;

  -- 7. PROVEN-TO-CATCH: a grade in the lesson with the longest name is kept (it was refused at 120 letters).
  PERFORM pg_temp.as_user(b);
  INSERT INTO learner_lesson_records (user_id, lesson_id, course_key, quiz_pct, quiz_passed, quiz_at) VALUES (b, 'll' || repeat('x', 137), 'living-lessons', 90, true, now());

  PERFORM pg_temp.as_postgres();
  RAISE NOTICE 'CERTIFICATE NAMES ITS LESSONS SMOKE: PASS';
END $$;
ROLLBACK;
