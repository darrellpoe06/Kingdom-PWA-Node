-- 0487: the Bible study sheet is filled in on the phone, and kept (DR-2631). Darrell 2026-12-31: "People should be able to use their phone and
-- click in these forms and type in them and use them and save them... open up to whatever the latest is, instead of having pieces of paper
-- everywhere... and then actually keep the documentation."
--   study_sheets: each week's points, in words. They are the church's own public page, so anybody may read them.
--   study_notes: what one person wrote on one sheet. Theirs alone: no leader, owner or office reads them.
BEGIN;
SET LOCAL check_function_bodies = off;
CREATE TABLE IF NOT EXISTS public.study_sheets (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  church      text NOT NULL DEFAULT 'colg' CHECK (church ~ '^[a-z0-9-]{1,60}$'),
  day         date NOT NULL,
  title       text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 200),
  preached_on date,
  passage     text NOT NULL DEFAULT '' CHECK (length(passage) <= 200),
  speaker     text NOT NULL DEFAULT '' CHECK (length(speaker) <= 120),
  points      text[] NOT NULL CHECK (cardinality(points) BETWEEN 1 AND 30),
  picture     text CHECK (picture IS NULL OR (length(picture) <= 300 AND picture ~* '^/uploads/[A-Za-z0-9._/-]+\.(jpe?g|png|gif|webp)$' AND picture !~ '\.\.')),
  made_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (church, day)
);
CREATE TABLE IF NOT EXISTS public.study_notes (
  sheet_id   uuid NOT NULL REFERENCES public.study_sheets(id) ON DELETE RESTRICT,
  user_id    uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  notes      jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(notes) = 'object' AND length(notes::text) <= 60000),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (sheet_id, user_id)
);
CREATE INDEX IF NOT EXISTS study_notes_mine_idx ON public.study_notes (user_id, updated_at DESC);
ALTER TABLE public.study_sheets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_notes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.study_sheets, public.study_notes FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.study_sheets TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_notes TO authenticated;
DROP POLICY IF EXISTS study_sheets_read ON public.study_sheets;
CREATE POLICY study_sheets_read ON public.study_sheets FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS study_notes_mine ON public.study_notes;
CREATE POLICY study_notes_mine ON public.study_notes FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

/* The lane puts a week's sheet up (read_days.py). A week already up is only put right in its words: the number of points never shrinks under somebody's notes. */
CREATE OR REPLACE FUNCTION public.study_sheet_put(p_church text, p_sheet jsonb) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE pts text[]; d date; old_ study_sheets;
BEGIN
  SELECT array_agg(left(btrim(x), 300) ORDER BY n) INTO pts FROM jsonb_array_elements_text(p_sheet -> 'points') WITH ORDINALITY t(x, n) WHERE btrim(x) <> '';
  d := (p_sheet ->> 'day')::date;
  IF pts IS NULL OR d IS NULL THEN RETURN 'nothing to put up'; END IF;
  SELECT * INTO old_ FROM study_sheets WHERE church = p_church AND day = d FOR UPDATE;
  IF old_.id IS NOT NULL AND cardinality(pts) < cardinality(old_.points) THEN RETURN 'kept as it was'; END IF;
  INSERT INTO study_sheets (church, day, title, preached_on, passage, speaker, points, picture)
    VALUES (p_church, d, coalesce(nullif(btrim(p_sheet ->> 'title'), ''), 'Bible study'), nullif(p_sheet ->> 'preached_on', '')::date, coalesce(p_sheet ->> 'passage', ''), coalesce(p_sheet ->> 'speaker', ''), pts, nullif(p_sheet ->> 'picture', ''))
    ON CONFLICT (church, day) DO UPDATE SET points = EXCLUDED.points, passage = EXCLUDED.passage, preached_on = EXCLUDED.preached_on, speaker = EXCLUDED.speaker, picture = coalesce(EXCLUDED.picture, study_sheets.picture);
  RETURN CASE WHEN old_.id IS NULL THEN 'put up' ELSE 'the same week' END;
END $$;
REVOKE ALL ON FUNCTION public.study_sheet_put(text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.study_sheet_put(text, jsonb) TO service_role;
SELECT public.study_sheet_put('colg', '{"day":"2026-12-30","title":"Reflections and Praise (RAP) Bible Study","preached_on":"2026-12-27","passage":"Nehemiah 6:1-3","speaker":"Senior Bishop Lloyd E. Gwin","points":["Nehemiah chose prayer over peril","Plan while you pray","Acknowledge what''s broken!","Don''t let the opposition interrupt your mission!"],"picture":"/uploads/6/0/6/7/6067835/12-30-2026-rap-bible-study-quiz_orig.jpg"}');
COMMIT;
NOTIFY pgrst, 'reload schema';
