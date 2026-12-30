-- =============================================================================
-- 0393 -- one account holds an email and a phone (DR-2377)
-- =============================================================================
-- Darrell 2026-12-25: "I have an email address and a cell phone, and I have to have 2
-- separate accounts. I think that's ridiculous... all of our data to be able to be in
-- one user account." And: "make sure... I do not get locked out of my own stuff."
--
-- An account in auth.users holds one password. A phone PIN was stored as that password
-- on a made-up address, so a PIN and an email password could never share an account.
-- Here the phone and its PIN live beside the account instead of being one:
--   account_phones       a cell phone number, its PIN (hashed), and the account it opens
--   phone_sign_in_check  the number and PIN, answered with the account (server only)
--   account_add_phone    a phone added to the account you are in
--   account_add_email    an email and password added to the account you are in
--   account_join         two accounts of one person become one; every move is written
--                        down (account_join_moves) and account_unjoin puts it back
-- NOBODY IS JOINED AND NOBODY IS SIGNED OUT BY THIS FILE. Every way in that worked
-- before it works after it: no address, password or PIN is changed here.
-- A phone is collected, not proven by text (DR-0172): the same trust as signing up
-- with it. IDEMPOTENT. Adds only.
-- =============================================================================

CREATE TABLE IF NOT EXISTS account_phones (
  phone      text PRIMARY KEY CHECK (phone ~ '^[0-9]{11,15}$'),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pin_hash   text NOT NULL CHECK (pin_hash LIKE '$2%'),
  added_at   timestamptz NOT NULL DEFAULT now(),
  changed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS account_phones_user ON account_phones (user_id);

CREATE TABLE IF NOT EXISTS phone_sign_in_misses (
  phone     text NOT NULL,
  from_hash text NOT NULL,
  at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS phone_sign_in_misses_at ON phone_sign_in_misses (phone, at);

CREATE TABLE IF NOT EXISTS account_joins (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kept       uuid NOT NULL,
  retired    uuid NOT NULL,
  before     jsonb NOT NULL,           -- both sign-ins as they were, so it can be put back
  joined_at  timestamptz NOT NULL DEFAULT now(),
  undone_at  timestamptz
);
CREATE TABLE IF NOT EXISTS account_join_moves (
  seq     bigint GENERATED ALWAYS AS IDENTITY,
  join_id uuid NOT NULL REFERENCES account_joins(id) ON DELETE CASCADE,
  tbl     text NOT NULL,
  col     text NOT NULL,
  row_key jsonb NOT NULL,
  moved   boolean NOT NULL             -- false: the kept account already had its own; left in place
);
CREATE INDEX IF NOT EXISTS account_join_moves_join ON account_join_moves (join_id, tbl, col);

-- Hashes and the undo record are never readable from the app.
DO $walls$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['account_phones','phone_sign_in_misses','account_joins','account_join_moves'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC, anon, authenticated', t);
  END LOOP;
END $walls$;

CREATE OR REPLACE FUNCTION public.phone_login_address(p_phone text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $fn$
  SELECT p_phone || '@phone.poetech.us'
$fn$;

-- What the signed-in person's account holds. Their own only; never the PIN.
CREATE OR REPLACE FUNCTION public.my_ways_in()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $fn$
  SELECT jsonb_build_object(
    'email', (SELECT u.email FROM auth.users u WHERE u.id = auth.uid()
                AND u.email NOT LIKE '%@phone.poetech.us' AND u.email NOT LIKE '%@joined.poetech.us'),
    'phones', coalesce(
      (SELECT jsonb_agg(p.phone ORDER BY p.added_at) FROM account_phones p WHERE p.user_id = auth.uid()),
      (SELECT jsonb_build_array(split_part(u.email, '@', 1)) FROM auth.users u
        WHERE u.id = auth.uid() AND u.email LIKE '%@phone.poetech.us'),
      '[]'::jsonb),
    'joined_into', (SELECT j.kept FROM account_joins j
                     WHERE j.retired = auth.uid() AND j.undone_at IS NULL LIMIT 1))
$fn$;
REVOKE ALL ON FUNCTION public.my_ways_in() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_ways_in() TO authenticated;

-- Number and PIN -> account. Wrong PINs are counted per number and place, so a stranger
-- guessing from elsewhere cannot lock the owner out of his own number at home.
CREATE OR REPLACE FUNCTION public.phone_sign_in_check(p_phone text, p_pin text, p_from text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions, auth AS $fn$
DECLARE
  v_hash text; v_user uuid; n_here int; n_all int;
BEGIN
  IF p_phone !~ '^[0-9]{11,15}$' OR p_pin !~ '^[0-9]{6}$' THEN
    RETURN jsonb_build_object('reason', 'bad-input');
  END IF;
  SELECT count(*) FILTER (WHERE from_hash = coalesce(p_from, '')), count(*) INTO n_here, n_all
    FROM phone_sign_in_misses WHERE phone = p_phone AND at > now() - interval '15 minutes';
  IF n_here >= 8 OR n_all >= 60 THEN
    RETURN jsonb_build_object('reason', 'wait');
  END IF;
  SELECT pin_hash, user_id INTO v_hash, v_user FROM account_phones WHERE phone = p_phone;
  IF v_user IS NULL THEN
    SELECT encrypted_password, id INTO v_hash, v_user FROM auth.users WHERE lower(email) = phone_login_address(p_phone);
  END IF;
  IF v_user IS NOT NULL AND v_hash LIKE '$2%' AND crypt(p_pin, v_hash) = v_hash THEN
    DELETE FROM phone_sign_in_misses WHERE phone = p_phone AND from_hash = coalesce(p_from, '');
    RETURN jsonb_build_object('user_id', v_user);
  END IF;
  DELETE FROM phone_sign_in_misses WHERE at < now() - interval '1 day';
  INSERT INTO phone_sign_in_misses (phone, from_hash) VALUES (p_phone, coalesce(p_from, ''));
  -- The same words for a wrong PIN and an unknown number.
  RETURN jsonb_build_object('reason', 'no-match');
END $fn$;

-- ---------------------------------------------------------------------------
-- Two accounts of one person become one.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.account_snapshot(p_user uuid)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $fn$
  SELECT jsonb_build_object('id', u.id, 'email', u.email, 'encrypted_password', u.encrypted_password,
           'meta', u.raw_user_meta_data,
           'identities', (SELECT jsonb_agg(jsonb_build_object('id', i.id, 'identity_data', i.identity_data))
                            FROM auth.identities i WHERE i.user_id = u.id))
    FROM auth.users u WHERE u.id = p_user
$fn$;

-- An account's address, wherever the sign-in service keeps it.
CREATE OR REPLACE FUNCTION public.account_set_address(p_user uuid, p_email text, p_hash text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $fn$
BEGIN
  UPDATE auth.users SET email = p_email, encrypted_password = coalesce(p_hash, encrypted_password),
         email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now()
   WHERE id = p_user;
  UPDATE auth.identities SET identity_data = identity_data || jsonb_build_object('email', p_email), updated_at = now()
   WHERE user_id = p_user AND provider = 'email';
END $fn$;

CREATE OR REPLACE FUNCTION public.account_move_rows(p_join uuid, p_from uuid, p_to uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE
  c record; r record; n int; total int := 0; pk text; same text;
BEGIN
  -- Moving whose a row is must not write history, ring a bell or restart a clock.
  PERFORM set_config('session_replication_role', 'replica', true);
  FOR c IN
    SELECT k.oid::regclass AS rel, k.relname AS tbl, a.attname AS col,
           (SELECT array_agg(pa.attname::text ORDER BY pa.attnum) FROM pg_index i
              JOIN pg_attribute pa ON pa.attrelid = i.indrelid AND pa.attnum = ANY (i.indkey)
             WHERE i.indrelid = k.oid AND i.indisprimary) AS keys
      FROM pg_class k JOIN pg_namespace ns ON ns.oid = k.relnamespace
      JOIN pg_attribute a ON a.attrelid = k.oid AND a.attnum > 0 AND NOT a.attisdropped
     WHERE ns.nspname = 'public' AND k.relkind = 'r' AND a.atttypid = 'uuid'::regtype AND a.attgenerated = ''
       -- An account id is unique, so any uuid column holding it means this person.
       AND k.relname NOT IN ('person_links', 'account_phones', 'account_joins', 'account_join_moves',
                             'instance_members',                    -- seats are copied, so an old device still opens
                             'dm_device_keys', 'dm_public_keys')    -- each key stays with the device that made it
     ORDER BY 2, 3
  LOOP
    EXECUTE format('SELECT count(*) FROM %s WHERE %I = $1', c.rel, c.col) INTO n USING p_from;
    CONTINUE WHEN n = 0;
    pk := CASE WHEN c.keys IS NULL THEN 'jsonb_build_object(''ctid'', ctid::text)'
               ELSE 'jsonb_build_object(' || (SELECT string_agg(format('%L, %I', x, x), ', ') FROM unnest(c.keys) x) || ')' END;
    BEGIN
      EXECUTE format('INSERT INTO account_join_moves (join_id, tbl, col, row_key, moved) SELECT $1, %L, %L, %s, true FROM %s WHERE %I = $2', c.tbl, c.col, pk, c.rel, c.col)
        USING p_join, p_from;
      EXECUTE format('UPDATE %s SET %I = $1 WHERE %I = $2', c.rel, c.col, c.col) USING p_to, p_from;
      total := total + n;
    EXCEPTION WHEN unique_violation OR check_violation OR exclusion_violation THEN
      -- The kept account already has one of these: move the rest one at a time.
      FOR r IN EXECUTE format('SELECT ctid AS at, %s AS key FROM %s WHERE %I = $1', pk, c.rel, c.col) USING p_from LOOP
        BEGIN
          EXECUTE format('UPDATE %s SET %I = $1 WHERE ctid = $2', c.rel, c.col) USING p_to, r.at;
          INSERT INTO account_join_moves (join_id, tbl, col, row_key, moved) VALUES (p_join, c.tbl, c.col, r.key, true);
          total := total + 1;
        EXCEPTION WHEN unique_violation OR check_violation OR exclusion_violation THEN
          INSERT INTO account_join_moves (join_id, tbl, col, row_key, moved) VALUES (p_join, c.tbl, c.col, r.key, false);
        END;
      END LOOP;
    END;
  END LOOP;
  PERFORM set_config('session_replication_role', 'origin', true);
  RETURN total;
END $fn$;

CREATE OR REPLACE FUNCTION public.account_join(p_keep uuid, p_retire uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $fn$
DECLARE
  k auth.users; r auth.users; v_join uuid; v_moved int; k_phone boolean; r_phone boolean;
BEGIN
  IF p_keep IS NULL OR p_retire IS NULL OR p_keep = p_retire THEN
    RETURN jsonb_build_object('reason', 'same-account');
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('account_join'));
  SELECT * INTO k FROM auth.users WHERE id = p_keep FOR UPDATE;
  SELECT * INTO r FROM auth.users WHERE id = p_retire FOR UPDATE;
  IF k.id IS NULL OR r.id IS NULL THEN RETURN jsonb_build_object('reason', 'no-account'); END IF;
  IF EXISTS (SELECT 1 FROM account_joins WHERE undone_at IS NULL AND (retired IN (p_keep, p_retire))) THEN
    RETURN jsonb_build_object('reason', 'already-joined');
  END IF;
  k_phone := k.email LIKE '%@phone.poetech.us';
  r_phone := r.email LIKE '%@phone.poetech.us';
  -- Two emails are two ways in, and this account has room for one. Refuse, lose nothing.
  IF NOT k_phone AND NOT r_phone THEN RETURN jsonb_build_object('reason', 'two-emails'); END IF;
  -- A vault opens only with the passphrase that sealed it. Two sealed vaults do not pour together.
  IF to_regclass('public.vault_header') IS NOT NULL THEN
    IF (SELECT count(DISTINCT user_id) FROM vault_header WHERE user_id IN (p_keep, p_retire)) > 1 THEN
      RETURN jsonb_build_object('reason', 'two-vaults');
    END IF;
  END IF;

  INSERT INTO account_joins (kept, retired, before)
  VALUES (p_keep, p_retire, jsonb_build_object('kept', account_snapshot(p_keep), 'retired', account_snapshot(p_retire),
          'links', (SELECT coalesce(jsonb_agg(to_jsonb(l)), '[]') FROM person_links l
                     WHERE l.primary_user IN (p_keep, p_retire) OR l.door_user IN (p_keep, p_retire)),
          'phones', (SELECT coalesce(jsonb_agg(to_jsonb(a)), '[]') FROM account_phones a WHERE a.user_id IN (p_keep, p_retire)),
          'seats', (SELECT coalesce(jsonb_object_agg(m.instance_id, m.role), '{}') FROM instance_members m WHERE m.user_id = p_keep)))
  RETURNING id INTO v_join;

  -- Every phone and PIN of both people-sides opens the kept account.
  INSERT INTO account_phones (phone, user_id, pin_hash)
  SELECT split_part(x.email, '@', 1), p_keep, x.encrypted_password
    FROM (VALUES (k.email, k.encrypted_password), (r.email, r.encrypted_password)) AS x(email, encrypted_password)
   WHERE x.email LIKE '%@phone.poetech.us' AND x.encrypted_password LIKE '$2%'
  ON CONFLICT (phone) DO NOTHING;
  UPDATE account_phones SET user_id = p_keep WHERE user_id = p_retire;

  -- The retired row steps off its address, then the email and its password open the kept one.
  PERFORM account_set_address(p_retire, p_retire::text || '@joined.poetech.us', NULL);
  IF k_phone AND NOT r_phone THEN
    PERFORM account_set_address(p_keep, r.email, r.encrypted_password);
  END IF;

  PERFORM mirror_sign_in_seats(p_retire, p_keep);
  v_moved := account_move_rows(v_join, p_retire, p_keep);

  DELETE FROM person_links WHERE door_user IN (p_keep, p_retire) AND primary_user IN (p_keep, p_retire);
  INSERT INTO person_links (primary_user, door_user) VALUES (p_keep, p_retire) ON CONFLICT DO NOTHING;
  RETURN jsonb_build_object('joined', v_join, 'moved', v_moved,
    'left', (SELECT count(*) FROM account_join_moves WHERE join_id = v_join AND NOT moved));
END $fn$;

-- Rows a machine still files under the retired account follow it home.
CREATE OR REPLACE FUNCTION public.account_join_sweep()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE j record; n int := 0;
BEGIN
  FOR j IN SELECT * FROM account_joins WHERE undone_at IS NULL LOOP
    DELETE FROM account_join_moves WHERE join_id = j.id AND NOT moved;
    n := n + account_move_rows(j.id, j.retired, j.kept);
  END LOOP;
  RETURN n;
END $fn$;

-- Put it back: every moved row, both addresses, both passwords, every link and phone.
CREATE OR REPLACE FUNCTION public.account_unjoin(p_join uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $fn$
DECLARE j account_joins; m record; n int := 0; k int; key jsonb; side text; i jsonb;
BEGIN
  SELECT * INTO j FROM account_joins WHERE id = p_join AND undone_at IS NULL FOR UPDATE;
  IF j.id IS NULL THEN RETURN 0; END IF;
  PERFORM set_config('session_replication_role', 'replica', true);
  -- Last moved, first put back, so each row's key reads as it did just after its move.
  FOR m IN SELECT * FROM account_join_moves WHERE join_id = p_join AND moved AND NOT row_key ? 'ctid' ORDER BY seq DESC LOOP
    key := CASE WHEN m.row_key ? m.col THEN m.row_key || jsonb_build_object(m.col, j.kept) ELSE m.row_key END;
    EXECUTE format('UPDATE public.%I t SET %I = $1 WHERE %I = $2 AND %s', m.tbl, m.col, m.col,
      (SELECT string_agg(format('t.%1$I::text = $3->>%1$L', x), ' AND ') FROM jsonb_object_keys(key) x))
      USING j.retired, j.kept, key;
    GET DIAGNOSTICS k = ROW_COUNT;
    n := n + k;
  END LOOP;
  -- Seats the join gave the kept account go back; seats it already had keep their role.
  DELETE FROM instance_members WHERE user_id = j.kept AND NOT (j.before->'seats' ? instance_id::text);
  UPDATE instance_members SET role = j.before->'seats'->>instance_id::text
   WHERE user_id = j.kept AND role IS DISTINCT FROM j.before->'seats'->>instance_id::text;
  PERFORM set_config('session_replication_role', 'origin', true);
  DELETE FROM person_links WHERE primary_user IN (j.kept, j.retired) AND door_user IN (j.kept, j.retired);
  INSERT INTO person_links (primary_user, door_user, created_at)
    SELECT (l->>'primary_user')::uuid, (l->>'door_user')::uuid, (l->>'created_at')::timestamptz FROM jsonb_array_elements(j.before->'links') l ON CONFLICT DO NOTHING;
  DELETE FROM account_phones WHERE user_id IN (j.kept, j.retired);
  INSERT INTO account_phones (phone, user_id, pin_hash)
    SELECT p->>'phone', (p->>'user_id')::uuid, p->>'pin_hash' FROM jsonb_array_elements(j.before->'phones') p;
  PERFORM account_set_address(j.kept, j.kept::text || '@undo.poetech.us', NULL);
  FOREACH side IN ARRAY ARRAY['retired', 'kept'] LOOP
    i := j.before->side;
    PERFORM account_set_address((i->>'id')::uuid, i->>'email', i->>'encrypted_password');
  END LOOP;
  UPDATE account_joins SET undone_at = now() WHERE id = p_join;
  RETURN n;
END $fn$;

-- ---------------------------------------------------------------------------
-- Adding the other one to the account you are in.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.account_add_phone(p_user uuid, p_phone text, p_pin text, p_from text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions, auth AS $fn$
DECLARE v_owner uuid; v_check jsonb;
BEGIN
  IF p_user IS NULL OR p_phone !~ '^[0-9]{11,15}$' OR p_pin !~ '^[0-9]{6}$' THEN
    RETURN jsonb_build_object('reason', 'bad-input');
  END IF;
  SELECT coalesce((SELECT user_id FROM account_phones WHERE phone = p_phone),
                  (SELECT id FROM auth.users WHERE lower(email) = phone_login_address(p_phone))) INTO v_owner;
  IF v_owner IS NOT NULL AND v_owner <> p_user THEN
    -- The number already opens an account. Its PIN proves it is the same person's.
    v_check := phone_sign_in_check(p_phone, p_pin, p_from);
    IF v_check->>'user_id' IS NULL THEN
      RETURN jsonb_build_object('reason', CASE WHEN v_check->>'reason' = 'wait' THEN 'wait' ELSE 'phone-taken' END);
    END IF;
    RETURN account_join(p_user, v_owner);
  END IF;
  INSERT INTO account_phones (phone, user_id, pin_hash) VALUES (p_phone, p_user, crypt(p_pin, gen_salt('bf', 10)))
  ON CONFLICT (phone) DO UPDATE SET pin_hash = EXCLUDED.pin_hash, changed_at = now();
  RETURN jsonb_build_object('added', true);
END $fn$;

CREATE OR REPLACE FUNCTION public.account_add_email(p_user uuid, p_email text, p_password text, p_from text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions, auth AS $fn$
DECLARE me auth.users; other auth.users; v_email text := lower(btrim(p_email)); n int;
BEGIN
  IF p_user IS NULL OR v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' OR v_email LIKE '%.poetech.us' OR length(coalesce(p_password, '')) NOT BETWEEN 6 AND 72 THEN
    RETURN jsonb_build_object('reason', 'bad-input');
  END IF;
  SELECT * INTO me FROM auth.users WHERE id = p_user FOR UPDATE;
  IF me.id IS NULL THEN RETURN jsonb_build_object('reason', 'no-account'); END IF;
  IF me.email NOT LIKE '%@phone.poetech.us' THEN RETURN jsonb_build_object('reason', 'has-email'); END IF;
  SELECT * INTO other FROM auth.users WHERE lower(email) = v_email AND id <> p_user;
  IF other.id IS NOT NULL THEN
    SELECT count(*) INTO n FROM phone_sign_in_misses WHERE phone = v_email AND at > now() - interval '15 minutes';
    IF n >= 8 THEN RETURN jsonb_build_object('reason', 'wait'); END IF;
    IF other.encrypted_password LIKE '$2%' AND crypt(p_password, other.encrypted_password) = other.encrypted_password THEN
      RETURN account_join(p_user, other.id);
    END IF;
    INSERT INTO phone_sign_in_misses (phone, from_hash) VALUES (v_email, coalesce(p_from, ''));
    RETURN jsonb_build_object('reason', 'email-taken');
  END IF;
  IF length(p_password) < 8 THEN RETURN jsonb_build_object('reason', 'short-password'); END IF;
  -- The PIN keeps opening this account from here on, before the address changes.
  INSERT INTO account_phones (phone, user_id, pin_hash) VALUES (split_part(me.email, '@', 1), p_user, me.encrypted_password)
  ON CONFLICT (phone) DO NOTHING;
  PERFORM account_set_address(p_user, v_email, crypt(p_password, gen_salt('bf', 10)));
  RETURN jsonb_build_object('added', true);
END $fn$;

-- A number or address already on an account never starts a second one.
CREATE OR REPLACE FUNCTION public.refuse_second_account_for_a_phone()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  IF NEW.email LIKE '%@phone.poetech.us' AND EXISTS (SELECT 1 FROM account_phones WHERE phone = split_part(NEW.email, '@', 1)) THEN
    RAISE EXCEPTION 'phone_already_on_an_account' USING ERRCODE = 'unique_violation';
  END IF;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS refuse_second_account_for_a_phone ON auth.users;
CREATE TRIGGER refuse_second_account_for_a_phone BEFORE INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.refuse_second_account_for_a_phone();

-- An invitation sent to the phone or to the email finds the person either way.
CREATE OR REPLACE FUNCTION public.my_identity_emails()
RETURNS TABLE (email text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  WITH mine AS (
    SELECT auth.uid() AS id
    UNION SELECT CASE WHEN pl.primary_user = auth.uid() THEN pl.door_user ELSE pl.primary_user END
      FROM person_links pl WHERE auth.uid() IN (pl.primary_user, pl.door_user))
  SELECT lower(u.email) FROM auth.users u JOIN mine ON mine.id = u.id WHERE u.email IS NOT NULL
  UNION
  SELECT phone_login_address(p.phone) FROM account_phones p JOIN mine ON mine.id = p.user_id
$fn$;
REVOKE ALL ON FUNCTION public.my_identity_emails() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.my_identity_emails() TO authenticated;

-- Everything that changes an account answers to the server alone.
DO $server_only$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['phone_sign_in_check(text,text,text)', 'account_snapshot(uuid)', 'account_set_address(uuid,text,text)',
    'account_move_rows(uuid,uuid,uuid)', 'account_join(uuid,uuid)', 'account_join_sweep()', 'account_unjoin(uuid)',
    'account_add_phone(uuid,text,text,text)', 'account_add_email(uuid,text,text,text)', 'refuse_second_account_for_a_phone()'] LOOP
    EXECUTE 'REVOKE ALL ON FUNCTION public.' || f || ' FROM PUBLIC, anon, authenticated';
  END LOOP;
  FOREACH f IN ARRAY ARRAY['phone_sign_in_check(text,text,text)', 'account_add_phone(uuid,text,text,text)', 'account_add_email(uuid,text,text,text)'] LOOP
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.' || f || ' TO service_role';
  END LOOP;
END $server_only$;

NOTIFY pgrst, 'reload schema';
