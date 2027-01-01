#!/usr/bin/env bash
# =============================================================================
# sovereign-read-over-tailnet — ASK THE DATABASE THE APP ACTUALLY READS
# =============================================================================
# THE GAP THIS CLOSES, measured 2026-09-12. Since REPOINT-ARMED (2026-08-19) the
# app is built against the SOVEREIGN backend (DR-0310). Every agent-side tool in
# this repo reaches the HOSTED project instead. Two consequences, both live:
#
#   1. FEEDBACK. The newest row in the hosted `feedback` table is dated
#      2026-08-19 12:56 UTC — the repoint day itself. 151 rows, then nothing.
#      For 24 days every piece of feedback the family and the congregation
#      submitted has been invisible to the AI that DR-0067 decision 2 says must
#      work it FIRST: "Darrell is not the inbox for all user feedback; the AI
#      absorbs the volume and surfaces only the governor-grade calls." The Way
#      has been running backwards — Darrell reads it and carries it to the AI.
#
#   2. DEFINITIONS. DR-0368's re-review: every smoke and live-definition-witness
#      judges the hosted database. Nothing had ever asked the sovereign one what
#      it holds, so "production is correct" was a claim about the wrong system.
#
# One channel, two questions, because they are the same missing capability.
# The transport is the one nas-health.yml:339 and sovereign-replay-over-tailnet
# already use: tailnet -> ssh -> docker exec psql. Nothing new is trusted.
#
# WHAT IT WILL NOT DO, structurally rather than by habit:
#   * never selects `screenshot` or `screenshots` — a screenshot may hold
#     anything that was on someone's screen, and it never leaves the database;
#   * never returns a row marked `is_confidential` — those are COUNTED so their
#     existence is known, and their content stays where the person put it;
#   * masks email- and phone-shaped strings out of the text it prints, the same
#     convention nas-health.yml:501 already applies to its log tail.
# Each of those is asserted by sovereign-reader-guard.test.js against this file.
#
# Usage:  sovereign-read-over-tailnet.sh feedback [days]
#         sovereign-read-over-tailnet.sh definitions [days] [functions]
#         sovereign-read-over-tailnet.sh tables [days] [functions] [tables]
#         sovereign-read-over-tailnet.sh instances [days] [functions] [tables]
#
# WHICH INSTANCE HOLDS THE ROWS (added 2026-09-14, after real data loss). Every
# sync in the app filters `.eq('instance_id', <the instance it resolves>)`, so a
# row in the WRONG instance is invisible to the surface that owns it -- and
# indistinguishable, on screen, from a row that does not exist. A row count
# cannot see this: 13 rentals rows read as healthy whether or not the family
# instance can reach any of them. `instances` mode reports each instance's slug
# beside how many rows of the asked-about tables point at it, so "the doors are
# no longer where the books are" is a measurement rather than a deduction from
# a migration file. Slugs and counts only; no row contents.
# Requires NAS_SSH_KEY and a tailnet already joined by the calling workflow.
#
# ASKING ABOUT A FUNCTION THIS FILE DOES NOT ALREADY NAME (added 2026-09-13,
# DR-0374). The definitions list used to be hard-coded to seven church and
# property functions, so the only way to ask the live database about anything
# else was to edit this script -- which meant, in practice, that nobody asked.
# On 2026-09-13 that cost a real measurement: crm_capture_lead's pipeline
# allowlist was read off the HOSTED mirror and written up as the live state in
# a decision record. So `functions` is now an argument.
#
# It is a comma-separated list of unqualified public function names and it is
# validated against ^[a-z0-9_]+(,[a-z0-9_]+)*$ BEFORE it reaches any SQL. That
# character class cannot express a quote, a space, a semicolon or a comment
# marker, so there is no string a caller can pass that closes the IN list and
# starts a statement -- the input is rejected outright rather than escaped.
# Anything else exits 2 and reads nothing.
#
# Each function also reports md5(prosrc). That is the drift check this whole
# class needed: the same md5 on hosted and sovereign PROVES the two definitions
# are byte-identical, where "db-migrate exited 0" only reports that a script ran.
# =============================================================================
set -uo pipefail

MODE="${1:-feedback}"
DAYS="${2:-30}"
FUNCTIONS="${3:-}"
TABLES="${4:-}"
# The project is public, so its logs are too (DR-2497). What people wrote, and anything about when one person
# did something, is printed only locked to a key the asker holds; asked without one, nothing is read.
SEAL="${SEAL:-}"
NAS_HOST="${NAS_HOST:-dpoe@poetech.tail5a2f35.ts.net}"
NAS_ENV="${NAS_ENV:-/volume1/docker/supabase/.env}"

# The standing list. Asking for nothing in particular still asks these.
DEFAULT_FUNCTIONS='list_instance_members,my_church_instance_id,church_member_record_read,church_roll_read,my_church_access,claim_property_access,set_member_role'

# The standing TABLE list. A function can exist while the table it reads does
# not, and a feature whose table is missing on the sovereign side fails on the
# first write with no error the user ever sees -- which is how the Guest ready
# checklist could have shipped writing into nothing. Asking for nothing in
# particular still asks these.
DEFAULT_TABLES='board_tasks,rentals,rental_tenancies,property_rooms,feedback'

case "$MODE" in
  feedback|definitions|tables|instances|intake|dm_keys|waiting|accounts|reading|homes|church|academy|asked|open|prints|orders) ;;
  *) echo "::error::unknown mode '$MODE' (feedback|definitions|tables|instances|intake|dm_keys|waiting|accounts|reading|homes|church|academy|asked|open|prints|orders)"; exit 2 ;;
esac
case "$MODE" in feedback|asked|open|orders|homes|church|accounts|reading|waiting|instances|dm_keys)
  [ -n "$SEAL" ] || { echo "::error::'$MODE' answers about people and these logs are public: ask with node scripts/sealed-read.mjs $MODE. Nothing was read."; exit 2; } ;;
esac
case "$DAYS" in
  ''|*[!0-9]*) echo "::error::days must be a whole number, got '$DAYS'"; exit 2 ;;
esac

# Reject rather than escape. Nothing matching this class can leave the IN list.
[ -n "$FUNCTIONS" ] || FUNCTIONS="$DEFAULT_FUNCTIONS"
# bash's own =~ and NOT grep: grep matches line by line, so an argument
# carrying a newline passes on its first line while smuggling a second one
# behind it. Caught by sovereign-reader-functions-arg.test.js, which runs this
# script rather than reading it. In [[ =~ ]] the anchors bind the whole string.
if ! [[ "$FUNCTIONS" =~ ^[a-z0-9_]+(,[a-z0-9_]+)*$ ]]; then
  echo "::error::functions must be comma-separated lowercase names matching [a-z0-9_], got '$FUNCTIONS' - nothing was read"
  exit 2
fi
# Same rule for tables: REJECT rather than escape. [a-z0-9_] cannot express a
# quote, a space, a semicolon or a comment marker, so no caller input can close
# the IN list and start a statement. Anchored in [[ =~ ]], not grep, so an
# argument carrying a newline cannot smuggle a second line past the first.
[ -n "$TABLES" ] || TABLES="$DEFAULT_TABLES"
if ! [[ "$TABLES" =~ ^[a-z0-9_]+(,[a-z0-9_]+)*$ ]]; then
  echo "::error::tables must be comma-separated lowercase names matching [a-z0-9_], got '$TABLES' - nothing was read"
  exit 2
fi

# 'a,b' -> "'a','b'" for the IN list, built from the validated string only.
FUNC_IN="'$(printf '%s' "$FUNCTIONS" | sed "s/,/','/g")'"
TABLE_IN="'$(printf '%s' "$TABLES" | sed "s/,/','/g")'"

say() {
  echo "$1"
  if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then echo "$1" >> "$GITHUB_STEP_SUMMARY"; fi
}

# Locked to the asker's public key: a one-time AES key, itself locked with RSA. Only the base64 is printed,
# in short lines: a log drops a line that is very long, and on 2026-12-30 the whole backlog came back empty for it.
# A dot stands after every two letters, so nothing in it can look like one of the project's secrets and be starred out.
sealed() {
  local d; d="$(mktemp -d)"
  printf '%s' "$SEAL" | base64 -d > "$d/pub.pem" && openssl rand -hex 32 > "$d/k" \
    && openssl pkeyutl -encrypt -pubin -inkey "$d/pub.pem" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 -in "$d/k" -out "$d/k.enc" \
    && printf '%s' "$1" | openssl enc -aes-256-cbc -pbkdf2 -salt -pass "file:$d/k" -out "$d/body.enc" \
    && { echo "SEALED-KEY:$(base64 -w0 < "$d/k.enc")"; base64 -w 4000 < "$d/body.enc" | sed 's/../&./g; s/^/SEALED-BODY:/'; }
  local rc=$?; rm -rf "$d"
  [ $rc -eq 0 ] || echo "::error::the answer could not be locked, so it is not shown"
  return $rc
}

if [ -z "${NAS_SSH_KEY:-}" ]; then
  say "## Sovereign read - NOT RUN"
  say ""
  say "NAS_SSH_KEY is not set, so the database the app reads could not be asked."
  say "An unasked database is never reported as known (DR-0076)."
  echo "::error::NAS_SSH_KEY missing - nothing was read"
  exit 2
fi

umask 077
KEYFILE="$(mktemp)"
printf '%s\n' "$NAS_SSH_KEY" > "$KEYFILE"
trap 'rm -f "$KEYFILE"' EXIT

# LogLevel=ERROR for the same reason sovereign-replay documents: a fresh runner
# has an empty known_hosts and ssh's "Permanently added" banner, merged into a
# captured value, reads as a failed probe on a working link.
SSH="ssh -i $KEYFILE -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20 -o BatchMode=yes -o LogLevel=ERROR $NAS_HOST"

if ! $SSH 'echo ok' 2>/dev/null | grep -q ok; then
  say "## Sovereign read - NAS UNREACHABLE"
  say ""
  say "The tailnet link to the NAS did not answer, so nothing was read."
  echo "::error::NAS unreachable - nothing was read"
  exit 3
fi

# QUOTED heredoc: what is written here is exactly what the NAS runs. An
# unquoted one expands locally first and a single missed backslash is a
# silently wrong answer rather than an error.
REMOTE_SCRIPT="$(mktemp)"
cat > "$REMOTE_SCRIPT" <<'REMOTE'
set -u
ENV_FILE="${NAS_ENV:?NAS_ENV not passed through}"
MODE="${MODE:?MODE not passed through}"
DAYS="${DAYS:?DAYS not passed through}"
FUNC_IN="${FUNC_IN:?FUNC_IN not passed through}"
TABLE_IN="${TABLE_IN:?TABLE_IN not passed through}"

PW=$(sed -n 's/^POSTGRES_PASSWORD=//p' "$ENV_FILE" 2>/dev/null | tr -d '[:space:]')
[ -n "$PW" ] || PW=$(sudo -n sed -n 's/^POSTGRES_PASSWORD=//p' "$ENV_FILE" 2>/dev/null | tr -d '[:space:]')
[ -n "$PW" ] || { echo "could not read POSTGRES_PASSWORD from $ENV_FILE" >&2; exit 3; }

DOCKER=$(command -v docker 2>/dev/null || true)
if [ -z "$DOCKER" ]; then
  for c in /usr/local/bin/docker /usr/bin/docker; do
    [ -x "$c" ] && DOCKER="$c" && break
  done
fi
[ -n "$DOCKER" ] || { echo "docker binary not found (PATH, /usr/local/bin, /usr/bin)" >&2; exit 4; }

# A FAILED QUERY MUST NOT LOOK LIKE AN EMPTY ANSWER (2026-09-14). Both attempts
# sent stderr to /dev/null and returned whatever they had, so a query with a
# syntax error printed NOTHING under its own section heading -- and nothing,
# under a heading, reads exactly like "asked, and the database holds none."
# That is the failure this whole script exists to prevent, living inside the
# script itself: it was caught the first time the new instances mode ran and
# printed an empty ---INSTANCES--- block. A query that did not run now says so.
psql_q() {
  local out err rc
  err=$(mktemp)
  out=$("$DOCKER" exec -e PGPASSWORD="$PW" supabase-db psql -h 127.0.0.1 -U supabase_admin -d postgres -t -A -c "$1" 2>"$err")
  rc=$?
  if [ "$rc" -ne 0 ]; then
    out=$(sudo -n "$DOCKER" exec -e PGPASSWORD="$PW" supabase-db psql -h 127.0.0.1 -U supabase_admin -d postgres -t -A -c "$1" 2>"$err")
    rc=$?
  fi
  if [ "$rc" -ne 0 ]; then
    echo "---QUERY-FAILED--- $(head -c 400 "$err" | tr '\n' ' ')"
    rm -f "$err"
    return 1
  fi
  rm -f "$err"
  printf '%s\n' "$out"
}

if [ "$MODE" = "feedback" ]; then
  # Content columns ONLY. No screenshot, no screenshots — not filtered out
  # later, never selected in the first place.
  echo "---ROWS---"
  psql_q "SELECT coalesce(json_agg(t ORDER BY t.submitted_at DESC), '[]'::json)::text FROM (
            SELECT submitted_at, display_name, app_version, which_tab,
                   feedback_text, sentiment, triage_status,
                   has_screenshot, screenshot_count
              FROM public.feedback
             WHERE coalesce(is_confidential, false) = false
               AND submitted_at >= now() - (${DAYS} || ' days')::interval
             ORDER BY submitted_at DESC
             LIMIT 200) t"
  echo "---COUNTS---"
  psql_q "SELECT 'total='||count(*)||
                 ' window='||count(*) FILTER (WHERE submitted_at >= now() - (${DAYS} || ' days')::interval)||
                 ' confidential_withheld='||count(*) FILTER (WHERE coalesce(is_confidential,false))||
                 ' newest='||coalesce(max(submitted_at)::text,'none')
            FROM public.feedback"
elif [ "$MODE" = "intake" ]; then
  # INTAKE CENSUS (DR-0625): every non-confidential feedback row, and every
  # door_feedback row when that table exists, handed to the RUNNER as one JSON
  # document between markers. The runner categorizes them with the app's own
  # module (scripts/intake-census.mjs) and prints counts only; these raw rows
  # are cut out of the output before anything is printed (see INTAKE below).
  echo "---INTAKE-JSON-BEGIN---"
  psql_q "SELECT json_build_object(
            'feedback', (SELECT coalesce(json_agg(t ORDER BY t.submitted_at DESC), '[]'::json) FROM (
               SELECT id, submitted_at, which_tab, feedback_text, triage_status, triage_notes,
                      has_screenshot, screenshot_count
                 FROM public.feedback
                WHERE coalesce(is_confidential, false) = false) t),
            'door', CASE WHEN to_regclass('public.door_feedback') IS NULL THEN '[]'::json
                         ELSE (SELECT coalesce(json_agg(d), '[]'::json) FROM (SELECT id, body, status, created_at FROM public.door_feedback) d) END
          )::text"
  echo "---INTAKE-JSON-END---"
elif [ "$MODE" = "dm_keys" ]; then
  # WHICH DEVICE CAN READ A SEALED MESSAGE (2026-10-01). Darrell: "sometimes I
  # can see it and others not on the same device... I actually want it to work
  # on multiple devices." dm_public_keys (0118) holds ONE public key per
  # account, and every device that opens Messages publishes its own freshly
  # generated key over it -- so a message is sealed to whichever device
  # published last, and the readable window flips with each device. This mode
  # reads the evidence of that: per account, when its published key last
  # changed, beside how many sealed messages each pair exchanged per day.
  # Public keys are public and are still NOT printed (a fingerprint is enough
  # to see a change); no message body is ever selected; accounts are shown as
  # the first 8 characters of their id.
  echo "---DM-KEYS---"
  psql_q "SELECT coalesce(json_agg(k ORDER BY k.updated_at DESC), '[]'::json)::text FROM (
            SELECT left(user_id::text, 8) AS who,
                   updated_at,
                   left(md5(public_jwk::text), 10) AS key_fp
              FROM public.dm_public_keys) k"
  echo "---DM-SEALED-BY-DAY---"
  psql_q "SELECT coalesce(json_agg(d ORDER BY d.day DESC), '[]'::json)::text FROM (
            SELECT date_trunc('day', created_at)::date AS day,
                   left(sender_user_id::text, 8) AS from_who,
                   left(recipient_user_id::text, 8) AS to_who,
                   count(*) FILTER (WHERE body LIKE 'e2e:v1:%') AS sealed,
                   count(*) FILTER (WHERE body NOT LIKE 'e2e:%') AS plain,
                   max(created_at) AS last_at
              FROM public.direct_messages
             WHERE created_at >= now() - (${DAYS} || ' days')::interval
             GROUP BY 1, 2, 3) d"
elif [ "$MODE" = "waiting" ]; then
  # HOW MANY WAIT, AND WHAT THE HOMES TABLE ASKS FOR (DR-2333). Counts and rules; no words, no names.
  echo "---WAITING---"
  psql_q "SELECT 'lessons waiting: ' || count(*) || ', oldest ' || coalesce(min(created_at)::date::text, 'none') || ', newest ' || coalesce(max(created_at)::date::text, 'none')
            || ', by a member: ' || count(*) FILTER (WHERE lower(coalesce((SELECT u.email FROM auth.users u WHERE u.id = a.created_by), '')) <> ALL (public.lesson_governor_emails()) AND a.created_by IS NOT NULL)
            FROM agent_inbox a WHERE a.tags @> '[\"lesson\"]'::jsonb AND NOT (a.tags ?| array['lesson-approved', 'lesson-declined', 'voice-failed'])"
  psql_q "SELECT 'rentals.' || column_name || ' may be empty: ' || is_nullable || ', starts as: ' || coalesce(column_default, 'nothing') FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'rentals' AND column_name IN ('monthly_rent', 'property_type')"
elif [ "$MODE" = "academy" ]; then
  # IS THE ACADEMY READY (DR-2480). Counts, product ids and prices only: no lesson words, no answers, no person.
  echo "---ACADEMY-CONTENT---"
  psql_q "SELECT 'lessons published='||count(*) FILTER (WHERE status='published')||' draft='||count(*) FILTER (WHERE status<>'published')||' free='||count(*) FILTER (WHERE free_preview) FROM public.academy_lessons"
  psql_q "SELECT 'course '||course_id||': published='||count(*) FILTER (WHERE status='published')||' without_text='||count(*) FILTER (WHERE btrim(body)='') FROM public.academy_lessons GROUP BY course_id ORDER BY course_id"
  psql_q "SELECT 'quizzes published='||count(*) FILTER (WHERE status='published')||' draft='||count(*) FILTER (WHERE status<>'published')||' lessons_with_two='||(SELECT count(*) FROM (SELECT lesson_id FROM public.academy_quizzes WHERE status='published' GROUP BY lesson_id HAVING count(*)>1) d) FROM public.academy_quizzes"
  psql_q "SELECT 'questions in published quizzes='||count(*)||' without_an_answer='||count(*) FILTER (WHERE k.question_id IS NULL) FROM public.academy_quiz_questions x JOIN public.academy_quizzes z ON z.id=x.quiz_id AND z.status='published' LEFT JOIN public.academy_quiz_keys k ON k.question_id=x.id"
  echo "---ACADEMY-STORE---"
  psql_q "SELECT 'product '||p.id||': price='||p.price_cents||' '||p.status||' files='||(SELECT count(*) FROM public.academy_product_files f WHERE f.product_id=p.id) FROM public.academy_products p ORDER BY p.id"
  psql_q "SELECT 'recordings='||count(*) FROM public.academy_media"
  echo "---ACADEMY-LAUNCH-RULES---"
  psql_q "SELECT 'file rule requires a download record: '||count(*) FROM pg_policies WHERE schemaname='storage' AND policyname='academy_product_object_read' AND qual LIKE '%academy_downloads%'"
  psql_q "SELECT 'corrected lesson '||l.id||': lines='||count(*)||' table='||count(*) FILTER (WHERE t.line LIKE '|%') FROM public.academy_lessons l, regexp_split_to_table(btrim(l.body), chr(10)) AS t(line) WHERE l.id IN ('financial-freedom-c3-4','financial-freedom-c3-8','financial-freedom-c4-8','financial-freedom-c6-3','financial-freedom-c7-5','financial-freedom-c7-6','homeowner-c8-4','homeowner-c8-5','homeowner-c9-2','homeowner-c9-3','homeowner-c9-5','investor-c10-3','investor-c10-6','investor-c12-2','empire-c18-6','empire-c21-1','empire-c22-1','empire-c23-1','legacy-c25-2','legacy-c25-4') GROUP BY l.id ORDER BY l.id"
  psql_q "SELECT 'students='||count(*)||' proved='||count(verified_email)||' downloads='||(SELECT count(*) FROM public.academy_downloads) FROM public.academy_customers"
  echo "---ACADEMY-TEST-PURCHASES---"
  psql_q "SELECT 'test orders: '||coalesce(string_agg(status||'='||n, ' '), 'none') FROM (SELECT status, count(*) n FROM public.academy_orders WHERE test GROUP BY status) t"
  psql_q "SELECT 'access given by a purchase='||count(*) FILTER (WHERE source='purchase')||' certificates='||(SELECT count(*) FROM public.academy_certificates) FROM public.academy_entitlements"
elif [ "$MODE" = "reading" ]; then
  # WHOSE READING IS ON THE RECORD (DR-2399). Counts per reader, never a name, an
  # email, an id or a lesson: enough to say whether a reader's lessons reached
  # the record, on which day last, and at which level.
  psql_q "SELECT 'reader '||row_number() OVER (ORDER BY count(*) DESC)||': lessons='||count(*)
                 ||' finished='||count(r.completed_at)||' tested='||count(r.quiz_at)
                 ||' kids='||count(*) FILTER (WHERE r.age_band IN ('child','kids','little','youth'))
                 ||' teen='||count(*) FILTER (WHERE r.age_band = 'teen')
                 ||' adult='||count(*) FILTER (WHERE r.age_band = 'adult')
                 ||' last7='||count(*) FILTER (WHERE r.updated_at > now() - interval '7 days')
                 ||' last='||max(r.updated_at)::date
                 ||' governor='||bool_or(lower(u.email) = ANY (public.lesson_governor_emails()))
            FROM public.learner_lesson_records r JOIN auth.users u ON u.id = r.user_id
           GROUP BY r.user_id ORDER BY count(*) DESC LIMIT 40;"
elif [ "$MODE" = "asked" ]; then
  # WHAT THE OWNER SAID TO BUILD, AND THE WHOLE TALK (DR-2548). For the builder, always locked. First in line first.
  echo "---ASKED---"
  psql_q "SELECT w.key||' | '||w.id||' | '||f.triage_status||' | asked '||f.submitted_at::date||' | '||coalesce(f.which_tab,'')||chr(10)||f.feedback_text
      ||coalesce((SELECT string_agg(chr(10)||'  '||t.who||' ('||t.kind||', '||to_char(t.at AT TIME ZONE 'America/Chicago','MM-DD HH24:MI')||'): '||t.words, '' ORDER BY t.at) FROM public.request_talk t WHERE t.feedback_id = f.id), '')
      FROM public.waiting_lines() w JOIN public.feedback f ON f.id = w.id WHERE w.key IN ('do-right-away','asked-not-answered','requests-approved-not-built') ORDER BY (w.key = 'do-right-away') DESC, (w.key = 'asked-not-answered') DESC, w.at"
elif [ "$MODE" = "orders" ]; then
  # The church's orders of service and what was done to them, newest first. Always locked: people are named in them.
  echo "---ORDERS---"
  psql_q "SELECT p.id||' | '||p.service_date||' | '||p.service_type||' | slot='||coalesce(p.service_slot,'')||' | '||coalesce(p.start_time,'')||' | '||coalesce(p.status,'')||' | '||coalesce(p.title,'(no title)')||' | '||coalesce(p.theme,'')||' | lines='||(SELECT count(*) FROM public.church_service_segments g WHERE g.program_id=p.id)||' | made='||to_char(p.created_at AT TIME ZONE 'America/Chicago','MM-DD HH24:MI')||' changed='||coalesce(to_char(p.updated_at AT TIME ZONE 'America/Chicago','MM-DD HH24:MI'),'never')||' | '||i.slug
      FROM public.church_service_programs p JOIN public.instances i ON i.id=p.instance_id ORDER BY p.service_date DESC"
  echo "---CHANGES---"
  psql_q "SELECT to_char(c.created_at AT TIME ZONE 'America/Chicago','MM-DD HH24:MI:SS')||' | '||coalesce(c.actor_name,'')||' | '||coalesce(c.action,'')||' | '||coalesce(c.summary,'')||' | '||coalesce(c.program_id::text,'') FROM public.church_service_program_changes c ORDER BY c.created_at DESC LIMIT 60"
elif [ "$MODE" = "prints" ]; then
  # A FINGERPRINT OF EVERY RULE IN THE DATABASE THE APP READS (names and marks only, nobody's words), so it can be held beside what
  # the files say it should be: scripts/database-as-written.mjs. On 2026-12-30 nothing could answer "is it all there, and is it the newest?"
  echo "---PRINTS---"
  psql_q "SELECT p.proname||'/'||p.pronargs||'='||left(md5(p.prosrc),7) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace JOIN pg_language l ON l.oid=p.prolang WHERE n.nspname='public' AND l.lanname IN ('sql','plpgsql') ORDER BY 1"
  psql_q "SELECT 'policy:'||tablename||'.'||policyname||'='||left(md5(coalesce(qual,'')||'~'||coalesce(with_check,'')||cmd||array_to_string(roles,',')),7) FROM pg_policies WHERE schemaname='public' ORDER BY 1"
  psql_q "SELECT 'trigger:'||c.relname||'.'||t.tgname||'='||left(md5(pg_get_triggerdef(t.oid)),7) FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid JOIN pg_namespace n ON n.oid=c.relnamespace WHERE NOT t.tgisinternal AND n.nspname='public' ORDER BY 1"
elif [ "$MODE" = "open" ]; then
  # EVERY WORD A PERSON SENT THAT HAS NO OUTCOME YET (DR-0625), without the signals the app sends by itself. Always locked.
  echo "---OPEN---"
  psql_q "SELECT coalesce(f.triage_status,'-')||' | '||coalesce(f.intake_category,'-')||' | '||f.id||' | '||f.submitted_at::date||' | '||coalesce(f.which_tab,'')||' | '||coalesce(f.display_name,'')||' | '||coalesce(i.slug,'')||chr(10)
      ||left(split_part(f.feedback_text,'THE RESEARCH (unverified)',1),1800)||coalesce(chr(10)||'  NOTES: '||left(f.triage_notes,400),'')||coalesce(chr(10)||'  OUTCOME: '||left(f.outcome_note,400),'')
      FROM public.feedback f LEFT JOIN public.instances i ON i.id = f.instance_id
      WHERE coalesce(f.triage_status,'new') NOT IN ('fixed','declined') AND f.feedback_text !~ '^\[(Learn engagement|[a-z-]+ signal)' AND coalesce(f.is_confidential,false) = false ORDER BY f.submitted_at"
  echo "---BY-STATE---"
  psql_q "SELECT coalesce(triage_status,'-')||' | '||coalesce(intake_category,'-')||' | '||(feedback_text ~ '^\[')::text||' | '||count(*) FROM public.feedback GROUP BY 1,triage_status,intake_category,(feedback_text ~ '^\[') ORDER BY 1"
  echo "---LESSONS-ASKED---"
  psql_q "SELECT w.key||' | '||w.id||' | '||w.at::date FROM public.waiting_lines() w WHERE w.key LIKE 'lesson%' OR w.key LIKE 'research%' ORDER BY w.at"
elif [ "$MODE" = "homes" ]; then
  # What happened between each home and us, in order (DR-2497). Always locked. Central time.
  echo "---HOMES---"
  psql_q "SELECT coalesce(r.property_label,r.rental_ref)||' | '||coalesce(r.tenant_name,'')||' | '||r.status||' | written_down='||to_char(r.created_at AT TIME ZONE 'America/Chicago','MM-DD HH24:MI')||' connected='||(r.tenant_user_id IS NOT NULL)
      ||' cell='||(coalesce(r.tenant_phone,'')<>'')||' email='||(coalesce(r.tenant_email,'')<>'')
      ||' | invites: '||coalesce((SELECT string_agg(i.role_label||' made '||to_char(i.created_at AT TIME ZONE 'America/Chicago','MM-DD HH24:MI')||CASE WHEN i.revoked THEN ' taken-away' WHEN i.claimed_at IS NULL THEN ' not-taken-up' ELSE ' taken-up '||to_char(i.claimed_at AT TIME ZONE 'America/Chicago','MM-DD HH24:MI') END||' account='||(public.account_at(i.email) IS NOT NULL), ', ' ORDER BY i.created_at) FROM public.property_access_invites i WHERE i.tenancy_id=r.id),'none')
      ||' | messages: '||coalesce((SELECT string_agg(m.from_role||CASE WHEN m.sender_user_id IS NULL THEN '(app)' ELSE '' END||' '||to_char(m.sent_at AT TIME ZONE 'America/Chicago','MM-DD HH24:MI')||' rang='||coalesce((SELECT string_agg(p.success_count||'/'||p.device_count,'+') FROM public.push_sends p WHERE p.dedupe_key LIKE 'home:'||m.id||':%'),'nobody'), ', ' ORDER BY m.sent_at) FROM (SELECT * FROM public.tenant_messages x WHERE x.tenancy_id=r.id ORDER BY x.sent_at DESC LIMIT 8) m),'none')
      ||' | forms: '||coalesce((SELECT string_agg(to_char(q.created_at AT TIME ZONE 'America/Chicago','MM-DD HH24:MI')||' '||q.status||' signed_in='||(q.requested_by IS NOT NULL), ', ') FROM public.tenant_portal_requests q JOIN public.rentals h ON h.id=q.rental_id WHERE h.slug=r.rental_ref AND h.instance_id=r.instance_id),'none')
      FROM public.rental_tenancies r WHERE r.status IN ('active','pending') ORDER BY r.created_at"
  echo "---ACCOUNTS-THIS-WEEK---"
  psql_q "SELECT coalesce(public.name_they_gave(u.id),'(no name)')||' | by='||CASE WHEN u.email LIKE '%@phone.poetech.us' THEN 'cell' ELSE 'email' END||' confirmed='||(u.email_confirmed_at IS NOT NULL)||' made='||to_char(u.created_at AT TIME ZONE 'America/Chicago','MM-DD HH24:MI')||' last_sign_in='||coalesce(to_char(u.last_sign_in_at AT TIME ZONE 'America/Chicago','MM-DD HH24:MI'),'never')
      ||' invited_as='||coalesce((SELECT string_agg(DISTINCT i.role_label||CASE WHEN i.tenancy_id IS NULL THEN '(no home)' ELSE '' END||CASE WHEN i.claimed_at IS NULL THEN ' waiting' ELSE ' taken-up' END,',') FROM public.property_access_invites i WHERE lower(i.email)=lower(u.email) OR lower(i.other_email)=lower(u.email) OR i.claimed_by=u.id),'nothing')
      ||' record_by_cell='||coalesce((SELECT string_agg(coalesce(r.property_label,r.rental_ref)||':'||r.status,',') FROM public.rental_tenancies r WHERE public.phone10(r.tenant_phone)=CASE WHEN u.email LIKE '%@phone.poetech.us' THEN public.phone10(split_part(u.email,'@',1)) END),'none')
      ||' by_email='||coalesce((SELECT string_agg(coalesce(r.property_label,r.rental_ref)||':'||r.status,',') FROM public.rental_tenancies r WHERE lower(btrim(r.tenant_email))=lower(u.email)),'none')
      ||' forms='||(SELECT count(*) FROM public.tenant_portal_requests q WHERE q.requested_by=u.id)
      ||' doors='||coalesce((SELECT string_agg(DISTINCT coalesce(e.door,'?'),',') FROM public.usage_events e WHERE e.owner=u.id AND e.at>now()-interval '7 days'),'none')
      FROM auth.users u WHERE u.created_at>now()-interval '7 days' OR u.last_sign_in_at>now()-interval '3 days' ORDER BY u.created_at"
elif [ "$MODE" = "church" ]; then
  # Who belongs to the church app, what each one was given, and what they asked for (DR-2523). Always locked. Central time.
  echo "---CHURCH-PEOPLE---"
  psql_q "SELECT coalesce(m.display_name,public.name_they_gave(u.id),'(no name)')||' | '||m.role||' | by='||CASE WHEN u.email LIKE '%@phone.poetech.us' THEN 'cell' ELSE 'email' END||' last_sign_in='||coalesce(to_char(u.last_sign_in_at AT TIME ZONE 'America/Chicago','MM-DD HH24:MI'),'never')
      ||' | given: '||coalesce((SELECT string_agg(c.capability,',' ORDER BY c.capability) FROM public.member_capabilities c WHERE c.instance_id=m.instance_id AND c.user_id=m.user_id),'none')
      ||' | teams: '||coalesce((SELECT string_agg(DISTINCT t.ministry||':'||coalesce(t.team_role,'')||'/'||coalesce(t.job,''),',') FROM public.ministry_members t WHERE t.instance_id=m.instance_id AND t.user_id=m.user_id),'none')
      FROM public.instance_members m JOIN public.instances i ON i.id=m.instance_id LEFT JOIN auth.users u ON u.id=m.user_id WHERE i.slug='colg' ORDER BY m.role, 1"
  echo "---SIGNED-IN-NOT-IN-THE-CHURCH---"
  psql_q "SELECT coalesce(public.name_they_gave(u.id),'(no name)')||' | by='||CASE WHEN u.email LIKE '%@phone.poetech.us' THEN 'cell' ELSE 'email' END||' made='||to_char(u.created_at AT TIME ZONE 'America/Chicago','MM-DD HH24:MI')||' last_sign_in='||coalesce(to_char(u.last_sign_in_at AT TIME ZONE 'America/Chicago','MM-DD HH24:MI'),'never')||' doors='||coalesce((SELECT string_agg(DISTINCT coalesce(e.door,'?'),',') FROM public.usage_events e WHERE e.owner=u.id),'none')
      FROM auth.users u WHERE NOT EXISTS (SELECT 1 FROM public.instance_members m JOIN public.instances i ON i.id=m.instance_id WHERE i.slug='colg' AND m.user_id=u.id) ORDER BY u.created_at"
  echo "---INVITED---"
  psql_q "SELECT split_part(v.email,'@',2)||' | '||v.role||' | taken_up='||(v.accepted_at IS NOT NULL)||' until='||v.expires_at::date FROM public.instance_invites v JOIN public.instances i ON i.id=v.instance_id WHERE i.slug='colg' ORDER BY v.expires_at"
  echo "---ASKED---"
  psql_q "SELECT to_jsonb(a)-'instance_id' FROM public.access_requests a ORDER BY a.created_at"
elif [ "$MODE" = "accounts" ]; then
  # Probe, look only: the live eye on the house, before it is merged. Sealed.
  T=$(mktemp -d); echo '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' | base64 -d | gunzip > $T/live_eye.py; cd $T; mkdir state
  python3 live_eye.py --selftest; python3 live_eye.py
  python3 - <<'PY'
import live_eye as e, time
for i in range(5):
    t=time.time(); x=e.look_obs(); print("OBS", x, round((time.time()-t)*1000), "ms")
t=time.time(); print("blocked address", e.look_obs(("100.72.5.90",4456)), round(time.time()-t,1))
e.CHANNEL_LIVE="https://www.youtube.com/@SkyNews/live"; print("a channel that is live", e.look_channel())
PY
  rm -rf $T
elif [ "$MODE" = "instances" ]; then
  echo "---INSTANCES---"
  # Each instance, with how many rows of each asked-about table point at it.
  # This is the question a row count cannot answer: rentals held 13 rows while
  # the family-OS sync -- which filters on the FAMILY instance -- could reach
  # none of them, because 0207 moved every door into a landlord instance of its
  # own. On screen that is identical to having no doors.
  # A FIXED set of instance-scoped tables, not the `tables` argument: the point
  # is WHERE the family's own records live, and that set is known. Counts and
  # slugs only -- no row contents, same withholding as tables mode.
  psql_q "SELECT coalesce(json_agg(s ORDER BY s.slug), '[]'::json)::text FROM (
            SELECT i.slug,
                   i.display_name,
                   i.instance_type,
                   (SELECT count(*) FROM public.instance_members m WHERE m.instance_id = i.id) AS members,
                   (SELECT count(*) FROM public.rentals r      WHERE r.instance_id  = i.id) AS rentals,
                   (SELECT count(*) FROM public.transactions t WHERE t.instance_id  = i.id) AS transactions,
                   (SELECT count(*) FROM public.accounts a     WHERE a.instance_id  = i.id) AS accounts,
                   (SELECT count(*) FROM public.entities e     WHERE e.instance_id  = i.id) AS entities,
                   (SELECT count(*) FROM public.leases l       WHERE l.instance_id  = i.id) AS leases,
                   (SELECT count(*) FROM public.renters rn     WHERE rn.instance_id = i.id) AS renters
              FROM public.instances i) s"
  echo "---DEFAULT-INSTANCE-FN---"
  # Which instance the app's own resolver hands a caller. Every family-OS sync
  # filters on this, so it is half of the answer -- the other half is the rows
  # above. Reported as the function's existence + md5, never executed here:
  # running it would join or create an instance as whoever this ssh session is.
  psql_q "SELECT coalesce(string_agg(p.proname||' md5='||md5(p.prosrc), ' '), 'absent')
            FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
           WHERE n.nspname = 'public' AND p.proname = 'join_default_instance'"
  echo "---LEDGER---"
  psql_q "SELECT 'sovereign_replay='||count(*) FROM public._sovereign_replay"
elif [ "$MODE" = "tables" ]; then
  echo "---TABLES---"
  # Does the table EXIST here, is RLS on, and does it carry policies? A table
  # present with RLS off, or on with zero policies, is a different and worse
  # answer than absent -- so all three are reported rather than a bare boolean.
  # No row CONTENTS are read in this mode; a count is not a record.
  #
  # WHY 'rows' IS NOT ENOUGH (added 2026-09-14, after a real data-loss report).
  # Darrell reported his wife's rental doors and tenant information gone. Asked
  # of this database, every tenant table answered 'rows: 0' -- and n_live_tup
  # ALONE CANNOT TELL THE TWO CASES APART:
  #
  #   nothing was ever written here      -> 0 live, 0 inserted, 0 deleted
  #   rows were written, then deleted    -> 0 live, N inserted, N deleted
  #
  # Those are opposite findings. One is a feature that never saved; the other is
  # data loss. Reporting only the live count leaves the question a person asked
  # unanswerable, and an unanswerable question gets answered by guessing -- which
  # is what DR-0076 exists to stop. So the counters come too: ever_inserted,
  # ever_updated, ever_deleted, from the same stats view.
  #
  # Their honest limit, stated because it changes how they are read: these are
  # cumulative counters that a statistics RESET or a fresh replica sets back to
  # zero, and TRUNCATE empties a table without incrementing ever_deleted. So
  # nonzero ever_inserted is PROOF a write reached the table; zero is strong but
  # not absolute evidence that none ever did. stats_reset is reported alongside
  # so nobody reads a reset counter as history (unknown provenance never reads
  # as fact -- DR-0125's freshness rule, one layer down).
  psql_q "SELECT coalesce(json_agg(json_build_object(
                   'name', c.relname,
                   'columns', (SELECT count(*) FROM pg_attribute a
                                WHERE a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped),
                   'rls_enabled', c.relrowsecurity,
                   'policies', (SELECT count(*) FROM pg_policy pol WHERE pol.polrelid = c.oid),
                   'rows', (SELECT n_live_tup FROM pg_stat_user_tables st WHERE st.relid = c.oid),
                   'ever_inserted', (SELECT n_tup_ins FROM pg_stat_user_tables st WHERE st.relid = c.oid),
                   'ever_updated', (SELECT n_tup_upd FROM pg_stat_user_tables st WHERE st.relid = c.oid),
                   'ever_deleted', (SELECT n_tup_del FROM pg_stat_user_tables st WHERE st.relid = c.oid)
                 ) ORDER BY c.relname), '[]'::json)::text
            FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
           WHERE n.nspname = 'public' AND c.relkind = 'r'
             AND c.relname IN (${TABLE_IN})"
  echo "---POLICIES---"
  # WHAT IS ACTUALLY ENFORCED (Darrell, 2026-09-22: "What's enforced?!").
  #
  # The count above said voice_profiles carries ELEVEN policies while migration
  # 0047 creates FOUR, and no other migration in this repo names that table --
  # the two dynamic policy loops (0077, 0082) iterate explicit arrays that
  # exclude it, and there is no catalog-driven loop. A count cannot close that
  # gap. Seven policies existing that the repo does not create is either
  # harmless history or a live rule nobody can read in source control, and the
  # difference matters on a table that holds consent.
  #
  # So the NAMES come back, with the command each one covers, the roles it
  # applies to, and the USING / WITH CHECK expressions -- which is the whole of
  # what a policy enforces. Read-only catalog query; no row contents.
  psql_q "SELECT c.relname || ' | ' || pol.polname
                 || ' | ' || CASE pol.polcmd WHEN 'r' THEN 'SELECT' WHEN 'a' THEN 'INSERT'
                                             WHEN 'w' THEN 'UPDATE' WHEN 'd' THEN 'DELETE'
                                             ELSE 'ALL' END
                 || ' | roles=' || coalesce((SELECT string_agg(r.rolname, ',' ORDER BY r.rolname)
                                               FROM pg_roles r WHERE r.oid = ANY(pol.polroles)), 'public')
                 || ' | using=' || coalesce(pg_get_expr(pol.polqual, pol.polrelid), '-')
                 || ' | check=' || coalesce(pg_get_expr(pol.polwithcheck, pol.polrelid), '-')
            FROM pg_policy pol
            JOIN pg_class c ON c.oid = pol.polrelid
            JOIN pg_namespace n ON n.oid = c.relnamespace
           WHERE n.nspname = 'public' AND c.relname IN (${TABLE_IN})
           ORDER BY c.relname, pol.polname"
  echo "---GRANTS---"
  # RLS gates ROWS; a GRANT is what reaches the table at all, and the two fail
  # in completely different ways. This is also the open question from the same
  # day: nas-health's UUID census hit 'permission denied for table
  # voice_profiles' as supabase_admin while the catalog read fine, which is the
  # signature of a missing table-level grant rather than a policy refusal.
  psql_q "SELECT table_name || ' | ' || grantee || ' | ' || string_agg(privilege_type, ',' ORDER BY privilege_type)
            FROM information_schema.role_table_grants
           WHERE table_schema = 'public' AND table_name IN (${TABLE_IN})
           GROUP BY table_name, grantee
           ORDER BY table_name, grantee"
  echo "---MISSING---"
  # Names the caller asked about that this database does not have. Silence would
  # otherwise read as "fine" -- the exact failure this mode exists to prevent.
  psql_q "SELECT coalesce(string_agg(w.name, ' '), 'none')
            FROM (SELECT unnest(ARRAY[${TABLE_IN}]) AS name) w
           WHERE NOT EXISTS (
             SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
              WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relname = w.name)"
  echo "---STATS-RESET---"
  # When these counters last started from zero. 'never' means they are the full
  # history of the database; a date means ever_inserted counts only since then.
  psql_q "SELECT coalesce(max(stats_reset)::text, 'never') FROM pg_stat_database WHERE datname = current_database()"
  echo "---LEDGER---"
  psql_q "SELECT 'sovereign_replay='||count(*) FROM public._sovereign_replay"
else
  echo "---DEFINITIONS---"
  # 'source_md5' is the drift check: identical md5 on hosted and sovereign
  # proves the two definitions are byte-identical (DR-0374). 'missing' names a
  # function the caller asked about that this database does not have at all --
  # silence would otherwise read as "fine".
  psql_q "SELECT coalesce(json_agg(json_build_object(
                   'name', p.proname,
                   'result', pg_get_function_result(p.oid),
                   'source_md5', md5(p.prosrc)) ORDER BY p.proname), '[]'::json)::text
            FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
           WHERE n.nspname = 'public'
             AND p.proname IN (${FUNC_IN})"
  echo "---MISSING---"
  psql_q "SELECT coalesce(string_agg(w.name, ' '), 'none')
            FROM (SELECT unnest(ARRAY[${FUNC_IN}]) AS name) w
           WHERE NOT EXISTS (
             SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
              WHERE n.nspname = 'public' AND p.proname = w.name)"
  echo "---LEDGER---"
  psql_q "SELECT 'sovereign_replay='||count(*) FROM public._sovereign_replay"
fi
REMOTE

OUT="$($SSH "NAS_ENV='$NAS_ENV' MODE='$MODE' DAYS='$DAYS' FUNC_IN=\"$FUNC_IN\" TABLE_IN=\"$TABLE_IN\" bash -s" < "$REMOTE_SCRIPT" 2>&1)"
RC=$?
rm -f "$REMOTE_SCRIPT"
if [ -n "$SEAL" ]; then
  sealed "$OUT" || exit 4
  echo "Read ($MODE), locked for the one who asked. rc=$RC"
  exit "$RC"
fi

if [ $RC -ne 0 ]; then
  say "## Sovereign read - FAILED"
  say ""
  say '```'
  say "$OUT"
  say '```'
  echo "::error::the sovereign read failed (rc=$RC)"
  exit "$RC"
fi

# INTAKE: the rows above are data for the census, never for the log. Cut them
# out, categorize them here on the runner, and print the census in their place.
if [ "$MODE" = "intake" ]; then
  ROWS_FILE="$(mktemp)"
  printf '%s\n' "$OUT" | sed -n '/^---INTAKE-JSON-BEGIN---$/,/^---INTAKE-JSON-END---$/p' | sed '1d;$d' > "$ROWS_FILE"
  if ! grep -q '^{' "$ROWS_FILE"; then
    rm -f "$ROWS_FILE"
    say "## Sovereign read - intake FAILED"
    say ""
    say "The rows did not come back as one JSON document, so nothing is counted (DR-0076)."
    say '```'
    say "$(printf '%s\n' "$OUT" | grep -v '^{' | head -20)"
    say '```'
    echo "::error::intake rows unreadable"
    exit 4
  fi
  CENSUS="$(node "$(dirname "$0")/intake-census.mjs" "$ROWS_FILE" 2>&1)"
  CRC=$?
  rm -f "$ROWS_FILE"
  OUT="$(printf '%s\n' "$OUT" | sed '/^---INTAKE-JSON-BEGIN---$/,/^---INTAKE-JSON-END---$/d')
---INTAKE-CENSUS---
$CENSUS"
  if [ $CRC -ne 0 ]; then echo "::error::the intake census failed (rc=$CRC)"; fi
fi

# MASKING, on the runner, over everything about to be printed. Same convention
# as nas-health.yml:501, widened to phone-shaped runs. A person writing feedback
# did not agree to have their address or number read into a CI log.
MASKED="$(printf '%s' "$OUT" \
  | sed -E 's/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/<email masked>/g' \
  | sed -E '/^SEALED-/!s/(\+?1[ .-]?)?\(?[0-9]{3}\)?[ .-]?[0-9]{3}[ .-]?[0-9]{4}/<phone masked>/g')" # locked text holds digits by chance

say "## Sovereign read - $MODE ($(date -u +%Y-%m-%dT%H:%M:%SZ))"
say ""
say "Read from the database the APP reads, not the hosted project."
say ""
say '```'
say "$MASKED"
say '```'
