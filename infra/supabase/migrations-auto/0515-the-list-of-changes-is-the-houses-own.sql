-- =============================================================================
-- 0515 -- The list of database changes is the house's own (DR-2702)
-- =============================================================================
-- The app reads it through its own function (0235). Nobody reads or writes the
-- list itself but the house. IDEMPOTENT. A proving copy without the list passes.
-- =============================================================================
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['_sovereign_replay', '_schema_migrations'] LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC, anon, authenticated', t);
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    END IF;
  END LOOP;
END $$;
NOTIFY pgrst, 'reload schema';
