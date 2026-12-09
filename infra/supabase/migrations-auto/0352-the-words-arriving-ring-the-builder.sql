-- =============================================================================
-- 0352 -- the words arriving ring the builder (DR-1829)
-- =============================================================================
-- Darrell 2026-12-08: "Only run when the transcription is done." A row is
-- built when its words are in: lesson_builder.eligibility() refuses a voice row
-- without its transcript and any row with no words. The builder must be RUNG
-- at the moment the words land, not on a clock and not by a hand.
--
-- MEASURED in 0243's ring: it fires only on INSERT or on a change of TAGS. A
-- transcript that arrives as its own row rings on its insert, but words written
-- into an existing row's BODY (a research row that waited for its words) ring
-- nothing. The builder LISTENs and sweeps only on its own start, so such a row
-- waited for the next restart.
--
-- The ring now also fires when a waiting lesson row's body goes from empty to
-- words. It still never fires for a captured row or one a build holds, and an
-- edit of words already there does not ring (the moment is the arrival).
-- Idempotent: CREATE OR REPLACE plus DROP TRIGGER IF EXISTS.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.agent_inbox_lesson_notify()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.tags @> '["lesson"]'::jsonb
     AND NOT (NEW.tags ?| array['lesson-captured', 'lesson-building'])
     AND (TG_OP = 'INSERT'
          OR OLD.tags IS DISTINCT FROM NEW.tags
          OR (coalesce(btrim(OLD.body), '') = '' AND coalesce(btrim(NEW.body), '') <> '')) THEN
    PERFORM pg_notify('lesson_inbox', NEW.id::text);
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS agent_inbox_lesson_notify ON agent_inbox;
CREATE TRIGGER agent_inbox_lesson_notify
  AFTER INSERT OR UPDATE OF tags, body ON agent_inbox
  FOR EACH ROW EXECUTE FUNCTION public.agent_inbox_lesson_notify();
