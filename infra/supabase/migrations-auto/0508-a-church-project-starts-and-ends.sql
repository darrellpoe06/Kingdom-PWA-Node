-- 0508: a church project has the day it starts as well as the day it ends (DR-2671; the board is 0385, the day finished is 0448).
--   due_on is the day it is to end. Nothing already written is changed, and no start is guessed.
ALTER TABLE public.church_projects ADD COLUMN IF NOT EXISTS start_on date;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'church_projects_starts_before_it_ends') THEN
    ALTER TABLE public.church_projects ADD CONSTRAINT church_projects_starts_before_it_ends CHECK (start_on <= due_on);
  END IF;
END $$;

-- The board says it. Everything else in church_board() stays as it was.
DO $$
DECLARE src text := pg_get_functiondef('public.church_board(uuid)'::regprocedure);
BEGIN
  IF position('p.start_on' IN src) > 0 THEN RETURN; END IF;
  IF position('''dueOn'', p.due_on,' IN src) = 0 THEN RAISE EXCEPTION '0508: church_board is not the one this knows'; END IF;
  EXECUTE replace(src, '''dueOn'', p.due_on,', '''startOn'', p.start_on, ''dueOn'', p.due_on,');
END $$;

-- On the calendar it runs from its start to its end, as a family or a business project does. With one day, it stands on that day, as before.
DO $do$
DECLARE src text := pg_get_functiondef('public.calendar_church(uuid, date, date)'::regprocedure);
  says text := $q$'day', coalesce(c.done_on, c.due_on), 'done'$q$; when_ text := $q$coalesce(c.done_on, c.due_on) BETWEEN p_from AND p_to$q$;
BEGIN
  IF position('c.start_on' IN src) > 0 THEN RETURN; END IF;
  IF position(says IN src) = 0 OR position(when_ IN src) = 0 THEN RAISE EXCEPTION '0508: the calendar''s church projects are not where 0483 put them'; END IF;
  EXECUTE replace(replace(src, says, $q$'day', least(c.start_on, coalesce(c.done_on, c.due_on)), 'last', coalesce(c.done_on, c.due_on), 'done'$q$),
                  when_, $q$least(c.start_on, coalesce(c.done_on, c.due_on)) <= p_to AND coalesce(c.done_on, c.due_on, c.start_on) >= p_from$q$);
END $do$;
NOTIFY pgrst, 'reload schema';
