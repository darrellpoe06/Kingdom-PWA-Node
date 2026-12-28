-- 0426: an account holds more than one email (DR-2476).
--
--   0393 refused to make two accounts one when both had an email, because an account had room for one. A person with an email
--   for work and another for home stayed two people. The other email is kept beside the account now, as a phone is: it opens
--   the same account with its own password, or with the PIN. The first email stays where it was. Nothing is deleted, every
--   move is written down, and account_unjoin puts all of it back. These are 0393's, 0400's and 0424's, with that added.
BEGIN;
SET LOCAL check_function_bodies = off;

CREATE TABLE IF NOT EXISTS public.account_emails (
  email         text PRIMARY KEY CHECK (email = lower(btrim(email)) AND email ~ '^[^@[:space:]]+@[^@[:space:]]+$'),
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  password_hash text,
  added_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS account_emails_user ON public.account_emails (user_id);
ALTER TABLE public.account_emails ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.account_emails FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.my_ways_in()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $fn$
  SELECT jsonb_build_object(
    'email', (SELECT u.email FROM auth.users u WHERE u.id = auth.uid()
                AND u.email NOT LIKE '%@phone.poetech.us' AND u.email NOT LIKE '%@joined.poetech.us'),
    'emails', (SELECT coalesce(jsonb_agg(e.email ORDER BY e.added_at), '[]') FROM account_emails e WHERE e.user_id = auth.uid()),
    'phones', coalesce(
      (SELECT jsonb_agg(p.phone ORDER BY p.added_at) FROM account_phones p WHERE p.user_id = auth.uid()),
      (SELECT jsonb_build_array(split_part(u.email, '@', 1)) FROM auth.users u
        WHERE u.id = auth.uid() AND u.email LIKE '%@phone.poetech.us'),
      '[]'::jsonb),
    'joined_into', (SELECT j.kept FROM account_joins j
                     WHERE j.retired = auth.uid() AND j.undone_at IS NULL LIMIT 1))
$fn$;

CREATE OR REPLACE FUNCTION public.my_identity_emails()
RETURNS TABLE (email text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  WITH mine AS (
    SELECT auth.uid() AS id
    UNION SELECT CASE WHEN pl.primary_user = auth.uid() THEN pl.door_user ELSE pl.primary_user END
      FROM person_links pl WHERE auth.uid() IN (pl.primary_user, pl.door_user))
  SELECT lower(u.email) FROM auth.users u JOIN mine ON mine.id = u.id WHERE u.email IS NOT NULL
  UNION
  SELECT phone_login_address(p.phone) FROM account_phones p JOIN mine ON mine.id = p.user_id
  UNION
  SELECT e.email FROM account_emails e JOIN mine ON mine.id = e.user_id
$fn$;

CREATE OR REPLACE FUNCTION public.refuse_second_account_for_a_phone()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  IF NEW.email LIKE '%@phone.poetech.us' AND EXISTS (SELECT 1 FROM account_phones WHERE phone = split_part(NEW.email, '@', 1)) THEN
    RAISE EXCEPTION 'phone_already_on_an_account' USING ERRCODE = 'unique_violation';
  END IF;
  IF EXISTS (SELECT 1 FROM account_emails WHERE email = lower(NEW.email)) THEN
    RAISE EXCEPTION 'email_already_on_an_account' USING ERRCODE = 'unique_violation';
  END IF;
  RETURN NEW;
END $fn$;

CREATE OR REPLACE FUNCTION public.account_at(p_email text) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT coalesce((SELECT u.id FROM auth.users u WHERE lower(u.email) = lower(btrim(p_email)) LIMIT 1),
                  (SELECT a.user_id FROM account_phones a WHERE phone_login_address(a.phone) = lower(btrim(p_email)) LIMIT 1),
                  (SELECT e.user_id FROM account_emails e WHERE e.email = lower(btrim(p_email)) LIMIT 1))
$$;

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
       AND k.relname NOT IN ('person_links', 'account_phones', 'account_emails', 'account_joins', 'account_join_moves',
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
          'emails', (SELECT coalesce(jsonb_agg(to_jsonb(e)), '[]') FROM account_emails e WHERE e.user_id IN (p_keep, p_retire)),
          'seats', (SELECT coalesce(jsonb_object_agg(m.instance_id, m.role), '{}') FROM instance_members m WHERE m.user_id = p_keep)))
  RETURNING id INTO v_join;

  -- Every phone and PIN of both people-sides opens the kept account.
  INSERT INTO account_phones (phone, user_id, pin_hash)
  SELECT split_part(x.email, '@', 1), p_keep, x.encrypted_password
    FROM (VALUES (k.email, k.encrypted_password), (r.email, r.encrypted_password)) AS x(email, encrypted_password)
   WHERE x.email LIKE '%@phone.poetech.us' AND x.encrypted_password LIKE '$2%'
  ON CONFLICT (phone) DO NOTHING;
  UPDATE account_phones SET user_id = p_keep WHERE user_id = p_retire;
  -- And every email: the kept account's own stays first, the other opens it with its own password (0426).
  UPDATE account_emails SET user_id = p_keep WHERE user_id = p_retire;
  IF NOT k_phone AND NOT r_phone THEN
    INSERT INTO account_emails (email, user_id, password_hash) VALUES (lower(r.email), p_keep, CASE WHEN r.encrypted_password LIKE '$2%' THEN r.encrypted_password END)
    ON CONFLICT (email) DO UPDATE SET user_id = excluded.user_id, password_hash = excluded.password_hash;
  END IF;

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
  DELETE FROM account_emails WHERE user_id IN (j.kept, j.retired);
  INSERT INTO account_emails (email, user_id, password_hash)
    SELECT p->>'email', (p->>'user_id')::uuid, p->>'password_hash' FROM jsonb_array_elements(coalesce(j.before->'emails', '[]')) p;
  PERFORM account_set_address(j.kept, j.kept::text || '@undo.poetech.us', NULL);
  FOREACH side IN ARRAY ARRAY['retired', 'kept'] LOOP
    i := j.before->side;
    PERFORM account_set_address((i->>'id')::uuid, i->>'email', i->>'encrypted_password');
  END LOOP;
  UPDATE account_joins SET undone_at = now() WHERE id = p_join;
  RETURN n;
END $fn$;

CREATE OR REPLACE FUNCTION public.account_add_email(p_user uuid, p_email text, p_password text, p_from text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions, auth AS $fn$
DECLARE me auth.users; other auth.users; beside account_emails; v_email text := lower(btrim(p_email)); n int;
BEGIN
  IF p_user IS NULL OR v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' OR v_email LIKE '%.poetech.us' OR length(coalesce(p_password, '')) NOT BETWEEN 6 AND 72 THEN
    RETURN jsonb_build_object('reason', 'bad-input');
  END IF;
  SELECT * INTO me FROM auth.users WHERE id = p_user FOR UPDATE;
  IF me.id IS NULL THEN RETURN jsonb_build_object('reason', 'no-account'); END IF;
  IF lower(me.email) = v_email OR EXISTS (SELECT 1 FROM account_emails WHERE email = v_email AND user_id = p_user) THEN RETURN jsonb_build_object('added', true); END IF;
  SELECT * INTO other FROM auth.users WHERE lower(email) = v_email AND id <> p_user;
  IF other.id IS NULL THEN -- a second email of somebody's account: its own password says whose
    SELECT * INTO beside FROM account_emails WHERE email = v_email;
    IF beside.user_id IS NOT NULL THEN
      SELECT * INTO other FROM auth.users WHERE id = beside.user_id;
      other.encrypted_password := beside.password_hash;
    END IF;
  END IF;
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
  IF me.email NOT LIKE '%@phone.poetech.us' THEN
    INSERT INTO account_emails (email, user_id, password_hash) VALUES (v_email, p_user, crypt(p_password, gen_salt('bf', 10)));
    RETURN jsonb_build_object('added', true);
  END IF;
  -- The PIN keeps opening this account from here on, before the address changes.
  INSERT INTO account_phones (phone, user_id, pin_hash) VALUES (split_part(me.email, '@', 1), p_user, me.encrypted_password)
  ON CONFLICT (phone) DO NOTHING;
  PERFORM account_set_address(p_user, v_email, crypt(p_password, gen_salt('bf', 10)));
  RETURN jsonb_build_object('added', true);
END $fn$;

CREATE OR REPLACE FUNCTION public.either_way_sign_in_check(p_who text, p_secret text, p_from text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions, auth AS $fn$
DECLARE
  v_who text := lower(btrim(coalesce(p_who, ''))); v_from text := coalesce(p_from, '');
  v_user uuid; v_email text; v_hash text; v_known boolean; v_key text; n_here int; n_day int; v_ok boolean := false; v_beside text;
BEGIN
  IF length(coalesce(p_secret, '')) NOT BETWEEN 6 AND 72 OR NOT (v_who ~ '^[0-9]{11,15}$' OR v_who ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
     OR v_who LIKE '%.poetech.us' THEN
    RETURN jsonb_build_object('reason', 'bad-input');
  END IF;
  IF v_who LIKE '%@%' THEN
    SELECT id INTO v_user FROM auth.users WHERE lower(email) = v_who;
    IF v_user IS NULL THEN SELECT user_id, password_hash INTO v_user, v_beside FROM account_emails WHERE email = v_who; END IF;
  ELSE
    SELECT user_id INTO v_user FROM account_phones WHERE phone = v_who;
  END IF;
  v_known := EXISTS (SELECT 1 FROM account_places WHERE user_id = v_user AND from_hash = v_from AND v_from <> '');
  v_key := CASE WHEN v_known THEN 'known:' ELSE 'new:' END || v_who;
  SELECT count(*) FILTER (WHERE from_hash = v_from AND at > now() - interval '15 minutes'), count(*) INTO n_here, n_day
    FROM phone_sign_in_misses WHERE phone = v_key AND at > now() - interval '1 day';
  IF (v_known AND n_here >= 8) OR (NOT v_known AND (n_here >= 3 OR n_day >= 20)) THEN
    RETURN jsonb_build_object('reason', 'wait');
  END IF;

  IF v_user IS NOT NULL AND v_who LIKE '%@%' THEN
    -- An email with the PIN of a phone on the same account.
    v_ok := p_secret ~ '^[0-9]{6}$'
        AND EXISTS (SELECT 1 FROM account_phones a WHERE a.user_id = v_user AND crypt(p_secret, a.pin_hash) = a.pin_hash);
    -- Another email of this account, with its own password (0426).
    v_ok := v_ok OR coalesce(v_beside LIKE '$2%' AND crypt(p_secret, v_beside) = v_beside, false);
  ELSIF v_user IS NOT NULL THEN
    -- A phone with the password of the email on the same account.
    SELECT email, encrypted_password INTO v_email, v_hash FROM auth.users WHERE id = v_user;
    v_ok := (v_email NOT LIKE '%.poetech.us' AND v_hash LIKE '$2%' AND crypt(p_secret, v_hash) = v_hash)
         OR EXISTS (SELECT 1 FROM account_emails e WHERE e.user_id = v_user AND e.password_hash LIKE '$2%' AND crypt(p_secret, e.password_hash) = e.password_hash);
  END IF;
  IF v_ok THEN
    DELETE FROM phone_sign_in_misses WHERE phone = v_key AND from_hash = v_from;
    RETURN jsonb_build_object('user_id', v_user);
  END IF;
  DELETE FROM phone_sign_in_misses WHERE at < now() - interval '1 day';
  INSERT INTO phone_sign_in_misses (phone, from_hash) VALUES (v_key, v_from);
  RETURN jsonb_build_object('reason', 'no-match');
END $fn$;

CREATE OR REPLACE FUNCTION public.admin_same_person(p_one uuid, p_two uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE fam uuid := (SELECT id FROM instances WHERE slug = 'poe-family'); keep uuid := p_one; gone uuid := p_two; r jsonb;
BEGIN
  IF auth.uid() IS NULL OR coalesce(public.user_role_in_instance(fam), '') <> 'owner' THEN
    RAISE EXCEPTION 'only an owner of the platform makes two accounts one' USING ERRCODE = 'insufficient_privilege'; END IF;
  -- The owner's own two are joined in My profile, where a PIN proves them.
  IF auth.uid() IN (p_one, p_two) THEN RETURN jsonb_build_object('reason', 'yours'); END IF;
  -- The account with an email is the one kept; of two phones, the older.
  IF (SELECT email LIKE '%@phone.poetech.us' FROM auth.users WHERE id = p_one)
     AND ((SELECT email NOT LIKE '%@phone.poetech.us' FROM auth.users WHERE id = p_two)
       OR (SELECT created_at FROM auth.users WHERE id = p_two) < (SELECT created_at FROM auth.users WHERE id = p_one)) THEN keep := p_two; gone := p_one; END IF;
  -- Of two emails, the one with a seat in the family, then the older. Both open the account either way.
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id IN (p_one, p_two) AND email LIKE '%@phone.poetech.us') THEN
    SELECT u.id INTO keep FROM auth.users u WHERE u.id IN (p_one, p_two)
     ORDER BY EXISTS (SELECT 1 FROM instance_members m WHERE m.instance_id = fam AND m.user_id = u.id) DESC, u.created_at, u.id LIMIT 1;
    gone := CASE WHEN keep = p_one THEN p_two ELSE p_one END;
  END IF;
  r := public.account_join(keep, gone);
  IF r ? 'joined' THEN
    INSERT INTO audit_log (instance_id, user_id, action, entity_type, entity_id, to_value, note)
    VALUES (fam, auth.uid(), 'update', 'account_join', keep, jsonb_build_object('join', r ->> 'joined', 'retired', gone), 'admin_same_person');
    UPDATE property_access_invites SET display_name = NULL WHERE display_name IS NULL AND public.account_at(email) = keep;
  END IF;
  RETURN r;
END $$;

CREATE OR REPLACE FUNCTION public.admin_account_facts() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (SELECT 1 FROM instance_members m JOIN instances i ON i.id = m.instance_id WHERE m.user_id = auth.uid() AND i.slug = 'poe-family') THEN
    RAISE EXCEPTION 'this list is for the family' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN (SELECT coalesce(jsonb_object_agg(u.id, jsonb_strip_nulls(jsonb_build_object(
      'name', public.name_they_gave(u.id),
      'told_email', nullif(btrim(u.raw_user_meta_data ->> 'contact_email'), ''),
      'told_phone', nullif(btrim(u.raw_user_meta_data ->> 'phone'), ''),
      'other_emails', (SELECT jsonb_agg(e.email ORDER BY e.added_at) FROM account_emails e WHERE e.user_id = u.id),
      'rental_roles', (SELECT jsonb_agg(DISTINCT v.role_label) FROM property_access_invites v
        WHERE NOT v.revoked AND (v.claimed_by = u.id OR lower(v.email) = lower(u.email)
           OR EXISTS (SELECT 1 FROM account_phones a WHERE a.user_id = u.id AND phone_login_address(a.phone) = lower(v.email))))))), '{}')
    FROM auth.users u WHERE u.email NOT LIKE '%@joined.poetech.us');
END $$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['account_move_rows(uuid,uuid,uuid)', 'account_join(uuid,uuid)', 'account_unjoin(uuid)', 'account_add_email(uuid,text,text,text)',
    'either_way_sign_in_check(text,text,text)', 'refuse_second_account_for_a_phone()', 'account_at(text)'] LOOP
    EXECUTE 'REVOKE ALL ON FUNCTION public.' || f || ' FROM PUBLIC, anon, authenticated';
  END LOOP;
  FOREACH f IN ARRAY ARRAY['account_add_email(uuid,text,text,text)', 'either_way_sign_in_check(text,text,text)'] LOOP
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.' || f || ' TO service_role';
  END LOOP;
  FOREACH f IN ARRAY ARRAY['my_ways_in()', 'my_identity_emails()', 'admin_same_person(uuid, uuid)', 'admin_account_facts()'] LOOP
    EXECUTE 'REVOKE ALL ON FUNCTION public.' || f || ' FROM PUBLIC, anon';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.' || f || ' TO authenticated';
  END LOOP;
END $$;
COMMIT;
NOTIFY pgrst, 'reload schema';
