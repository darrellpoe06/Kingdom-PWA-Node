#!/bin/sh
# =============================================================================
# join_one_account -- Darrell's two accounts become one, on the live records (DR-2377)
# =============================================================================
# He said yes on 2026-12-25 at 16:04. Runs only after rehearse_one_account.sh came out
# clean in the same run. One transaction: every check below is made before it is kept, and
# any miss leaves both accounts exactly as they were. The undo is account_unjoin(<id>).
# Prints counts and yes or no, never a name, an address or a number.
set -u
ENV_FILE="${NAS_ENV:-/volume1/docker/supabase/.env}"
PW=$(sed -n 's/^POSTGRES_PASSWORD=//p' "$ENV_FILE" 2>/dev/null | tr -d '[:space:]')
[ -n "$PW" ] || PW=$(sudo -n sed -n 's/^POSTGRES_PASSWORD=//p' "$ENV_FILE" | tr -d '[:space:]')
D=$(command -v docker || echo /usr/local/bin/docker)
"$D" ps >/dev/null 2>&1 || D="sudo -n $D"
$D exec -i -e PGPASSWORD="$PW" supabase-db psql -h 127.0.0.1 -U supabase_admin -d postgres -X -q -t -A -v ON_ERROR_STOP=1 -f - <<'SQL'
SET search_path = public, extensions;
SET lock_timeout = '15s'; SET statement_timeout = '5min';
BEGIN;
CREATE FUNCTION pg_temp.counts() RETURNS TABLE (tbl text, n bigint) LANGUAGE plpgsql AS $$
DECLARE r record;
BEGIN
  FOR r IN SELECT c.oid::regclass::text AS name FROM pg_class c WHERE c.relnamespace = 'public'::regnamespace AND c.relkind = 'r'
             AND c.relname NOT LIKE 'account\_%' AND c.relname <> 'person_links' LOOP
    RETURN QUERY EXECUTE format('SELECT %L, count(*) FROM %s', r.name, r.name);
  END LOOP;
END $$;
DO $$
DECLARE keep uuid; retire uuid; j jsonb; bad text; k0 auth.users; r0 auth.users;
BEGIN
  ASSERT to_regprocedure('either_way_sign_in_check(text,text,text)') IS NOT NULL, '0400 is not live here yet';
  ASSERT (SELECT prosrc LIKE '%account_joins%' FROM pg_proc WHERE oid = 'verify_user_pin(text)'::regprocedure), '0399 is not live here yet';
  ASSERT (SELECT count(*) FROM person_links) = 1, 'more than one linked pair: stop and look';
  SELECT door_user, primary_user INTO keep, retire FROM person_links;
  SELECT * INTO k0 FROM auth.users WHERE id = keep; SELECT * INTO r0 FROM auth.users WHERE id = retire;
  ASSERT k0.email LIKE '%@phone.poetech.us' AND r0.email NOT LIKE '%.poetech.us', 'the pair is not a phone and an email';
  ASSERT EXISTS (SELECT 1 FROM instance_members m JOIN instances i ON i.id = m.instance_id WHERE i.slug = 'poe-family' AND m.role = 'owner' AND m.user_id IN (keep, retire)), 'not the owner''s pair';
  CREATE TEMP TABLE ub AS SELECT id, email, encrypted_password FROM auth.users;
  CREATE TEMP TABLE cb AS SELECT * FROM pg_temp.counts();
  j := account_join(keep, retire);
  ASSERT j ? 'joined', 'refused: ' || j::text;
  ASSERT (SELECT id = keep AND encrypted_password = r0.encrypted_password FROM auth.users WHERE email = r0.email), 'the email and its password do not open the kept account';
  ASSERT (SELECT user_id = keep AND pin_hash = k0.encrypted_password FROM account_phones WHERE phone = split_part(k0.email, '@', 1)), 'the phone and its PIN do not open the kept account';
  ASSERT NOT EXISTS (SELECT 1 FROM instance_members m WHERE m.user_id = retire AND NOT EXISTS (SELECT 1 FROM instance_members x WHERE x.user_id = keep AND x.instance_id = m.instance_id)), 'a seat did not come along';
  SELECT string_agg(b.tbl, ' ') INTO bad FROM cb b JOIN pg_temp.counts() a USING (tbl) WHERE a.n < b.n;
  ASSERT bad IS NULL, 'a table lost rows: ' || bad;
  ASSERT NOT EXISTS (SELECT 1 FROM ub JOIN auth.users u USING (id) WHERE u.id NOT IN (keep, retire) AND (u.email, u.encrypted_password) IS DISTINCT FROM (ub.email, ub.encrypted_password)), 'someone else''s sign-in changed';
  RAISE NOTICE 'every check held: % rows moved, % left beside the kept copy', j->>'moved', j->>'left';
END $$;
COMMIT;
SELECT 'JOINED '||left(id::text, 8)||' at '||to_char(joined_at AT TIME ZONE 'America/Chicago', 'HH12:MI AM')||'; moves written down: '||(SELECT count(*) FROM account_join_moves m WHERE m.join_id = j.id)
       ||'; seats: '||(SELECT count(*) FROM instance_members WHERE user_id = j.kept)||', owner of '||(SELECT count(*) FROM instance_members WHERE user_id = j.kept AND role = 'owner')
  FROM account_joins j WHERE undone_at IS NULL;
SQL
