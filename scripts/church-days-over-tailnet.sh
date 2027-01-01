#!/usr/bin/env bash
# =============================================================================
# church-days-over-tailnet.sh -- what Ari read, put on its days on the database
# the app reads (DR-2630), by the same road place-doors uses.
# =============================================================================
# $1: the list read_days.py printed. calendar_gather() decides the rest: one a
# person changed is left alone, one a person took off is never put back.
# Bounded: one call, a statement timeout. Exits non-zero when nothing could be
# written, and never says a day was filled that was not.
# =============================================================================
set -uo pipefail
LIST="${1:?the list}"
NAS_HOST="${NAS_HOST:-dpoe@poetech.tail5a2f35.ts.net}"
say() { echo "$1"; if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then echo "$1" >> "$GITHUB_STEP_SUMMARY"; fi; }
[ -n "${NAS_SSH_KEY:-}" ] || { say "Church days: NOT RUN, no road to the database."; exit 2; }
umask 077
KEYFILE="$(mktemp)"; SQL="$(mktemp)"
trap 'rm -f "$KEYFILE" "$SQL"' EXIT
printf '%s\n' "$NAS_SSH_KEY" > "$KEYFILE"
python3 - "$LIST" > "$SQL" <<'PY' || { say "Church days: the list did not read."; exit 4; }
import json, sys
got = json.load(open(sys.argv[1], encoding="utf-8"))
things = got["things"]
body = json.dumps(things, ensure_ascii=True)
tag = "$days$"
assert tag not in body and things
print("SET statement_timeout = '60s';")
print("SELECT 'GATHERED ' || public.calendar_gather('colg', " + tag + body + tag + "::jsonb)::text;")
for sheet in got.get("sheets", []):
    one = json.dumps(sheet, ensure_ascii=True)
    assert tag not in one
    print("SELECT 'STUDY SHEET ' || public.study_sheet_put('colg', " + tag + one + tag + "::jsonb);")
PY
SSH="ssh -i $KEYFILE -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20 -o BatchMode=yes -o LogLevel=ERROR $NAS_HOST"
for _ in 1 2 3; do $SSH "echo READY" 2>/dev/null | grep -q READY && break; sleep 5; done
# The words go over as a file, so a second try reads the same ones; the password is read on the NAS and never leaves it.
OUT="$($SSH 'F=$(mktemp); cat > "$F"; E=/volume1/docker/supabase/.env
PW=$(sed -n "s/^POSTGRES_PASSWORD=//p" "$E" 2>/dev/null | tr -d "[:space:]"); [ -n "$PW" ] || PW=$(sudo -n sed -n "s/^POSTGRES_PASSWORD=//p" "$E" | tr -d "[:space:]")
D=/usr/local/bin/docker; [ -x "$D" ] || D=$(command -v docker)
go() { "$@" exec -i -e PGPASSWORD="$PW" supabase-db psql -h 127.0.0.1 -U supabase_admin -d postgres -qAt -v ON_ERROR_STOP=1 < "$F" 2>&1; }
R=$(go "$D"); case "$R" in *GATHERED*) ;; *) R=$(go sudo -n "$D") ;; esac; rm -f "$F"; printf "%s" "$R"' < "$SQL")"
case "$OUT" in *GATHERED*) say "Church days: $(printf '%s' "$OUT" | grep -E 'GATHERED|STUDY SHEET' | tr '\n' ' ')"; exit 0 ;; esac
say "Church days: NOT WRITTEN. $(printf '%s' "$OUT" | head -c 300)"
exit 3
