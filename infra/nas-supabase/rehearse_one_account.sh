#!/bin/sh
# =============================================================================
# rehearse_one_account -- join two accounts on a COPY of the live records (DR-2377)
# =============================================================================
# Darrell 2026-12-25: "make sure we're thorough and analyzing and testing."
# Makes a copy of the live database beside it, applies 0393 to the copy, joins the
# linked pair there, compares every table before, after and after the undo, then drops
# the copy. The live database is only ever READ. Prints counts and names, never a row,
# an address or a number. Budget: the caller's timeout. Lock: the copy's own name.
#   Usage: rehearse_one_account.sh <path to 0393 on the NAS>    KEEP is the phone side.
set -u
MIG="${1:?the 0393 file}"
ENV_FILE="${NAS_ENV:-/volume1/docker/supabase/.env}"
COPY=one_account_rehearsal
PW=$(sed -n 's/^POSTGRES_PASSWORD=//p' "$ENV_FILE" 2>/dev/null | tr -d '[:space:]')
[ -n "$PW" ] || PW=$(sudo -n sed -n 's/^POSTGRES_PASSWORD=//p' "$ENV_FILE" | tr -d '[:space:]')
D=$(command -v docker || echo /usr/local/bin/docker)
"$D" ps >/dev/null 2>&1 || D="sudo -n $D"
in_db() { $D exec -i -e PGPASSWORD="$PW" supabase-db "$@"; }
sql() { in_db psql -h 127.0.0.1 -U supabase_admin -X -q -t -A "$@"; }

if [ "$(sql -d postgres -c "SELECT 1 FROM pg_database WHERE datname='$COPY'")" = 1 ]; then
  if [ "$(sql -d postgres -c "SELECT count(*) FROM pg_stat_activity WHERE datname='$COPY'")" != 0 ]; then echo "another rehearsal is running"; exit 0; fi
  sql -d postgres -c "DROP DATABASE $COPY"
fi
sql -d postgres -c "CREATE DATABASE $COPY" || exit 1
trap 'sql -d postgres -c "DROP DATABASE IF EXISTS $COPY WITH (FORCE)"; echo "the copy is gone"' EXIT INT TERM

echo "---COPYING---"
# pg_dump by schema leaves extensions out; the live database has these two there.
sql -d $COPY -c "CREATE SCHEMA extensions" -c "CREATE EXTENSION pgcrypto SCHEMA extensions" -c "CREATE EXTENSION \"uuid-ossp\" SCHEMA extensions"
in_db sh -c "pg_dump -h 127.0.0.1 -U supabase_admin -d postgres -n public -n auth -n extensions -n storage \
  --exclude-table-data='public.lesson_versions' --exclude-table-data='public.curriculum_lesson_*' --exclude-table-data='public.video_transcripts' \
  | psql -h 127.0.0.1 -U supabase_admin -d $COPY -X -q" >/dev/null 2>/tmp/rehearse.err
echo "steps of the copy that did not take: $(grep -c ERROR /tmp/rehearse.err)"
grep ERROR /tmp/rehearse.err | sed 's/.*ERROR: */ /' | cut -c1-110 | sort | uniq -c | sort -rn | head -8
sql -d $COPY -v ON_ERROR_STOP=1 --single-transaction -f - < "$MIG" >/dev/null || { echo "0393 did not apply to the copy"; exit 1; }
for f in /tmp/oa/m/*.sql; do sql -d $COPY -v ON_ERROR_STOP=1 --single-transaction -f - < "$f" >/dev/null || { echo "$(basename "$f") did not apply to the copy"; exit 1; }; done
for f in /tmp/oa/t/*.sql; do
  sql -d $COPY -f - < "$f" 2>&1 | grep -E "ERROR|SMOKE: PASS" | cut -c1-200 | tee /tmp/oa/said
  grep -q "SMOKE: PASS" /tmp/oa/said || { echo "$(basename "$f") FAILED on the copy"; exit 1; }
done

echo "---REHEARSING---"
sql -d $COPY -v ON_ERROR_STOP=1 -f - > /tmp/oa/rehearsal 2>&1 <<'SQL'
SET search_path = public, extensions;
CREATE FUNCTION pg_temp.prints() RETURNS TABLE (tbl text, n bigint, print text) LANGUAGE plpgsql AS $$
DECLARE r record;
BEGIN
  FOR r IN SELECT c.oid::regclass::text AS name FROM pg_class c WHERE c.relnamespace = 'public'::regnamespace AND c.relkind = 'r'
             AND c.relname NOT LIKE 'account\_%' AND c.relname <> 'phone_sign_in_misses' LOOP
    RETURN QUERY EXECUTE format('SELECT %L, count(*), md5(coalesce(string_agg(h, '''' ORDER BY h), '''')) FROM (SELECT md5(t::text) h FROM %s t) x', r.name, r.name);
  END LOOP;
END $$;
CREATE TEMP TABLE pair AS SELECT door_user AS keep, primary_user AS retire FROM person_links LIMIT 1;
CREATE TEMP TABLE b AS SELECT * FROM pg_temp.prints();
CREATE TEMP TABLE ub AS SELECT id, email, encrypted_password FROM auth.users;
SELECT 'tables='||count(*)||' rows='||sum(n) FROM b;
CREATE TEMP TABLE j AS SELECT account_join(keep, retire) AS r FROM pair;
SELECT 'join='||(r - 'joined')::text||' accepted='||(r ? 'joined')::text FROM j;
SELECT 'the email now opens the kept account: '||(u.id = p.keep)::text||'; its password is the one it had: '||(u.encrypted_password = o.encrypted_password)::text
  FROM pair p JOIN ub o ON o.id = p.retire JOIN auth.users u ON u.email = o.email;
SELECT 'the phone opens the kept account: '||(a.user_id = p.keep)::text||'; its PIN is the one it had: '||(a.pin_hash = o.encrypted_password)::text
  FROM pair p JOIN ub o ON o.id = p.keep JOIN account_phones a ON a.phone = split_part(o.email, '@', 1);
SELECT 'seats on the kept account: '||(SELECT count(*) FROM instance_members m WHERE m.user_id = p.keep)||', owner of '||(SELECT count(*) FROM instance_members m WHERE m.user_id = p.keep AND role = 'owner')||'; left on the other for old devices: '||(SELECT count(*) FROM instance_members m WHERE m.user_id = p.retire) FROM pair p;
CREATE TEMP TABLE a AS SELECT * FROM pg_temp.prints();
SELECT 'tables that lost a row: '||coalesce(string_agg(b.tbl, ' '), 'none') FROM b JOIN a USING (tbl) WHERE a.n < b.n;
SELECT 'left where they were: '||coalesce(string_agg(tbl||'.'||col||' '||n, ', '), 'none') FROM (SELECT tbl, col, count(*) n FROM account_join_moves WHERE NOT moved GROUP BY 1, 2 ORDER BY 1) x;
-- What stayed: is it the same as what the kept account already has? Column NAMES only, never a value.
CREATE FUNCTION pg_temp.stayed() RETURNS SETOF text LANGUAGE plpgsql AS $$
DECLARE m record; p record; old jsonb; best text; bestn int; k jsonb; d text; dn int; w text;
BEGIN
  SELECT * INTO p FROM pair;
  FOR m IN SELECT DISTINCT tbl, col, row_key FROM account_join_moves WHERE NOT moved ORDER BY 1 LOOP
    w := (SELECT string_agg(format('t.%1$I::text = $1->>%1$L', x), ' AND ') FROM jsonb_object_keys(m.row_key) x);
    EXECUTE format('SELECT to_jsonb(t) FROM public.%I t WHERE %s LIMIT 1', m.tbl, w) INTO old USING m.row_key;
    bestn := 999; best := 'no row of its own';
    FOR k IN EXECUTE format('SELECT to_jsonb(t) FROM public.%I t WHERE t.%I = $1', m.tbl, m.col) USING p.keep LOOP
      SELECT count(*), coalesce(string_agg(o.key, ',' ORDER BY o.key), '') INTO dn, d FROM jsonb_each_text(old) o
        WHERE o.key NOT IN (m.col, 'id') AND o.value IS DISTINCT FROM k->>o.key;
      IF dn < bestn THEN bestn := dn; best := d; END IF;
    END LOOP;
    RETURN NEXT m.tbl || ': ' || CASE WHEN bestn = 0 THEN 'the same' ELSE 'differs in ' || best END;
  END LOOP;
END $$;
SELECT 'stayed: '||x||'  x'||count(*) FROM pg_temp.stayed() x GROUP BY x ORDER BY x;
SELECT 'moved: '||string_agg(tbl||'.'||col||' '||n, ', ') FROM (SELECT tbl, col, count(*) n FROM account_join_moves WHERE moved GROUP BY 1, 2 ORDER BY 3 DESC) x;
SELECT 'other accounts whose sign-in changed: '||count(*) FROM ub JOIN auth.users u USING (id), pair p WHERE u.id NOT IN (p.keep, p.retire) AND (u.email, u.encrypted_password) IS DISTINCT FROM (ub.email, ub.encrypted_password);
SELECT 'put back: '||account_unjoin((r->>'joined')::uuid) FROM j;
CREATE TEMP TABLE z AS SELECT * FROM pg_temp.prints();
SELECT 'different after putting back: '||coalesce(string_agg(b.tbl, ' '), 'none') FROM b JOIN z USING (tbl) WHERE z.print <> b.print;
SELECT 'sign-ins different after putting back: '||count(*) FROM ub JOIN auth.users u USING (id) WHERE (u.email, u.encrypted_password) IS DISTINCT FROM (ub.email, ub.encrypted_password);
SQL
cat /tmp/oa/rehearsal
for want in "accepted=true" "opens the kept account: true; its password is the one it had: true" "opens the kept account: true; its PIN is the one it had: true" \
  "tables that lost a row: none" "other accounts whose sign-in changed: 0" "different after putting back: none" "sign-ins different after putting back: 0"; do
  grep -qF "$want" /tmp/oa/rehearsal || { echo "REHEARSAL NOT CLEAN: $want"; exit 1; }
done
echo "---REHEARSAL CLEAN---"
