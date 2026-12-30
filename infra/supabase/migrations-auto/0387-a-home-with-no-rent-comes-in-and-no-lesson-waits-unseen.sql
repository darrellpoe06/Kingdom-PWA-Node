-- =============================================================================
-- 0387 -- a home with no rent written down comes in, and no lesson waits unseen (DR-2331)
-- =============================================================================
-- Found by the daily check on the live database, 2026-12-24:
--   1. rentals.monthly_rent must hold a number there. A landlord's file with a home and
--      no rent was refused whole (0377). 0 is what the screens already read as "the rent
--      is not written down".
--   2. The lessons to review were the OLDEST 200 waiting (0237): past that, a new one
--      reached nobody. Now the newest 1000, still listed oldest first.
-- IDEMPOTENT.
-- =============================================================================
ALTER TABLE public.rentals ALTER COLUMN monthly_rent SET DEFAULT 0;

DO $$
DECLARE def text; was text := '''vacant'', nullif(x->>''rent'', '''')::numeric)'; is_now text := '''vacant'', coalesce(nullif(x->>''rent'', '''')::numeric, 0))'; f regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO f FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = 'import_landlord_records';
  IF f IS NULL THEN RETURN; END IF; -- a database that has no landlord import yet
  def := pg_get_functiondef(f);
  IF position(is_now IN def) > 0 THEN RETURN; END IF;
  IF position(was IN def) = 0 THEN RAISE EXCEPTION '0387: import_landlord_records is not the one this mends'; END IF;
  EXECUTE replace(def, was, is_now);
END $$;

DO $$
DECLARE def text; f regprocedure := to_regprocedure('public.member_lesson_queue()');
BEGIN
  IF f IS NULL THEN RETURN; END IF;
  def := pg_get_functiondef(f);
  IF position('LIMIT 1000' IN def) > 0 THEN RETURN; END IF;
  IF position('ORDER BY a.created_at ASC' IN def) = 0 OR position('LIMIT 200;' IN def) = 0 THEN RAISE EXCEPTION '0387: member_lesson_queue is not the one this mends'; END IF;
  def := replace(def, 'SELECT a.id, a.body', 'SELECT q.* FROM (SELECT a.id, a.body');
  def := replace(def, 'ORDER BY a.created_at ASC', 'ORDER BY a.created_at DESC');
  EXECUTE replace(def, 'LIMIT 200;', 'LIMIT 1000) q ORDER BY q.created_at ASC;');
END $$;
NOTIFY pgrst, 'reload schema';
