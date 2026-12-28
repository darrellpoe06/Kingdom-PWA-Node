-- 0420: quizzes and certificates, attacked as the role that would attack them. Any failure RAISEs.
\set ON_ERROR_STOP on
BEGIN;
-- Safe on a real database: everything is this test's own and rolled back.
INSERT INTO auth.users (id, email)
  SELECT 'a0000000-0000-0000-0000-000000000001', 'darrellpoe06@gmail.com'
   WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = 'darrellpoe06@gmail.com');
INSERT INTO auth.users (id, email) VALUES
  ('a0000000-0000-0000-0000-000000000005', 'academy-smoke-learner@example.invalid'),
  ('a0000000-0000-0000-0000-000000000006', 'academy-smoke-stranger@example.invalid');
SELECT set_config('smoke.admin', (SELECT id::text FROM auth.users WHERE lower(email) = 'darrellpoe06@gmail.com' LIMIT 1), true);

INSERT INTO academy_admins (user_id) VALUES (current_setting('smoke.admin')::uuid) ON CONFLICT DO NOTHING;

CREATE FUNCTION pg_temp.act(n int) RETURNS void LANGUAGE sql AS $$
  SELECT set_config('request.jwt.claims', CASE WHEN n = 0 THEN '' ELSE json_build_object('sub',
    CASE WHEN n = 1 THEN current_setting('smoke.admin') ELSE 'a0000000-0000-0000-0000-00000000000' || n END)::text END, true) $$;
CREATE FUNCTION pg_temp.expect(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$
  BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION 'ACADEMY QUIZ WALL BROKEN: %', what; END IF; END $$;
-- Refused means: permission denied, or a function's own refusal whose words contain why, or no row touched.
CREATE FUNCTION pg_temp.refused(q text, what text, why text DEFAULT NULL) RETURNS void LANGUAGE plpgsql AS $$
  DECLARE n bigint;
  BEGIN
    BEGIN EXECUTE q; GET DIAGNOSTICS n = ROW_COUNT;
    EXCEPTION
      WHEN insufficient_privilege THEN RETURN;
      WHEN raise_exception THEN
        PERFORM pg_temp.expect(why IS NOT NULL AND position(why in SQLERRM) > 0, what || ' (said: ' || SQLERRM || ')');
        RETURN;
    END;
    PERFORM pg_temp.expect(why IS NULL AND n = 0, what);
  END $$;

-- This test counts every published lesson and quiz of the course, so hide any real ones for its length.
UPDATE academy_lessons SET status = 'draft' WHERE course_id = 'homeowner';
UPDATE academy_quizzes SET status = 'draft' WHERE lesson_id IN (SELECT id FROM academy_lessons WHERE course_id = 'homeowner');
INSERT INTO academy_lessons (id, course_id, chapter, title, status) VALUES ('smoke-q-lesson', 'homeowner', 8, 'L', 'published');
INSERT INTO academy_lessons (id, course_id, chapter, title, status) VALUES ('smoke-other-lesson', 'investor', 10, 'O', 'published');
INSERT INTO academy_quizzes (id, lesson_id, title, pass_pct, status) VALUES
  ('smoke-quiz', 'smoke-q-lesson', 'Q', 100, 'published');
INSERT INTO academy_quiz_questions (id, quiz_id, position, prompt, choices) VALUES
  ('b0000000-0000-0000-0000-000000000001', 'smoke-quiz', 1, 'one', '{a,b}'),
  ('b0000000-0000-0000-0000-000000000002', 'smoke-quiz', 2, 'two', '{a,b}');
INSERT INTO academy_quiz_keys VALUES ('b0000000-0000-0000-0000-000000000001', 1), ('b0000000-0000-0000-0000-000000000002', 0);
INSERT INTO academy_entitlements (user_id, product_id, source) VALUES ('a0000000-0000-0000-0000-000000000005', 'homeowner', 'grant');
INSERT INTO academy_customers (user_id, full_name) VALUES ('a0000000-0000-0000-0000-000000000005', 'Smoke Learner');

SELECT pg_temp.act(0); SET LOCAL ROLE anon;
SELECT pg_temp.refused('SELECT * FROM academy_quiz_questions', 'a visitor reads questions');
SELECT pg_temp.refused('SELECT * FROM academy_certificates', 'a visitor lists certificates');
SELECT pg_temp.refused($q$SELECT academy_submit_quiz('smoke-quiz', '{}')$q$, 'a visitor takes a quiz');
SELECT pg_temp.refused($q$SELECT academy_claim_certificate('homeowner')$q$, 'a visitor claims a certificate');
RESET ROLE;

SELECT pg_temp.act(6); SET LOCAL ROLE authenticated;
SELECT pg_temp.expect(count(*) = 0, 'a non-owner sees the quiz') FROM academy_quizzes WHERE id = 'smoke-quiz';
SELECT pg_temp.expect(count(*) = 0, 'a non-owner sees questions') FROM academy_quiz_questions WHERE quiz_id = 'smoke-quiz';
SELECT pg_temp.refused($q$SELECT academy_submit_quiz('smoke-quiz', '{}')$q$, 'a non-owner takes the quiz', 'not available');
SELECT pg_temp.refused($q$SELECT academy_claim_certificate('homeowner')$q$, 'a non-owner claims', 'not on your account');
RESET ROLE;

SELECT pg_temp.act(5); SET LOCAL ROLE authenticated;
SELECT pg_temp.expect(count(*) = 2, 'the owner cannot see the questions') FROM academy_quiz_questions WHERE quiz_id = 'smoke-quiz';
SELECT pg_temp.expect(count(*) = 0, 'a student reads the answer key') FROM academy_quiz_keys;
SELECT pg_temp.refused($q$UPDATE academy_quizzes SET pass_pct = 1$q$, 'a student lowers the pass mark');
SELECT pg_temp.refused($q$INSERT INTO academy_quiz_attempts (user_id, quiz_id, score_pct, passed) VALUES ('a0000000-0000-0000-0000-000000000005', 'smoke-quiz', 100, true)$q$, 'a student writes a pass');
SELECT pg_temp.refused($q$INSERT INTO academy_certificates (user_id, course_id, course_title, holder_name, verify_code) VALUES ('a0000000-0000-0000-0000-000000000005', 'homeowner', 't', 'n', 'x')$q$, 'a student writes a certificate');
SELECT pg_temp.refused($q$SELECT academy_claim_certificate('homeowner')$q$, 'claimed before the lesson', 'every lesson');
SELECT pg_temp.refused($q$INSERT INTO academy_progress (user_id, lesson_id, completed_at) VALUES ('a0000000-0000-0000-0000-000000000005', 'smoke-q-lesson', now())$q$, 'completed without passing the quiz', 'quiz first');
SELECT pg_temp.refused($q$INSERT INTO academy_progress (user_id, lesson_id, completed_at) VALUES ('a0000000-0000-0000-0000-000000000005', 'smoke-other-lesson', now())$q$, 'completed an unbought lesson', 'not available');
SELECT pg_temp.expect(academy_submit_quiz('smoke-quiz', '{"b0000000-0000-0000-0000-000000000001":1}') = '{"score":50,"passed":false,"passPct":100}'::jsonb, 'half right passed');
SELECT pg_temp.expect((academy_submit_quiz('smoke-quiz', '{"b0000000-0000-0000-0000-000000000001":1,"b0000000-0000-0000-0000-000000000002":0}') ->> 'passed')::boolean, 'all right did not pass');
INSERT INTO academy_progress (user_id, lesson_id, completed_at) VALUES ('a0000000-0000-0000-0000-000000000005', 'smoke-q-lesson', '2001-01-01');
SELECT pg_temp.expect((SELECT completed_at = now() FROM academy_progress WHERE lesson_id = 'smoke-q-lesson'), 'the student chose the completion time');
SELECT pg_temp.refused($q$UPDATE academy_progress SET lesson_id = 'smoke-other-lesson' WHERE lesson_id = 'smoke-q-lesson'$q$, 'a completion moved to another lesson', 'cannot be moved');
RESET ROLE;
-- A quiz published after the lesson was finished still has to be passed.
INSERT INTO academy_quizzes (id, lesson_id, title, pass_pct, status) VALUES ('smoke-late', 'smoke-q-lesson', 'Late', 100, 'published');
INSERT INTO academy_quiz_questions (id, quiz_id, position, prompt, choices) VALUES ('b0000000-0000-0000-0000-000000000003', 'smoke-late', 1, 'three', '{a,b}');
INSERT INTO academy_quiz_keys VALUES ('b0000000-0000-0000-0000-000000000003', 0);
SELECT pg_temp.act(5); SET LOCAL ROLE authenticated;
SELECT pg_temp.refused($q$SELECT academy_claim_certificate('homeowner')$q$, 'claimed before the quiz', 'every quiz');
SELECT academy_submit_quiz('smoke-late', '{"b0000000-0000-0000-0000-000000000003":0}');

-- Purchases: nothing the student sends adds, changes or restores one; and no one makes themself admin.
SELECT pg_temp.refused($q$INSERT INTO academy_entitlements (user_id, product_id) VALUES ('a0000000-0000-0000-0000-000000000005', 'complete-academy')$q$, 'a student buys for free');
SELECT pg_temp.refused($q$UPDATE academy_entitlements SET product_id = 'complete-academy'$q$, 'a student upgrades a purchase');
SELECT pg_temp.refused($q$UPDATE academy_entitlements SET revoked_at = NULL$q$, 'a student restores a purchase');
SELECT pg_temp.refused($q$DELETE FROM academy_entitlements$q$, 'a student deletes a purchase');
SELECT pg_temp.refused($q$INSERT INTO academy_admins (user_id) VALUES ('a0000000-0000-0000-0000-000000000005')$q$, 'a student becomes admin');
SELECT pg_temp.expect(NOT academy_is_admin(), 'a student is admin');
SELECT set_config('smoke.code', academy_claim_certificate('homeowner') ->> 'verifyCode', true);
SELECT pg_temp.expect(length(current_setting('smoke.code')) = 32, 'short code');
SELECT pg_temp.expect(academy_claim_certificate('homeowner') ->> 'verifyCode' = current_setting('smoke.code'), 'a second claim made a second certificate');
SELECT pg_temp.refused($q$UPDATE academy_certificates SET revoked_at = now()$q$, 'a student revokes');
SELECT pg_temp.refused($q$UPDATE academy_certificates SET holder_name = 'Somebody Else'$q$, 'a student renames a certificate');
SELECT academy_submit_quiz('smoke-quiz', '{}') FROM generate_series(1, 8);
SELECT pg_temp.refused($q$SELECT academy_submit_quiz('smoke-quiz', '{}')$q$, 'an eleventh try', 'ten tries');
RESET ROLE;

SELECT pg_temp.act(6); SET LOCAL ROLE authenticated;
SELECT pg_temp.expect(count(*) = 0, 'a stranger reads the certificate') FROM academy_certificates;
SELECT pg_temp.expect(count(*) = 0, 'a stranger reads attempts') FROM academy_quiz_attempts;
RESET ROLE;

SELECT pg_temp.act(0); SET LOCAL ROLE anon;
SELECT pg_temp.expect(academy_verify_certificate(lower(current_setting('smoke.code'))) @> '{"holderName":"Smoke Learner","issuedBy":"Poe Properties Academy","revoked":false}', 'a real code does not verify');
SELECT pg_temp.expect(academy_verify_certificate('nope') IS NULL, 'a made-up code verifies');
RESET ROLE;

SELECT pg_temp.act(1); SET LOCAL ROLE authenticated;
UPDATE academy_certificates SET revoked_at = now() WHERE verify_code = current_setting('smoke.code');
RESET ROLE;
SELECT pg_temp.act(0); SET LOCAL ROLE anon;
SELECT pg_temp.expect((academy_verify_certificate(current_setting('smoke.code')) ->> 'revoked')::boolean, 'revocation does not show');
RESET ROLE;
-- Registering an admin address after the list was recorded grants nothing.
INSERT INTO auth.users (id, email) VALUES ('a0000000-0000-0000-0000-000000000007', 'MRSPOE06@GMAIL.COM');
SELECT pg_temp.act(7); SET LOCAL ROLE authenticated;
SELECT pg_temp.expect(NOT academy_is_admin(), 'an address alone made an admin');
RESET ROLE;
\echo 'ACADEMY QUIZ SMOKE: PASS'
ROLLBACK;
