-- 0496: how long a lesson was really read (DR-2654).
-- Darrell, 2027-01-01: "keep a track of the time it takes for them to actually get through the lesson... if they actually
-- thoroughly got through it, or if they were just skimming it, going to the answers."
-- One row a person, a lesson, a day: seconds the lesson was open and being used, seconds it was read aloud, how far they got, and
-- how long the words are. Nothing of what was typed or touched. The same walls as learner_lesson_records: a person sees their
-- own, the lesson governor sees everybody's, and nobody writes a row by hand.
BEGIN;
CREATE TABLE IF NOT EXISTS public.lesson_reading_days (
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id  text NOT NULL CHECK (length(lesson_id) BETWEEN 1 AND 120),
  day        date NOT NULL,
  course_key text CHECK (length(course_key) <= 120),
  age_band   text CHECK (length(age_band) <= 24),
  seconds    int  NOT NULL DEFAULT 0 CHECK (seconds BETWEEN 0 AND 86400),
  listened   int  NOT NULL DEFAULT 0 CHECK (listened BETWEEN 0 AND 86400),
  words      int  CHECK (words BETWEEN 0 AND 100000),
  reached    int  NOT NULL DEFAULT 0 CHECK (reached BETWEEN 0 AND 100),
  first_at   timestamptz NOT NULL DEFAULT now(),
  last_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id, day));
ALTER TABLE public.lesson_reading_days ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS lesson_reading_days_read ON public.lesson_reading_days;
CREATE POLICY lesson_reading_days_read ON public.lesson_reading_days FOR SELECT USING (user_id = auth.uid() OR public.is_lesson_governor());
REVOKE ALL ON public.lesson_reading_days FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.lesson_reading_days TO authenticated;

-- Time is added as it passes, never more than really passed since this lesson was last counted (and two minutes at once at most),
-- so no device can claim an hour it did not spend.
CREATE OR REPLACE FUNCTION public.lesson_reading_add(p_lesson text, p_course text, p_band text, p_seconds int, p_listened int, p_words int, p_reached int)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  d    date := (now() AT TIME ZONE 'America/Chicago')::date;
  held timestamptz;
  secs int;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'sign in first' USING ERRCODE = '42501'; END IF;
  SELECT max(last_at) INTO held FROM lesson_reading_days WHERE user_id = auth.uid() AND lesson_id = p_lesson AND day = d;
  secs := least(greatest(coalesce(p_seconds, 0), 0), 120, coalesce(ceil(extract(epoch FROM now() - held))::int + 2, 120));
  INSERT INTO lesson_reading_days AS r (user_id, lesson_id, day, course_key, age_band, seconds, listened, words, reached, first_at)
  VALUES (auth.uid(), p_lesson, d, left(p_course, 120), left(p_band, 24), secs, least(secs, greatest(coalesce(p_listened, 0), 0)),
          nullif(least(greatest(coalesce(p_words, 0), 0), 100000), 0), least(greatest(coalesce(p_reached, 0), 0), 100), now() - make_interval(secs => secs))
  ON CONFLICT (user_id, lesson_id, day) DO UPDATE SET
    course_key = coalesce(excluded.course_key, r.course_key), age_band = coalesce(excluded.age_band, r.age_band),
    seconds = least(86400, r.seconds + excluded.seconds), listened = least(86400, r.listened + excluded.listened),
    words = coalesce(excluded.words, r.words), reached = greatest(r.reached, excluded.reached), last_at = now();
END $$;
REVOKE ALL ON FUNCTION public.lesson_reading_add(text, text, text, int, int, int, int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lesson_reading_add(text, text, text, int, int, int, int) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
