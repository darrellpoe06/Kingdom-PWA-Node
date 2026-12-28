-- 0420: Academy quizzes and completion certificates.
--
-- Additive: six new academy_* tables, three functions, one trigger on academy_progress, and a
-- narrower academy_is_admin. No table, row or policy outside the Academy changes.
--
--   admin             named by account id, recorded once from the accounts that hold the three
--                     addresses when this first runs. Registering an address later grants nothing.
--   completion        the database accepts "complete" only for a lesson the person may read, after
--                     its quiz is passed, and stamps the time itself
--
--   answers           live in a table only an admin can read; the database does the grading
--   attempts          written only by academy_submit_quiz; ten a day per quiz
--   certificates      written only by academy_claim_certificate, which re-checks ownership,
--                     every published lesson and every published quiz at the moment of issue
--   verification      anyone holding the code sees name, course, date, issuer and revocation
--
-- A certificate records completion of a course. It is not an academic credential.
BEGIN;
SET LOCAL check_function_bodies = off;

CREATE TABLE IF NOT EXISTS public.academy_admins (
  user_id  uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  added_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.academy_admins ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_admins FROM anon, authenticated;
GRANT ALL ON public.academy_admins TO service_role;

-- Once only, so a later replay cannot hand the role to whoever registered a missing address.
INSERT INTO public.academy_admins (user_id)
  SELECT u.id FROM auth.users u
   WHERE lower(coalesce(u.email, '')) IN ('darrellpoe06@gmail.com', 'mrspoe06@gmail.com', '15636502416@phone.poetech.us')
     AND NOT EXISTS (SELECT 1 FROM public.academy_admins);

CREATE OR REPLACE FUNCTION public.academy_is_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM academy_admins a WHERE a.user_id = auth.uid())
$$;
REVOKE ALL ON FUNCTION public.academy_is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_is_admin() TO authenticated, service_role;

CREATE TABLE IF NOT EXISTS public.academy_quizzes (
  id        text PRIMARY KEY,
  lesson_id text NOT NULL REFERENCES public.academy_lessons(id) ON DELETE CASCADE,
  title     text NOT NULL,
  pass_pct  integer NOT NULL DEFAULT 70 CHECK (pass_pct BETWEEN 1 AND 100),
  status    text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published'))
);

CREATE TABLE IF NOT EXISTS public.academy_quiz_questions (
  id       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id  text NOT NULL REFERENCES public.academy_quizzes(id) ON DELETE CASCADE,
  position integer NOT NULL DEFAULT 0,
  prompt   text NOT NULL,
  choices  text[] NOT NULL CHECK (cardinality(choices) BETWEEN 2 AND 8)
);

-- The answer key, apart from the question so no student policy can ever reach it.
CREATE TABLE IF NOT EXISTS public.academy_quiz_keys (
  question_id uuid PRIMARY KEY REFERENCES public.academy_quiz_questions(id) ON DELETE CASCADE,
  correct     integer NOT NULL CHECK (correct >= 0)
);

CREATE TABLE IF NOT EXISTS public.academy_quiz_attempts (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quiz_id    text NOT NULL REFERENCES public.academy_quizzes(id) ON DELETE CASCADE,
  score_pct  integer NOT NULL CHECK (score_pct BETWEEN 0 AND 100),
  passed     boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS academy_quiz_attempts_mine ON public.academy_quiz_attempts (user_id, quiz_id, created_at);

CREATE TABLE IF NOT EXISTS public.academy_certificates (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id    text NOT NULL REFERENCES public.academy_products(id),
  course_title text NOT NULL,
  holder_name  text NOT NULL,
  verify_code  text NOT NULL UNIQUE,
  issued_at    timestamptz NOT NULL DEFAULT now(),
  revoked_at   timestamptz,
  UNIQUE (user_id, course_id)
);

ALTER TABLE public.academy_quizzes        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_quiz_keys      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_quiz_attempts  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_certificates   ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.academy_quizzes, public.academy_quiz_questions, public.academy_quiz_keys,
  public.academy_quiz_attempts, public.academy_certificates FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_quizzes, public.academy_quiz_questions,
  public.academy_quiz_keys TO authenticated;
GRANT SELECT ON public.academy_quiz_attempts, public.academy_certificates TO authenticated;
GRANT UPDATE (revoked_at) ON public.academy_certificates TO authenticated;
GRANT ALL ON public.academy_quizzes, public.academy_quiz_questions, public.academy_quiz_keys,
  public.academy_quiz_attempts, public.academy_certificates TO service_role;

DROP POLICY IF EXISTS academy_quizzes_read_owned ON public.academy_quizzes;
CREATE POLICY academy_quizzes_read_owned ON public.academy_quizzes FOR SELECT TO authenticated
  USING (status = 'published' AND EXISTS (SELECT 1 FROM public.academy_lessons l
                                           WHERE l.id = lesson_id AND public.academy_owns(l.course_id)));
DROP POLICY IF EXISTS academy_quizzes_admin ON public.academy_quizzes;
CREATE POLICY academy_quizzes_admin ON public.academy_quizzes FOR ALL TO authenticated
  USING (public.academy_is_admin()) WITH CHECK (public.academy_is_admin());

DROP POLICY IF EXISTS academy_quiz_questions_read ON public.academy_quiz_questions;
CREATE POLICY academy_quiz_questions_read ON public.academy_quiz_questions FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.academy_quizzes z WHERE z.id = quiz_id));
DROP POLICY IF EXISTS academy_quiz_questions_admin ON public.academy_quiz_questions;
CREATE POLICY academy_quiz_questions_admin ON public.academy_quiz_questions FOR ALL TO authenticated
  USING (public.academy_is_admin()) WITH CHECK (public.academy_is_admin());

DROP POLICY IF EXISTS academy_quiz_keys_admin ON public.academy_quiz_keys;
CREATE POLICY academy_quiz_keys_admin ON public.academy_quiz_keys FOR ALL TO authenticated
  USING (public.academy_is_admin()) WITH CHECK (public.academy_is_admin());

DROP POLICY IF EXISTS academy_quiz_attempts_read ON public.academy_quiz_attempts;
CREATE POLICY academy_quiz_attempts_read ON public.academy_quiz_attempts FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.academy_is_admin());

DROP POLICY IF EXISTS academy_certificates_read ON public.academy_certificates;
CREATE POLICY academy_certificates_read ON public.academy_certificates FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.academy_is_admin());
DROP POLICY IF EXISTS academy_certificates_revoke ON public.academy_certificates;
CREATE POLICY academy_certificates_revoke ON public.academy_certificates FOR UPDATE TO authenticated
  USING (public.academy_is_admin()) WITH CHECK (public.academy_is_admin());

-- p_answers: {"<question id>": <choice number from 0>}. Answers back the score, never the key.
CREATE OR REPLACE FUNCTION public.academy_submit_quiz(p_quiz text, p_answers jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  me uuid := auth.uid();
  z academy_quizzes%ROWTYPE;
  course text;
  total int; keyed int; hit int; score int;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'Sign in first.'; END IF;
  SELECT * INTO z FROM academy_quizzes WHERE id = p_quiz AND status = 'published';
  SELECT course_id INTO course FROM academy_lessons WHERE id = z.lesson_id AND status = 'published';
  IF course IS NULL OR NOT (academy_owns(course) OR academy_is_admin()) THEN
    RAISE EXCEPTION 'This quiz is not available on your account.';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('academy_quiz:' || me::text || ':' || p_quiz));
  IF (SELECT count(*) FROM academy_quiz_attempts
       WHERE user_id = me AND quiz_id = p_quiz AND created_at > now() - interval '24 hours') >= 10 THEN
    RAISE EXCEPTION 'You have reached ten tries in 24 hours. Please come back later.';
  END IF;
  SELECT count(*), count(k.question_id), count(*) FILTER (WHERE p_answers ->> q.id::text = k.correct::text)
    INTO total, keyed, hit
    FROM academy_quiz_questions q LEFT JOIN academy_quiz_keys k ON k.question_id = q.id
   WHERE q.quiz_id = p_quiz;
  IF total = 0 OR keyed < total THEN RAISE EXCEPTION 'This quiz is not ready yet.'; END IF;
  score := (hit * 100) / total;
  INSERT INTO academy_quiz_attempts (user_id, quiz_id, score_pct, passed)
    VALUES (me, p_quiz, score, score >= z.pass_pct);
  RETURN jsonb_build_object('score', score, 'passed', score >= z.pass_pct, 'passPct', z.pass_pct);
END $$;

-- Issues the caller's own certificate, or answers the one already issued.
CREATE OR REPLACE FUNCTION public.academy_claim_certificate(p_course text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  me uuid := auth.uid();
  course_name text; holder text;
  c academy_certificates%ROWTYPE;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'Sign in first.'; END IF;
  SELECT title INTO course_name FROM academy_products WHERE id = p_course AND kind = 'course';
  IF course_name IS NULL OR NOT academy_owns(p_course) THEN
    RAISE EXCEPTION 'This course is not on your account.';
  END IF;
  SELECT * INTO c FROM academy_certificates WHERE user_id = me AND course_id = p_course;
  IF NOT FOUND THEN
    SELECT nullif(trim(full_name), '') INTO holder FROM academy_customers WHERE user_id = me;
    IF holder IS NULL THEN RAISE EXCEPTION 'Add your name on your account page first.'; END IF;
    IF NOT EXISTS (SELECT 1 FROM academy_lessons WHERE course_id = p_course AND status = 'published')
       OR NOT EXISTS (SELECT 1 FROM academy_quizzes z JOIN academy_lessons l ON l.id = z.lesson_id
                       WHERE l.course_id = p_course AND l.status = 'published' AND z.status = 'published') THEN
      RAISE EXCEPTION 'This course does not offer a certificate yet.';
    END IF;
    IF EXISTS (SELECT 1 FROM academy_lessons l WHERE l.course_id = p_course AND l.status = 'published'
                 AND NOT EXISTS (SELECT 1 FROM academy_progress p
                                  WHERE p.user_id = me AND p.lesson_id = l.id AND p.completed_at IS NOT NULL)) THEN
      RAISE EXCEPTION 'Finish every lesson first.';
    END IF;
    IF EXISTS (SELECT 1 FROM academy_quizzes z JOIN academy_lessons l ON l.id = z.lesson_id
                WHERE l.course_id = p_course AND l.status = 'published' AND z.status = 'published'
                  AND NOT EXISTS (SELECT 1 FROM academy_quiz_attempts a
                                  WHERE a.user_id = me AND a.quiz_id = z.id AND a.passed)) THEN
      RAISE EXCEPTION 'Pass every quiz first.';
    END IF;
    INSERT INTO academy_certificates (user_id, course_id, course_title, holder_name, verify_code)
      VALUES (me, p_course, course_name, holder, upper(replace(gen_random_uuid()::text, '-', '')))
      ON CONFLICT (user_id, course_id) DO NOTHING;
    SELECT * INTO c FROM academy_certificates WHERE user_id = me AND course_id = p_course;
  END IF;
  RETURN jsonb_build_object('courseId', c.course_id, 'courseTitle', c.course_title, 'holderName', c.holder_name,
    'verifyCode', c.verify_code, 'issuedAt', c.issued_at, 'revoked', c.revoked_at IS NOT NULL);
END $$;

CREATE OR REPLACE FUNCTION public.academy_verify_certificate(p_code text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object('holderName', holder_name, 'courseTitle', course_title,
           'issuedBy', 'Poe Properties Academy', 'issuedAt', issued_at, 'revoked', revoked_at IS NOT NULL)
    FROM academy_certificates WHERE verify_code = upper(trim(coalesce(p_code, '')))
$$;

-- A student writes their own progress rows, so "complete" is checked here, whatever sent it.
CREATE OR REPLACE FUNCTION public.academy_check_completion() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND (NEW.lesson_id <> OLD.lesson_id OR NEW.user_id <> OLD.user_id) THEN
    RAISE EXCEPTION 'A progress record cannot be moved to another lesson or person.';
  END IF;
  IF NEW.completed_at IS NULL OR auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF TG_OP = 'UPDATE' AND OLD.completed_at IS NOT NULL THEN
    NEW.completed_at := OLD.completed_at;
    RETURN NEW;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM academy_lessons l WHERE l.id = NEW.lesson_id
                    AND (academy_is_admin() OR (l.status = 'published' AND (l.free_preview OR academy_owns(l.course_id))))) THEN
    RAISE EXCEPTION 'This lesson is not available on your account.';
  END IF;
  IF EXISTS (SELECT 1 FROM academy_quizzes z WHERE z.lesson_id = NEW.lesson_id AND z.status = 'published'
                AND NOT EXISTS (SELECT 1 FROM academy_quiz_attempts a
                                 WHERE a.user_id = NEW.user_id AND a.quiz_id = z.id AND a.passed)) THEN
    RAISE EXCEPTION 'Pass this lesson''s quiz first.';
  END IF;
  NEW.completed_at := now();
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS academy_progress_completion ON public.academy_progress;
CREATE TRIGGER academy_progress_completion BEFORE INSERT OR UPDATE ON public.academy_progress
  FOR EACH ROW EXECUTE FUNCTION public.academy_check_completion();

REVOKE ALL ON FUNCTION public.academy_submit_quiz(text, jsonb) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.academy_claim_certificate(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.academy_verify_certificate(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.academy_submit_quiz(text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.academy_claim_certificate(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.academy_verify_certificate(text) TO anon, authenticated;

COMMIT;
