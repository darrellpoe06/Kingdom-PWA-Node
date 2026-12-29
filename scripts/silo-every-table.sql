-- 0412 silo smoke: every table, every kind of Love Corner person. One transaction; ROLLS BACK.
-- A row is put in each table that belongs to a space: one for a family, one for a landlord, one for another church, one
-- for this church. Then each person of this church reads every table. Nobody may read a row of another space. A teacher
-- and a coordinator may read, past what any member reads here, only their own ministry's tables.
BEGIN;
SET LOCAL statement_timeout = '240s';
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0499')::uuid, 'authenticated', 'authenticated', k || '0499@test.local', '', now(), now(), now()
  FROM unnest(ARRAY['a','b','c','d','f']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES
  ('00000000-0000-4000-b000-000000010499', 'silo-church', 'Silo Church', 'church'),
  ('00000000-0000-4000-b000-000000020499', 'silo-other', 'Other Church', 'church'),
  ('00000000-0000-4000-b000-000000030499', 'silo-family', 'Silo Family', 'family'),
  ('00000000-0000-4000-b000-000000040499', 'silo-landlord', 'Silo Landlord', (SELECT instance_type FROM instances WHERE instance_type NOT IN ('church','family') LIMIT 1));
INSERT INTO instance_members (instance_id, user_id, role, display_name)
SELECT '00000000-0000-4000-b000-000000010499', ('00000000-0000-4000-a000-0000000' || k || '0499')::uuid, r, 'P ' || k FROM (VALUES ('a','admin'), ('b','member'), ('c','member'), ('d','member')) v(k, r);
INSERT INTO instance_members (instance_id, user_id, role, display_name)
SELECT i::uuid, '00000000-0000-4000-a000-0000000f0499', 'owner', 'Far' FROM unnest(ARRAY['00000000-0000-4000-b000-000000020499','00000000-0000-4000-b000-000000030499','00000000-0000-4000-b000-000000040499']) i;
-- B coordinates the bus. C teaches. D is a member with nothing more. A is an admin of this church only. F is everyone else.
INSERT INTO bus_drivers (instance_id, user_id, display_name, driver_role) VALUES ('00000000-0000-4000-b000-000000010499', '00000000-0000-4000-a000-0000000b0499', 'B', 'coordinator');
INSERT INTO church_classes (id, instance_id, name) VALUES ('00000000-0000-4000-c000-000000010499', '00000000-0000-4000-b000-000000010499', 'Silo class');
INSERT INTO church_class_teachers (class_id, user_id, display_name) VALUES ('00000000-0000-4000-c000-000000010499', '00000000-0000-4000-a000-0000000c0499', 'C');

CREATE TEMP TABLE silo_seed (tbl text, inst uuid, done boolean, why text);
CREATE TEMP TABLE silo_read (who text, tbl text, inst uuid, n bigint);
GRANT ALL ON silo_read TO authenticated;

-- One row in each table for each space, with checks and links held off, filled from what each column is.
DO $$
DECLARE t record; i uuid; cols text; vals text; tries int;
BEGIN
  PERFORM set_config('session_replication_role', 'replica', true);
  FOR t IN SELECT c.oid, c.relname FROM pg_class c JOIN pg_attribute a ON a.attrelid = c.oid AND a.attname = 'instance_id' AND NOT a.attisdropped AND a.atttypid = 'uuid'::regtype
            WHERE c.relnamespace = 'public'::regnamespace AND c.relkind = 'r' ORDER BY 2 LOOP
    FOR i IN SELECT id FROM instances WHERE slug LIKE 'silo-%' LOOP
      BEGIN
        SELECT string_agg(quote_ident(a.attname), ', '), string_agg(CASE
            WHEN a.attname = 'instance_id' THEN quote_literal(i) || '::uuid'
            WHEN a.atttypid = 'uuid'::regtype THEN 'gen_random_uuid()'
            ELSE coalesce(
              (SELECT quote_literal((regexp_match(pg_get_constraintdef(k.oid), '''([^'']+)''::'))[1]) FROM pg_constraint k
                WHERE k.conrelid = t.oid AND k.contype = 'c' AND k.conkey = ARRAY[a.attnum] AND pg_get_constraintdef(k.oid) ~ 'ANY \(' LIMIT 1),
              CASE WHEN ty.typcategory = 'A' THEN '''{}''' WHEN ty.typname IN ('json','jsonb') THEN '''{}''' WHEN ty.typcategory = 'N' THEN '1'
                   WHEN ty.typcategory = 'B' THEN 'false' WHEN ty.typcategory = 'D' THEN 'now()' WHEN ty.typname = 'bytea' THEN '''\x00''' ELSE quote_literal('silo ' || left(md5(random()::text), 12)) END) END
              , ', ')
          INTO cols, vals
          FROM pg_attribute a JOIN pg_type ty ON ty.oid = a.atttypid LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
         WHERE a.attrelid = t.oid AND a.attnum > 0 AND NOT a.attisdropped AND a.attgenerated = '' AND a.attidentity = '' AND (a.attname = 'instance_id' OR (a.attnotnull AND d.adbin IS NULL));
        EXECUTE format('INSERT INTO public.%I (%s) VALUES (%s)', t.relname, cols, vals);
        INSERT INTO silo_seed VALUES (t.relname, i, true, NULL);
      EXCEPTION WHEN OTHERS THEN INSERT INTO silo_seed VALUES (t.relname, i, false, left(SQLERRM, 120));
      END;
    END LOOP;
  END LOOP;
  PERFORM set_config('session_replication_role', 'origin', true);
END $$;

DO $$
DECLARE w record; t text; r record;
BEGIN
  FOR w IN SELECT * FROM (VALUES ('admin','a'), ('coordinator','b'), ('teacher','c'), ('member','d')) v(who, k) LOOP
    PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || w.k || '0499', 'role', 'authenticated')::text, true);
    PERFORM set_config('request.jwt.claim.sub', '00000000-0000-4000-a000-0000000' || w.k || '0499', true);
    FOR t IN SELECT DISTINCT tbl FROM silo_seed WHERE done LOOP
      BEGIN
        PERFORM set_config('role', 'authenticated', true);
        FOR r IN EXECUTE format('SELECT instance_id, count(*) AS n FROM public.%I WHERE instance_id::text LIKE ''00000000-0000-4000-b000-0000000%%0499'' GROUP BY 1', t) LOOP
          INSERT INTO silo_read VALUES (w.who, t, r.instance_id, r.n);
        END LOOP;
      EXCEPTION WHEN insufficient_privilege THEN NULL;
      END;
      PERFORM set_config('role', 'none', true);
    END LOOP;
  END LOOP;
END $$;

DO $$
DECLARE bad text; tried int;
BEGIN
  SELECT count(DISTINCT tbl) INTO tried FROM silo_seed WHERE done;
  IF tried < 255 THEN RAISE EXCEPTION '0412 silo: only % tables could be tried', tried; END IF;
  -- Every one of the office's records that is here has its wall (ten of the 26 names were never live, DR-2509), and none of the rest is lost.
  SELECT string_agg(t, ', ') INTO bad FROM unnest(ARRAY['accounts', 'transactions', 'transaction_noise', 'debts', 'inflows', 'recurring_obligations', 'subscriptions', 'budget_goals',
    'obligation_documents', 'obligation_lines', 'obligation_settlements', 'tax_calendar', 'contractors_1099', 'donor_giving', 'giving_reconciliations', 'parishioners', 'household_records', 'audit_log',
    'legal_matters', 'matter_counsel', 'matter_documents', 'matter_financial_links', 'matter_journal', 'matter_key_dates', 'matter_parties', 'conflict_checks']) t
   WHERE to_regclass('public.' || t) IS NOT NULL AND NOT EXISTS (SELECT 1 FROM pg_policies p WHERE p.tablename = t AND p.policyname = 'church_office_only_select');
  IF bad IS NOT NULL THEN RAISE EXCEPTION '0413 silo: a wall around the office''s records is gone: %', bad; END IF;
  IF (SELECT count(*) FROM pg_policies WHERE policyname = 'church_office_only_select') < 16 THEN RAISE EXCEPTION '0413 silo: an office record is gone'; END IF;
  -- Shown to everybody on purpose: whether a church is live, its ministries, the Institute's settings, a video's views.
  SELECT string_agg(DISTINCT r.tbl || ' by ' || r.who, ', ') INTO bad FROM silo_read r JOIN instances i ON i.id = r.inst
   WHERE i.slug <> 'silo-church' AND r.tbl NOT IN ('church_live_state', 'church_ministries', 'institute_settings', 'sermon_video_stats');
  IF bad IS NOT NULL THEN RAISE EXCEPTION '0412 silo: a row of another space is read: %', bad; END IF;
  SELECT string_agg(r.who || ' reads ' || r.tbl, ', ') INTO bad FROM silo_read r JOIN instances i ON i.id = r.inst AND i.slug = 'silo-church'
   WHERE NOT EXISTS (SELECT 1 FROM silo_read m WHERE m.who = 'member' AND m.tbl = r.tbl AND m.inst = r.inst)
     AND ((r.who = 'coordinator' AND r.tbl !~ '^bus_' AND r.tbl <> 'push_sends') OR (r.who = 'teacher' AND r.tbl !~ '^church_class' AND r.tbl <> 'lesson_questions'));
  IF bad IS NOT NULL THEN RAISE EXCEPTION '0412 silo: past their own ministry: %', bad; END IF;
  SELECT string_agg(DISTINCT r.who || ' reads ' || r.tbl, ', ') INTO bad FROM silo_read r JOIN instances i ON i.id = r.inst AND i.slug = 'silo-church'
   WHERE r.who <> 'admin' AND EXISTS (SELECT 1 FROM pg_policies p WHERE p.tablename = r.tbl AND p.policyname = 'church_office_only_select');
  IF bad IS NOT NULL THEN RAISE EXCEPTION '0413 silo: the office''s records: %', bad; END IF;
  IF (SELECT count(DISTINCT r.tbl) FROM silo_read r JOIN instances i ON i.id = r.inst AND i.slug = 'silo-church'
       JOIN pg_policies p ON p.tablename = r.tbl AND p.policyname = 'church_office_only_select' WHERE r.who = 'admin') < 15 THEN
    RAISE EXCEPTION '0413 silo: the office lost its own books';
  END IF;
  -- A family still shares its books among its members.
  PERFORM set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000f0499","role":"authenticated"}', true);
  PERFORM set_config('request.jwt.claim.sub', '00000000-0000-4000-a000-0000000f0499', true);
  UPDATE instance_members SET role = 'member' WHERE user_id = '00000000-0000-4000-a000-0000000f0499';
  PERFORM set_config('role', 'authenticated', true);
  IF NOT EXISTS (SELECT 1 FROM transactions WHERE instance_id = '00000000-0000-4000-b000-000000030499') THEN RAISE EXCEPTION '0413 silo: a family member lost the family books'; END IF;
  PERFORM set_config('role', 'none', true);
END $$;
ROLLBACK;
SELECT '0412 THE LOVE CORNER IS SILOED SMOKE: PASS' AS result;
