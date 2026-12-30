-- =============================================================================
-- 0393 SMOKE -- one account holds an email and a phone (DR-2377)
-- =============================================================================
-- One transaction; ROLLS BACK. PASS prints 'ONE ACCOUNT SMOKE: PASS'. Every account
-- is made up. A row for each of the two accounts is put in every table that will take
-- one, then the accounts are joined, checked, taken apart and compared byte for byte.
-- =============================================================================
BEGIN;
\set ON_ERROR_STOP 1
-- A join switches triggers off for its own transaction, which only the database's owner may do.
-- The old hosted copy has no such login; the house server and CI do, and run all of this.
SELECT NOT (SELECT rolsuper FROM pg_roles WHERE rolname = current_user) AS cannot \gset
\if :cannot
\echo ONE ACCOUNT SMOKE: SKIPPED here (this login may not switch triggers off); it runs whole in CI and on the house
ROLLBACK;
\q
\endif
CREATE TEMP TABLE who (name text PRIMARY KEY, id uuid);
INSERT INTO who VALUES ('phone', '00000000-0000-4000-a000-0000000a0393'), ('email', '00000000-0000-4000-a000-0000000b0393'),
  ('other', '00000000-0000-4000-a000-0000000c0393'), ('solo', '00000000-0000-4000-a000-0000000d0393'), ('mail2', '00000000-0000-4000-a000-0000000e0393');
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', w.id, 'authenticated', 'authenticated', v.e, extensions.crypt(v.p, extensions.gen_salt('bf', 4)), '{}', now(), now()
  FROM who w JOIN (VALUES ('phone', '15550100393@phone.poetech.us', '111222'), ('email', 'e0393@test.local', 'a-real-password'),
    ('other', 'o0393@test.local', 'other-password'), ('solo', '15550200393@phone.poetech.us', '333444'), ('mail2', 'm0393@test.local', 'mail2-password')) v(n, e, p) ON v.n = w.name;
INSERT INTO auth.identities (id, user_id, provider, provider_id, identity_data, updated_at)
SELECT gen_random_uuid(), u.id, 'email', u.id::text, jsonb_build_object('sub', u.id, 'email', u.email), now() FROM auth.users u JOIN who w ON w.id = u.id;

INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010393', 'one-0393', 'One Account Smoke', 'family');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT '00000000-0000-4000-b000-000000010393', id, 'owner', 'Smoke' FROM who WHERE name = 'email';

-- One row per account in every table with a column that names an account.
CREATE FUNCTION pg_temp.fill(p_user uuid) RETURNS int LANGUAGE plpgsql AS $$
DECLARE t record; n int := 0; vals text; cols text;
BEGIN
  PERFORM set_config('session_replication_role', 'replica', true);
  FOR t IN SELECT DISTINCT k.conrelid AS rel FROM pg_constraint k JOIN pg_class c ON c.oid = k.conrelid
            WHERE k.contype = 'f' AND k.confrelid = 'auth.users'::regclass AND c.relnamespace = 'public'::regnamespace
              AND c.relname NOT IN ('person_links', 'account_phones', 'vault_header', 'vault_items', 'instance_members') LOOP
    SELECT string_agg(quote_ident(a.attname), ', '), string_agg(
        CASE WHEN fk.col IS NOT NULL THEN quote_literal(p_user)
             WHEN chk.v IS NOT NULL THEN chk.v
             WHEN a.atttypid = 'uuid'::regtype THEN 'gen_random_uuid()'
             WHEN a.atttypid IN ('text'::regtype, 'varchar'::regtype) THEN quote_literal(left(md5(random()::text), 12))
             WHEN a.atttypid IN ('int4'::regtype, 'int8'::regtype, 'int2'::regtype, 'numeric'::regtype, 'float8'::regtype, 'float4'::regtype) THEN '1'
             WHEN a.atttypid = 'bool'::regtype THEN 'true'
             WHEN a.atttypid = 'jsonb'::regtype THEN '''{}'''
             WHEN a.atttypid IN ('date'::regtype, 'timestamptz'::regtype, 'timestamp'::regtype) THEN 'now()'
             WHEN a.atttypid = 'time'::regtype THEN '''10:00'''
             WHEN format_type(a.atttypid, NULL) LIKE '%[]' THEN '''{}''' ELSE 'NULL' END, ', ')
      INTO cols, vals
      FROM pg_attribute a
      LEFT JOIN LATERAL (SELECT 1 AS col FROM pg_constraint k WHERE k.conrelid = t.rel AND k.contype = 'f' AND k.confrelid = 'auth.users'::regclass AND k.conkey = ARRAY[a.attnum]) fk ON true
      LEFT JOIN LATERAL (SELECT quote_literal(substring(pg_get_constraintdef(k.oid) FROM '''([^'']*)''::text')) AS v FROM pg_constraint k
                          WHERE k.conrelid = t.rel AND k.contype = 'c' AND k.conkey = ARRAY[a.attnum] AND pg_get_constraintdef(k.oid) LIKE '%ANY (ARRAY[%' LIMIT 1) chk ON true
     WHERE a.attrelid = t.rel AND a.attnum > 0 AND NOT a.attisdropped AND a.attgenerated = '' AND a.attidentity = ''
       AND (fk.col IS NOT NULL OR (a.attnotnull AND NOT a.atthasdef));
    BEGIN
      EXECUTE format('INSERT INTO %s (%s) VALUES (%s)', t.rel::regclass, cols, vals);
      n := n + 1;
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END LOOP;
  PERFORM set_config('session_replication_role', 'origin', true);
  RETURN n;
END $$;
-- Every table's rows, and who they belong to, as one print each.
CREATE FUNCTION pg_temp.prints() RETURNS TABLE (tbl text, n bigint, print text) LANGUAGE plpgsql AS $$
DECLARE r record;
BEGIN
  FOR r IN SELECT c.oid::regclass::text AS name FROM pg_class c WHERE c.relnamespace = 'public'::regnamespace AND c.relkind = 'r'
             AND c.relname NOT LIKE 'account\_%' AND c.relname <> 'phone_sign_in_misses' LOOP
    RETURN QUERY EXECUTE format('SELECT %L, count(*), md5(coalesce(string_agg(h, '''' ORDER BY h), '''')) FROM (SELECT md5(t::text) h FROM %s t) x', r.name, r.name);
  END LOOP;
END $$;
CREATE FUNCTION pg_temp.left_behind(p_user uuid) RETURNS text LANGUAGE plpgsql AS $$
DECLARE r record; k int; out text := '';
BEGIN
  FOR r IN SELECT c.oid::regclass AS rel, c.relname, a.attname FROM pg_class c JOIN pg_attribute a ON a.attrelid = c.oid
            WHERE c.relnamespace = 'public'::regnamespace AND c.relkind = 'r' AND a.atttypid = 'uuid'::regtype AND a.attnum > 0 AND NOT a.attisdropped
              AND c.relname NOT IN ('person_links', 'account_joins', 'account_join_moves', 'instance_members', 'dm_device_keys', 'dm_public_keys') LOOP
    EXECUTE format('SELECT count(*) FROM %s x WHERE %I = $1 AND NOT EXISTS (SELECT 1 FROM account_join_moves m WHERE m.tbl = %L AND m.col = %L AND NOT m.moved)', r.rel, r.attname, r.relname, r.attname) INTO k USING p_user;
    IF k > 0 THEN out := out || r.rel || '.' || r.attname || ' '; END IF;
  END LOOP;
  RETURN out;
END $$;

DO $$
DECLARE
  ph uuid := (SELECT id FROM who WHERE name = 'phone'); em uuid := (SELECT id FROM who WHERE name = 'email');
  ot uuid := (SELECT id FROM who WHERE name = 'other'); so uuid := (SELECT id FROM who WHERE name = 'solo'); m2 uuid := (SELECT id FROM who WHERE name = 'mail2');
  filled int; twice int; j jsonb; v_join uuid; n int; bad text; tables int;
BEGIN
  SELECT count(DISTINCT conrelid) INTO tables FROM pg_constraint WHERE contype = 'f' AND confrelid = 'auth.users'::regclass AND connamespace = 'public'::regnamespace;
  filled := pg_temp.fill(em) ; twice := pg_temp.fill(ph); PERFORM pg_temp.fill(ot);
  RAISE NOTICE 'rows put in % of % tables for the email account, % for the phone account', filled, tables, twice;
  CREATE TEMP TABLE before_all AS SELECT * FROM pg_temp.prints();
  CREATE TEMP TABLE users_before AS SELECT id, email, encrypted_password FROM auth.users;

  -- Before: the old PIN opens the phone account; a wrong one opens nothing.
  ASSERT phone_sign_in_check('15550100393', '111222', 'home')->>'user_id' = ph::text, 'the PIN stopped opening the phone account';
  ASSERT phone_sign_in_check('15550100393', '999999', 'home')->>'reason' = 'no-match', 'a wrong PIN was accepted';

  -- Join: the phone account is kept, the email account moves in.
  j := account_join(ph, em);
  ASSERT j ? 'joined', 'the join refused: ' || j::text;
  v_join := (j->>'joined')::uuid;
  RAISE NOTICE 'joined: % moved, % left in place', j->>'moved', j->>'left';
  ASSERT (j->>'moved')::int >= filled - 40, 'far fewer rows moved than were put in: ' || j::text;
  bad := pg_temp.left_behind(em);
  ASSERT bad = '', 'rows still under the retired account: ' || bad;
  SELECT string_agg(b.tbl, ' ') INTO bad FROM before_all b JOIN pg_temp.prints() a USING (tbl) WHERE a.n < b.n AND b.tbl NOT IN ('person_links');
  ASSERT bad IS NULL, 'a table lost rows: ' || bad;

  -- Both ways in open the one account, with the same PIN and the same password.
  ASSERT phone_sign_in_check('15550100393', '111222', 'home')->>'user_id' = ph::text, 'the PIN does not open the joined account';
  ASSERT (SELECT id = ph AND extensions.crypt('a-real-password', encrypted_password) = encrypted_password FROM auth.users WHERE email = 'e0393@test.local'), 'the email and password do not open the joined account';
  ASSERT (SELECT email = 'e0393@test.local' FROM auth.identities WHERE user_id = ph), 'the identity row was left on the old address';
  ASSERT (SELECT count(*) = 2 FROM instance_members WHERE instance_id = '00000000-0000-4000-b000-000000010393' AND role = 'owner'), 'the owner seat did not come along, or left the old device';
  -- A second account cannot be started on that number.
  BEGIN
    INSERT INTO auth.users (id, email) VALUES (gen_random_uuid(), '15550100393@phone.poetech.us');
    RAISE EXCEPTION 'SMOKE a second account was started on the same number';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  -- Nobody else's rows moved.
  bad := pg_temp.left_behind(ot);
  ASSERT bad <> '', 'the bystander lost everything';
  -- A row a machine still files under the retired account follows.
  PERFORM set_config('session_replication_role', 'replica', true);
  INSERT INTO feedback (id, user_id, feedback_text, instance_id, display_name) SELECT gen_random_uuid(), em, 'late', instance_id, 'Smoke' FROM feedback LIMIT 1;
  PERFORM set_config('session_replication_role', 'origin', true);
  ASSERT account_join_sweep() >= 1, 'the late row did not follow';
  DELETE FROM feedback WHERE feedback_text = 'late';
  DELETE FROM account_join_moves m WHERE m.join_id = v_join AND m.tbl = 'feedback' AND NOT EXISTS (SELECT 1 FROM feedback f WHERE f.id::text = m.row_key->>'id');

  -- Take it apart: byte for byte what it was.
  PERFORM account_unjoin(v_join);
  SELECT string_agg(b.tbl, ' ') INTO bad FROM before_all b JOIN pg_temp.prints() a USING (tbl)
   WHERE a.print <> b.print;
  ASSERT bad IS NULL, 'undo did not restore: ' || bad;
  ASSERT NOT EXISTS (SELECT 1 FROM users_before b JOIN auth.users u USING (id) WHERE u.email IS DISTINCT FROM b.email OR u.encrypted_password IS DISTINCT FROM b.encrypted_password), 'undo did not restore a sign-in';

  -- A phone-only person adds an email: same account, and the PIN still opens it.
  j := account_add_email(so, 'New0393@test.local', 'brand-new-password', 'home');
  ASSERT (j->>'added')::boolean, 'adding an email failed: ' || j::text;
  ASSERT phone_sign_in_check('15550200393', '333444', 'home')->>'user_id' = so::text, 'adding an email locked the phone out';
  ASSERT (SELECT id = so AND extensions.crypt('brand-new-password', encrypted_password) = encrypted_password FROM auth.users WHERE email = 'new0393@test.local'), 'the new email does not open the account';
  -- An email-only person adds a phone: same account, and the password still opens it.
  j := account_add_phone(m2, '15550300393', '555666', 'home');
  ASSERT (j->>'added')::boolean, 'adding a phone failed: ' || j::text;
  ASSERT phone_sign_in_check('15550300393', '555666', 'home')->>'user_id' = m2::text, 'the new phone does not open the account';
  ASSERT (SELECT extensions.crypt('mail2-password', encrypted_password) = encrypted_password FROM auth.users WHERE id = m2), 'adding a phone changed the password';
  -- Somebody else's number, or address, without its PIN or password, is refused.
  ASSERT account_add_phone(ot, '15550300393', '000000', 'away')->>'reason' = 'phone-taken', 'a stranger took a number';
  ASSERT account_add_email(ph, 'o0393@test.local', 'a-wrong-guess', 'away')->>'reason' = 'email-taken', 'a stranger took an address';
  ASSERT (SELECT email FROM auth.users WHERE id = ph) = '15550100393@phone.poetech.us', 'a refused email changed the account';
  -- With the right one, they are the same person and become one.
  ASSERT account_add_email(ph, 'e0393@test.local', 'a-real-password', 'home') ? 'joined', 'the right password did not join';
  -- Guessing from somewhere else stops there; home still opens.
  FOR n IN 1..9 LOOP PERFORM phone_sign_in_check('15550300393', '000000', 'elsewhere'); END LOOP;
  ASSERT phone_sign_in_check('15550300393', '555666', 'elsewhere')->>'reason' = 'wait', 'guessing was never slowed';
  ASSERT phone_sign_in_check('15550300393', '555666', 'home')->>'user_id' = m2::text, 'a stranger locked the owner out of his own number';
END $$;

-- The app itself can read none of it and call none of it.
SET LOCAL ROLE authenticated;
DO $$
DECLARE q text;
BEGIN
  FOREACH q IN ARRAY ARRAY['SELECT 1 FROM account_phones', 'SELECT 1 FROM account_joins', 'SELECT 1 FROM account_join_moves', 'SELECT 1 FROM phone_sign_in_misses',
    'SELECT account_join(gen_random_uuid(), gen_random_uuid())', 'SELECT phone_sign_in_check(''15550100393'', ''111222'', '''')',
    'SELECT account_add_email(gen_random_uuid(), ''a@b.co'', ''12345678'', '''')', 'SELECT account_unjoin(gen_random_uuid())', 'SELECT account_set_address(gen_random_uuid(), ''a@b.co'', '''')'] LOOP
    BEGIN
      EXECUTE q;
      RAISE EXCEPTION 'SMOKE the app reached: %', q;
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  END LOOP;
END $$;
RESET ROLE;
\echo ONE ACCOUNT SMOKE: PASS
ROLLBACK;
