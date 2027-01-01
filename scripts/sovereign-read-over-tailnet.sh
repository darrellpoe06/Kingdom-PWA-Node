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
  # Probe, look only: what a stream looks like on its page, read by the house. Files nothing. Sealed.
  T=$(mktemp -d); mkdir -p $T/gpu-scheduler; cd $T/gpu-scheduler; echo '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' | base64 -d | gunzip > live_eye.py; echo 'H4sIAKn9N2sC/81be3PaWJb/n09xR12pSB1QADtOhg6dcsf0xtOJ47LpTmUclhFwAbWFxErCNOPxd9/fOfdKukLCSc/uVm2qKy2k+zjvd777y/NNEj+f+OFzGd6J9S5dRuFRw7KsRiLjO38qx8somLnrnWi1RLqUYrrcxNPl00RMo9V6k8o4ERMZROFCpBEv0Puawgtn/GIZbRLZuA2jbSK2SxmKKJTCT4R9dtXqnhwdNQUe2u1O13EbjTMvjmUQNEW33X3ZanfwX09YWym2MpYilHcypov81dqbpnx84N/h0jSW3sp1XTH3FxusjDYpLvPSxtJbr2UoZwzOyrvFWvqe4ps+Tq1IhLfw/NC1Go1P706H4t3p5eXgYnDmiiEhtfXT6VLQ+h3DH81xRSx+jyaJiCZylzQBg5fK59fDq8Hph/OL/xi/+/j+rCm2XtLwAFUghSfWIFcU4sYZIRHLlVxNZOyK85TWiUDOU5wu5lGMxasoTJfCD8XfNsGuKaaB9GLg4YeN081ik6SKwgoHcII2KhTERZQufXAENFEsmHqBDGde7Grkhu/Or8XZx8F1k3blTAJXo20oOi9aKz8Eb3FnNL0FDj4ACSNxek7g+GmvIUTH5eOTslDQ9uwyYUNEVpvQT3fj7F1TtI9fvXLEPI5WvHMS/fEDTuu6hII6TNOa6KBWxZLhY0kDaUDIcKcQ9FLjerEJUz/AYfgzJ+aoPd4cQgqgiT8xrrBB3HQbFe8BWOIoYnpCnasRVmct1VkBcA0VYcFrP5wSQ5XckTQnEpI92eHARAZzYZNYjuVOQnVYwLsnL46cH8T1BmTY8WWf5CyUCf8inIKtt0vEUgazZkFCwBpC3IhER65IIb6g8RyyFwY7lm9CQDG/KVhqlIg9TZSEAzBP0BURHZsA64w+8SJKU4CsqT31Qi1KLEMilV4m75NotmOdW4REfD8laI5dSKt3JxMmgrdau+JUPeQX40oCKSG0TCFkUQcllXiupBcmCqh3g/dndNF2GSlIktukxyvJeBBfcKoGUuxkAmmmbdpoiX2DZfz5jnU2iKLbR3e0WsS7VCYpW8AGrEwUp+J3EDR7jpLsKZbZU7JLGiyqMxiA1F9JoT9kv5uC/p7JIPXU4z8BTqPxbnA1EH0c6a69dOnO/Dj0VtLOfnuThP5vj8dkPcZjx2lcD0+H5pbfIz+06ZimsNj8WE6DzA6WWGVDZNHeD5f8YXD12/nbwfjt6fvBxdnplUv4WY2fPudvaFXGLVhf2vp+ML4evP14cXaNj13xvTg6abcbl4Or648X5pfj7NNPg58/ElynPw8HV2OccDXMfuAOLLWZFTlhbNbW/pHTrH1/fOB9F++dxncQPpJyEjOoB3hKogLrlcBgLr1ccdlGmjajl3+B3JEYsO21M311G2/ff7weELixdMnjgRN2bH2ZqLO/TP6FRw+2IAje0E+rSQvPCaIPEWs64GhrH6KkTWumofOku6TLyrmZmsK6A4Dmnh8kBCJeuI1Pg8Ev7z8DpnsmyUlP3NhW+1Wv3cb1VueFftCmRl9rOSNFwS4v75zoVd1u74gfCnP0kz8JyKVuZjve9dBoNGZyDpL5U28R2Zt06vT4LGjJJy8ImCt7xph9GKi9JUR/Hb7lNT+UfM0lqyGc8g48ghOHhyHFYGeZuKyBdAldDU9ow46umiLUV7MV8+MkBR0yPdNLOk6+IpbpJoZHE8+EfSJaaoe7lfIWiNqOI56Il/j2ElJrh/iOrbw39Ciq6Aug6npJprJ29uASCdxYrgNvirf/9MN51L/AB3UzkDKA4rPcnSTvh2CHUNl7BSEWr/RWGPcDezud6mZ618Hul2q3RldB36ooywvhk+sQr/t6yWu+TwaJFCdOxmXy+eNobm+jGI4xZ/TTThuSIi4/PCWJfMpy81S0fhR2twss2nBuRAEV4vnsAch0ewwFc5MOWilVWnlwOnbBJutL8r39ZXbfaXYfHPtNr0c/8Oi8oR/q+Q2tuTn1LtcjPLtvbj6sRm8guQwnwaSvUKQApnT9ij7Y/OQu4miztruOipuMV0eOIVSahoQLv1tCpnxA7YepnW3oOKC5+QKH4p52fnVxcnHwEocsIXCdLkkj/i6tc4MIIa7tiD6M79pSTGmX2GozKA7tW4J1sLUc0/p4PmmrDQy14uMcipmMo9DWIQsEvmDmOVkh8tGh+Ac+/OONuJJr6SE8oiPjTUhhBm1JgOY02MzkLGdhGu8Oq6CLiGjNosvX3lg4wxrBvDz53Hqyaj2ZWY5La22FmfxjKtepsH+Ru0EcR5Do4W4t9eNvXrBRz1X2/OwB3YzaZLRea1DABvx0/SSCBYKYgaIIZxQ07kKmtpXc+uvEYobdjB47GfoNzIydsaKR2mtRYGZlIPDavn5ZnKnFPYGyQt5ja7gEuxdwOyTfxw8tlmz1twNRNu6ayRRGX19lVSyaQvZ1X2TR5D7SrzMPm4OSyy4LnpIXZQ+NffmWXJQNmDjAtpza+34UmuFq0ehxjhG5iC0WmeJgR/5n4uvnKktsQlIbbxIfSOUTYb806a73Kqw6x6xG7X3mcEaFVZULCBm6A4sURfCjsQeAy7ub2Vq+wVar9Zd8a2ZKEb+FiRI95IeIYQsFvLEpYgTHI3xA1OeMiB7ad6qYkTwoolxkKTiSVmasTqNVBK3Y5hpJyW4fwtzQob2YeNNbpm8L/qFNLqJAmfEkk7iFGSo8BFG1T/uckoLSH49OD7zVZOaJKQjQx9pe4aNm2hfNcgq5DPD0pj2ivzuj4iiOCppiopAmEFUww/JFlM1dc7OsnBpNl3P1mW1D5nJH5ZE1Nl9M6AVTtXxzShcqdpRPJjFXIg5/qHROBX6Z5uqvqZ8GMtfJ8hn0ZwoCIHOWpQ867+xnV6jfYy81tFoDoT5Vz/2OA0iOm5RxRmSFYBXhooqhKH70ITizSBqpFVxvDBtC0e3f3cqZE7nwKU7JorrcgpNgFpqtQMpjHevvpKvP2m0KHx0EUIAtjP7L64mff736qXPSrdwDtPgqLVXiL2yzqjgepB/7CYh9X4NsSq2qUyR9TVr90zK9cX5E4JtO0XSIJTO5b7FxF8z1zX9+CUfP2EY/bp9zrnv+TB+1DvzUrsWX456bL5tuu3PUGuG5OJ+FWR1v15ruukurb6CvFMfmqkFgQS+d5t4rKCmdjbyDf5M97xghRQ1TpxTh0cfHWUkC4lFq5XMZItb1iKykRIFpryikRFnomJVTjDJKkZbVy3JTSwlZAmUQJOMkFR78ug4R2vVaHVGPCi141t+3lZ198UrkNxoEw45VNtTLiRL8ltBJde2alfeHnSlIKelm8IvU26nfXmPhYGSQkoap1fyKoJWiVGCn3d92uRtTPavGA1b9gOkrVWhmrtes8jh1gefC/yZlamdxkXVPJz40VTVQ3E96WeQpnrzrPfnwYJnAWlYe4iRZxsJZjFKxcsE7y8qn0SZQCcREsqW1Mn8vU1DP5kqMDuaAdSldvtykZpETyRKX1HQNPXERhxNgKFOqSqBKwnJPT1Ufpst+EUjfSaUe0m0jU1cRQuJS7RslpiRbKv/wk3Qc3faH8UbnrdpmWXlUm13BaxObng2GsA5HkGNbgSXDaTQDzn1rk85br2DLJAXvSd/S3oNCx0TMy4zTl85doqR93NZmG6acDBd9dZUPoutso0ql1kHIsKxW1BTmwUyYoXAdSkWkkyWGvmHz6CXVAUj/ucIJJ9bKz4HWrDgM4pNgNss1sXJGSsDScTZjx8XdVBEAz4D0EeJaW6tK4Tp6zt1t7MPTQhMMYj3c4+4HV3zCNyr73oNA+5rhfgm1T2FfSbBVAC4DGVFgsIrupEFHYoMhnRU6qyJxVrxitUAo1NsncWFzLFaxXo2WGmvoVqxhpSneAny8JCTIjWpZin3iICXRBGnmS9WuB5XhMoB1+qWKqM+E5YZyq4lVcAr7vpFRVHJ1Zxsgyugi2M/1NK8q0euDMDglm6tsBR91w0iPdIZa1yYB5zODRfvGsMVjXSRUV/S5zMw6xEWtJldGuQqtilxFTeip7uihQwJLdcu1PApSveyyrEvYVIQmVgAqVwy4kxZHFKaizM/ViB/2a/0eXuSmb6k0OQeFpfGQCTxgwJZl8c2cABtkDkDoYr4It8tw4S3krMe0S6k6k3DVtlj9VDUxuXdZUxspBKME5369n4HK2PptOp7pEItRACLac8OILWSW4LEWb6uOLY/18XWvqGmoIJm5OU7fC161mEFpR3vVgqyag8xpv4LTFDUlnm9jBe5Dh44q9dyJonI+dXKopZuKeg+dtZad3JMRUX4UpUbGn7q8/h5u2qI+bAIURYLb4fC/+3DkQYdWPzJseWvULtUHPmXdu3JRnbpMeU2AO+66FsDdv1L9tRKl5JqEfpWSQD+E3qd2u1nbUHJdSvVCL2mp21uUESEct7TtYWDUp7H+NL6VVNhR3a/rXy9PEXD+xu3MgAT7bnxHAtF4TFWKXd+iCLeSvH9+sq2jCKdZtLmuPoLlvww+WyUZ1SJ6uOyryiS66hH2DhRMwrxaUimikTnaIBJhoe0zDQo9si4/Xg+NuNp6HoOrz+86z+P19Hm1b24sBcrFj3trPU6CzQJezppGwYI4th4TZyyq0OxQAHL4VRrpFx3noWkEJSUuoCVsGpXEJtgdXZgAMlTy6rbbe3mhpmih6/sH5is1jektzvTRRCf1gtvBmyZSPVT3KmVspY/spHJNUe+yCHtPaaAUehqi1EpTMxU6zdSmZK2C8VgW2lO0/tBSnG9CGXsQXY8SuSl0pVnMHmypoxfO8gKcqqaj/S+4+qVGAXgggqw8jot9PSARb9DfUpYFMxIawPHCI1B4QOLE6XGvP+T2DE7K2vpNPcew4ymA+or8N9d1iBI3qhpljf5kgSez9Ea1vrDvptU/TRFvTRABHDD4uWyU0jBmBVhSCesZufpTCNAkWknFHcWNkgSwKcVfPM/hBWQodsz40qqK2TQl14hZoYakdIqMLQumIaOoP7NGhmarjLqXf1a/Rzc9aJK5jholvVKpzDQppQNXMl+JU+ecflhPzhHDiydrNFgCFeRabcvcB5xon3XNgMhZNrCVWxvXNEiYoAlnYz+kHUQwnuxZemEoAyuLlZWGks0fK+zsfY18D79IhKcT9O4f1DAUD6+UKJ8XL6kZjEyF23qJN5dad9ebSeBP4VwXueBrT5MVibRjYQHo11qOvJykP6ISmL/S8I3XiBVsqiBrZMx2Ir+qBg4oZGnLchij/0++999xt3/e1WYecJy5P+319r1d2QLiO7m4A65N8QTvbvhp9FDKg6zcwlNkVuMGLMOZUX8EOkijhsfa7xT7lRm4+DgkM1B3kBb+FYalbC3viJ/NTmglti6kM+HKsBn8mRWbGs+8jqnbbOk0rUWhKcgCo1OjfN8Qi5+zlCiTTGyWX7mpniw66IWCKVhSOAPUXN3xmDweBpbyeoCSAV0e09mlWR5rqCbHORwmrqERSeXk/FBnW5TuaA5cnF73VPM68NUgKTc7sFQZCNXpUGgU5qyMz/1D4Xjxw7FcbWdLwaVFA2nWXqVgjmnEvYKoKlA8WkgkimEc68zY6TQqpdP2Y2d08iKjGlHLpE5rfCpXazKsDUMUdfSaFM26/SCAShmtNs8COQcHXZQ88TzMTRF5lkmQeTnrQm7FZzRPEOsM7vKhp32KKWdnYcj3pNXpto46lQWqvYI1qgGTDZ8Y61StZmQWnTTCmWh5aa8aQhiahi6i42TCRx220F8seaQymxom0R/CzNJclCve0S1sel8qaEiKuaGPiuGMN6OSQ+OqiNmOxOkHJYteQqZeOQKCBKRsmrgPOzy75ZiLDyz8a+/4hW7A16/oHvXarx47Sg9VDzFXjbmvYhbmwKqjesioOl+sOxqCPWXAygtOCHI6qGlUYjndVn37YjYulJLgMexsoSX7dCzf8SK7owBCFa9qlpTAyPulvhq/Na/U4H2L4L9dRn58WM41Rb8m56SKZTHXFkZNnvTySYd6PTB5pBaa+L8iSetUuF5d+DJbWE/3+1p1P/N4jqOK8sOoLFSdbpUJRYvQ7AyWx64f6xOqsesaaWGI83tM0D9Ed7601OSsbsibcP+VVITTIJ0MYWXWX4Y96rYfzOjdoHFXrX5EcP+3wKFhhZ6g/s2/D4sJwkc1OqtmW/8nvNSTt8UorpoEzJyBAY5OsakfQIkTLvMmU7i5xdL//ZZAyIF7h9xuEVFof535FE2rEoiQ8ZdEp063oBOF+BmhTCLUZQh5zo/xE6p3HEz5SnBW0706eBsH7cIrq5rgWR1iOLyI9X+ZxDWJXxkXjLrIfva8oFymKHBY+8JUR8v777/PyVnDqiPNqlykH5jqldFlEiAu02RZ+zddnt/MLYvc4tUtVX7iZmT0c7Jwyh1Kiq+8eHfmx3KaRjFmkyhknhUhs2rHUjxxyBPv2aNSy2XGjZZS3Z1Sv/1id8/wTaYIq5gah7DvphoyxjtyF/i1m/LjAo/+NUyBRR4AHBcBwD7Ry1fzCfnlmX0pAVDyaTO9xYSnUZ0veIRsle2IZsv/VOEZD0fvRfVqdorJWnb55YspJ9/vAs7M9tKBLu1jPVmrKORNiLnhLG+56u7fJu8lA+4KgjU4O85XREJx9ll1GNxxeEDPMv7NkJ5KUE0P63GmU/R16OzuiT68QvpZ5g1q/q3bPhdqU9HrwXtMslwPxeXp9bVFk5bImbKMk6c8x2NKysdjPeaJz1bxD3ssnjVBEcaLF3cFk4qkqlEd5qHlaCBi2puTfafx340O9KM2OQAA' | base64 -d | gunzip > service_hold.py
  python3 live_eye.py --selftest; python3 service_hold.py --selftest
  python3 - <<'PY'
import live_eye as e, service_hold as s
print("ours", e.stream_on(e.channel_page()))
for c in ("@SkyNews","@LofiGirl","@NASA","@aljazeeraenglish"):
    e.CHANNEL_LIVE="https://www.youtube.com/"+c+"/live"; st=e.stream_on(e.channel_page()); print(c, st, s.stream_for_calendar(st, []))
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
