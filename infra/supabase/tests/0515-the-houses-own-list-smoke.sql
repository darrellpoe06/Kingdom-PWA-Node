-- 0515 SMOKE -- nobody but the house reads or writes the list of changes (DR-2702). Rolls back.
-- PASS prints 'HOUSE LIST SMOKE: PASS'.
BEGIN;
DO $$
DECLARE t text; r text; p text;
BEGIN
  FOREACH t IN ARRAY ARRAY['_sovereign_replay', '_schema_migrations'] LOOP
    CONTINUE WHEN to_regclass('public.' || t) IS NULL;
    FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
      FOREACH p IN ARRAY ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE'] LOOP
        IF has_table_privilege(r, 'public.' || t, p) THEN RAISE EXCEPTION 'HOUSE LIST SMOKE FAIL: % may % %', r, p, t; END IF;
      END LOOP;
    END LOOP;
    IF NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = ('public.' || t)::regclass) THEN RAISE EXCEPTION 'HOUSE LIST SMOKE FAIL: % has no wall', t; END IF;
  END LOOP;
END $$;
\echo HOUSE LIST SMOKE: PASS
ROLLBACK;
