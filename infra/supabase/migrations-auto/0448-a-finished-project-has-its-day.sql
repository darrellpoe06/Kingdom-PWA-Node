-- 0448: a finished church project shows the day it was finished (DR-2520; the board is 0385, DR-2327).
--   Marked done: today, in Champaign. The office may set another day. A project moved back and finished again gets the new day.
ALTER TABLE public.church_projects ADD COLUMN IF NOT EXISTS done_on date;

CREATE OR REPLACE FUNCTION public.church_project_finished() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.stage = 'done' AND OLD.stage <> 'done' AND NEW.done_on IS NOT DISTINCT FROM OLD.done_on THEN
    NEW.done_on := (now() AT TIME ZONE 'America/Chicago')::date;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.church_project_finished() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS church_project_finished_t ON public.church_projects;
CREATE TRIGGER church_project_finished_t BEFORE UPDATE ON public.church_projects FOR EACH ROW EXECUTE FUNCTION public.church_project_finished();

-- The board says it. Everything else in church_board() stays as 0385 and 0416 left it.
DO $$
DECLARE src text := pg_get_functiondef('public.church_board(uuid)'::regprocedure);
BEGIN
  IF position('p.done_on' IN src) > 0 THEN RETURN; END IF;
  IF position('''dueOn'', p.due_on,' IN src) = 0 THEN RAISE EXCEPTION '0448: church_board is not the one this knows'; END IF;
  EXECUTE replace(src, '''dueOn'', p.due_on,', '''dueOn'', p.due_on, ''doneOn'', p.done_on,');
END $$;

-- The sanctuary wall was lit and played a full sermon on July 3, 2026 (docs/99-session-notes/2026-07-03-led-wall-commissioning.md).
UPDATE public.church_projects SET done_on = '2026-07-03' WHERE key = 'seed-cproj-videowall' AND stage = 'done' AND done_on IS NULL;
-- One due and last changed on the same day it stands done was finished that day.
UPDATE public.church_projects SET done_on = due_on WHERE stage = 'done' AND done_on IS NULL AND due_on = (updated_at AT TIME ZONE 'America/Chicago')::date;
NOTIFY pgrst, 'reload schema';
