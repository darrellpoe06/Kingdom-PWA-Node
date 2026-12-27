-- 0411: a class makes its own lesson (DR-2449).
--
-- Darrell 2026-12-27: teachers and their class make a lesson from their discussion, the Word first. A teacher approves
-- one for their own class. Nothing here is public: the class's teachers and the office read it while it is being made,
-- and a linked child or parent reads it once a teacher says it is ready. A wider lesson goes by the lesson door (DR-0635).
BEGIN;

CREATE TABLE IF NOT EXISTS public.church_class_lessons (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id    uuid NOT NULL REFERENCES public.church_classes(id) ON DELETE CASCADE,
  title       text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 120),
  question    text NOT NULL DEFAULT '' CHECK (char_length(question) <= 300),
  word        text[] NOT NULL DEFAULT '{}' CHECK (cardinality(word) <= 8),
  found       jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(found) = 'array' AND jsonb_array_length(found) <= 12 AND octet_length(found::text) <= 16000),
  talk        jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(talk) = 'array' AND jsonb_array_length(talk) <= 12 AND octet_length(talk::text) <= 12000),
  said        text NOT NULL DEFAULT '' CHECK (char_length(said) <= 2000),
  live_it     text NOT NULL DEFAULT '' CHECK (char_length(live_it) <= 600),
  teach_back  jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(teach_back) = 'array' AND jsonb_array_length(teach_back) <= 8 AND octet_length(teach_back::text) <= 8000),
  question_id uuid REFERENCES public.lesson_questions(id) ON DELETE SET NULL,
  state       text NOT NULL DEFAULT 'working' CHECK (state IN ('working', 'ready', 'put-away')),
  approved_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_at timestamptz,
  made_by     uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL,
  made_at     timestamptz NOT NULL DEFAULT now(),
  changed_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT church_class_lessons_ready CHECK (state <> 'ready'
    OR (btrim(question) <> '' AND cardinality(word) > 0 AND btrim(live_it) <> '' AND jsonb_array_length(teach_back) > 0))
);
CREATE INDEX IF NOT EXISTS church_class_lessons_class_idx ON public.church_class_lessons (class_id, changed_at DESC);
CREATE INDEX IF NOT EXISTS church_class_lessons_question_idx ON public.church_class_lessons (question_id) WHERE question_id IS NOT NULL;

-- The database says who approved it and when, never the phone. The Word is kept as passages by name, so no one can store
-- a verse in words that are not the Bible's. A fact with nobody behind it cannot be made ready.
CREATE OR REPLACE FUNCTION public.class_lesson_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM unnest(NEW.word) w WHERE w IS NULL OR w !~ '^([1-3] )?[A-Z][A-Za-z ]{1,28} [0-9]{1,3}(:[0-9]{1,3}(-[0-9]{1,3})?)?$') THEN
    RAISE EXCEPTION 'the Word is kept by passage' USING ERRCODE = 'check_violation';
  END IF;
  IF NEW.state = 'ready' AND EXISTS (SELECT 1 FROM jsonb_array_elements(NEW.found) f WHERE btrim(coalesce(f->>'says', '')) = '' OR btrim(coalesce(f->>'who', '')) = '') THEN
    RAISE EXCEPTION 'each thing found says who says so' USING ERRCODE = 'check_violation';
  END IF;
  IF NEW.question_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM lesson_questions q JOIN church_classes c ON c.instance_id = q.instance_id WHERE q.id = NEW.question_id AND c.id = NEW.class_id) THEN
    RAISE EXCEPTION 'that question is not this church''s' USING ERRCODE = 'check_violation';
  END IF;
  IF NOT public.a_person_is_here() THEN RETURN NEW; END IF;
  NEW.changed_at := now();
  IF TG_OP = 'UPDATE' THEN
    NEW.class_id := OLD.class_id;
    NEW.made_by := OLD.made_by;
    NEW.made_at := OLD.made_at;
  ELSE
    NEW.made_by := auth.uid();
    NEW.made_at := now();
  END IF;
  NEW.approved_by := CASE WHEN NEW.state = 'ready' THEN auth.uid() END;
  NEW.approved_at := CASE WHEN NEW.state = 'ready' THEN now() END;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.class_lesson_guard() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS class_lesson_guard_t ON public.church_class_lessons;
CREATE TRIGGER class_lesson_guard_t BEFORE INSERT OR UPDATE ON public.church_class_lessons
  FOR EACH ROW EXECUTE FUNCTION public.class_lesson_guard();

ALTER TABLE public.church_class_lessons ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_class_lessons FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.church_class_lessons TO authenticated;

DROP POLICY IF EXISTS church_class_lessons_read ON public.church_class_lessons;
CREATE POLICY church_class_lessons_read ON public.church_class_lessons FOR SELECT TO authenticated
  USING (public.class_teaches(class_id) OR (state = 'ready' AND public.class_has_mine(class_id)));
DROP POLICY IF EXISTS church_class_lessons_add ON public.church_class_lessons;
CREATE POLICY church_class_lessons_add ON public.church_class_lessons FOR INSERT TO authenticated WITH CHECK (public.class_teaches(class_id));
DROP POLICY IF EXISTS church_class_lessons_change ON public.church_class_lessons;
CREATE POLICY church_class_lessons_change ON public.church_class_lessons FOR UPDATE TO authenticated
  USING (public.class_teaches(class_id)) WITH CHECK (public.class_teaches(class_id));
DROP POLICY IF EXISTS church_class_lessons_erase ON public.church_class_lessons;
CREATE POLICY church_class_lessons_erase ON public.church_class_lessons FOR DELETE TO authenticated USING (public.class_office(class_id));

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();

COMMIT;
NOTIFY pgrst, 'reload schema';
