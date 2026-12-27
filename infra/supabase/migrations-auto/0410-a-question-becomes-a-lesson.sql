-- 0410: a question no lesson answers is left for the teachers (DR-2447).
--
-- Darrell 2026-12-27: where the lessons do not answer a child, let the question start a lesson. The children who ask are
-- mostly not signed in, so anyone may leave one, through one door only. The row holds the words, the age and the lesson
-- they were in. It holds no person, no phone and no time of day, because a class is small and the hour would say who.
-- The same question asked again is counted, not kept twice. A day takes at most 200 new ones.
BEGIN;

CREATE TABLE IF NOT EXISTS public.lesson_questions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  question    text NOT NULL CHECK (char_length(question) BETWEEN 6 AND 200),
  same_as     text NOT NULL,
  band        text NOT NULL CHECK (band IN ('little', 'child', 'youth', 'teen', 'adult', 'senior')),
  lesson_id   text CHECK (lesson_id ~ '^[A-Za-z0-9][A-Za-z0-9_-]{0,199}$'),
  times       int NOT NULL DEFAULT 1,
  first_on    date NOT NULL DEFAULT (now() AT TIME ZONE 'America/Chicago')::date,
  last_on     date NOT NULL DEFAULT (now() AT TIME ZONE 'America/Chicago')::date,
  state       text NOT NULL DEFAULT 'waiting' CHECK (state IN ('waiting', 'lesson', 'answered', 'set-aside')),
  decided_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  UNIQUE (instance_id, band, same_as)
);
CREATE INDEX IF NOT EXISTS lesson_questions_waiting_idx ON public.lesson_questions (instance_id, last_on DESC) WHERE state = 'waiting';

-- The office, or anyone who teaches a class of this church.
CREATE OR REPLACE FUNCTION public.teaches_here(p_instance uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(user_role_in_instance(p_instance), '') IN ('owner', 'admin')
      OR EXISTS (SELECT 1 FROM church_class_teachers t JOIN church_classes c ON c.id = t.class_id
                  WHERE c.instance_id = p_instance AND c.active AND t.user_id = auth.uid())
$$;

CREATE OR REPLACE FUNCTION public.leave_a_question(p_question text, p_band text, p_lesson text DEFAULT NULL) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  q text := btrim(regexp_replace(coalesce(p_question, ''), '\s+', ' ', 'g'));
  k text := btrim(regexp_replace(lower(coalesce(p_question, '')), '[^a-z0-9]+', ' ', 'g'));
  today date := (now() AT TIME ZONE 'America/Chicago')::date;
  home uuid;
BEGIN
  IF char_length(q) NOT BETWEEN 6 AND 200 OR char_length(k) < 5
     OR p_band IS NULL OR p_band NOT IN ('little', 'child', 'youth', 'teen', 'adult', 'senior')
     OR q ~* '@|https?:|www\.|[0-9][0-9 ().-]{5,}[0-9]|\mmy (full |last |first )?name\M|\mi live\M|\mmy (address|phone|number)\M' THEN
    RETURN false;
  END IF;
  SELECT id INTO home FROM instances WHERE slug = 'colg';
  IF home IS NULL THEN RETURN false; END IF;
  UPDATE lesson_questions SET times = least(times + 1, 100000), last_on = today WHERE instance_id = home AND band = p_band AND same_as = k;
  IF FOUND THEN RETURN true; END IF;
  IF (SELECT count(*) FROM lesson_questions WHERE instance_id = home AND first_on = today) >= 200 THEN RETURN false; END IF;
  INSERT INTO lesson_questions (instance_id, question, same_as, band, lesson_id)
  VALUES (home, q, k, p_band, CASE WHEN p_lesson ~ '^[A-Za-z0-9][A-Za-z0-9_-]{0,199}$' THEN p_lesson END)
  ON CONFLICT (instance_id, band, same_as) DO UPDATE SET times = least(lesson_questions.times + 1, 100000), last_on = today;
  RETURN true;
END $$;

REVOKE ALL ON FUNCTION public.teaches_here(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.teaches_here(uuid) TO authenticated;
REVOKE ALL ON FUNCTION public.leave_a_question(text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.leave_a_question(text, text, text) TO anon, authenticated;

ALTER TABLE public.lesson_questions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lesson_questions FROM anon, authenticated;
GRANT SELECT ON public.lesson_questions TO authenticated;
GRANT UPDATE (state, decided_by) ON public.lesson_questions TO authenticated;
GRANT DELETE ON public.lesson_questions TO authenticated;

DROP POLICY IF EXISTS lesson_questions_read ON public.lesson_questions;
CREATE POLICY lesson_questions_read ON public.lesson_questions FOR SELECT TO authenticated USING (public.teaches_here(instance_id));
DROP POLICY IF EXISTS lesson_questions_decide ON public.lesson_questions;
CREATE POLICY lesson_questions_decide ON public.lesson_questions FOR UPDATE TO authenticated
  USING (public.teaches_here(instance_id)) WITH CHECK (public.teaches_here(instance_id) AND (decided_by IS NULL OR decided_by = auth.uid()));
DROP POLICY IF EXISTS lesson_questions_erase ON public.lesson_questions;
CREATE POLICY lesson_questions_erase ON public.lesson_questions FOR DELETE TO authenticated
  USING (coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin'));

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();

COMMIT;
NOTIFY pgrst, 'reload schema';
