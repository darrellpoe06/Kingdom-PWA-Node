#!/bin/sh
# church-archive -- the NAS keeps what the church office posts and reads its
# calendars and flyers onto their days ITSELF, on the already-armed
# services-sync clock (DR-1650, the DR-1360 direction: the NAS initiates).
#
# WHY. The daily reader (church-site-archive.yml, DR-1596; the read added by
# DR-1644) ran on a GitHub runner that joined the tailnet to reach the NAS.
# Every scheduled run since it merged died at the join ("invalid key: API key
# does not exist"): the runner road is retired by design (DR-1360, Darrell
# 2026-11-24: "No more auth keys"). So nothing was kept and nothing was read,
# and the Times calendar still said "Nothing is on the church calendar" for a
# day the office's own picture filled. The house does the whole pass now:
#   1. collect  read the church's public website with the app's own parser
#   2. keep     each new picture into the private church-archive bucket + a row
#   3. read     the month, the flyers and the week's study sheet, with
#               Tesseract in a container of the house's own (DR-2630). Free:
#               no outside service, no key. The paid reader of DR-1644 is gone.
#   4. file     each on its day (calendar_gather, 0486) and the sheet in its
#               place (study_sheet_put, 0487). What a person changed or took
#               off is left as they left it.
#
# BRAKES.
#   look    every 15 minutes the pages alone are read (no picture fetched, 30 s
#           at most). A picture that was not there at the last pass starts a
#           full pass right then (DR-2666: "grab it as quickly as possible").
#   budget  else stamp-gated to one pass per 6 hours, 2 on Wednesdays. Per step:
#           collect 60 s, keep 90 s, read 200 s, file 45 s -- 395 s, under the
#           480 s each rider gets. The first pass makes the container instead
#           of reading (280 s), and the next comes 15 minutes later.
#   lock    the nas-loops runner's lock and cycle timeout above this rider,
#           and a lock directory on this pass (a second pass that finds it skips;
#           one older than an hour is stale and taken over).
#   stop    services.json "enabled": false (a PR) stops the whole pass;
#           CHURCH_CALENDAR_READ=off in church-archive.env stops only the read
#           (pictures are still kept).
set -u

REPO="${POETECH_REPO:-/volume1/PoeTech/repos/Kingdom-PWA-Node}"
DIR="$REPO/infra/nas-church-archive"
STATE="$DIR/state"
STAMP="$STATE/church-archive.last"
EVERY_SECONDS="${CHURCH_ARCHIVE_EVERY_SECONDS:-21600}"
# Wednesday is Bible Study: the week's sheet goes up that day, so it is looked for every two hours.
[ "$(date +%u)" = 3 ] && [ "$EVERY_SECONDS" -gt 7200 ] && EVERY_SECONDS=7200
EYES="poetech/church-days:1"
mkdir -p "$STATE"
[ -f "$DIR/church-archive.env" ] && . "$DIR/church-archive.env"

now=$(date +%s)
last=0
[ -f "$STAMP" ] && last=$(cat "$STAMP" 2>/dev/null || echo 0)
case "$last" in ''|*[!0-9]*) last=0 ;; esac
PATH=/usr/local/bin:/opt/bin:/usr/bin:/bin:$PATH; export PATH
NODE=$(command -v node 2>/dev/null || true)
SEEN="$STATE/church-site.seen"
looked=0
if [ -n "$NODE" ]; then
  # The quick look. Exit 10 is news; anything else waits for the next full pass.
  if command -v timeout >/dev/null 2>&1; then ( cd "$REPO" && timeout 30 "$NODE" scripts/church-site-archive-collect.mjs --look "$SEEN" ); else ( cd "$REPO" && "$NODE" scripts/church-site-archive-collect.mjs --look "$SEEN" ); fi
  looked=$?
fi
# A full pass that failed on the same news is tried again in an hour, not every 15 minutes.
if [ $((now - last)) -lt "$EVERY_SECONDS" ] && { [ "$looked" -ne 10 ] || [ -f "$STATE/church-site.stuck" -a $((now - last)) -lt 3600 ]; }; then
  echo "church-archive: ran $(( (now - last) / 60 )) min ago; next in $(( (EVERY_SECONDS - (now - last)) / 60 )) min, or as soon as something new is up"
  exit 0
fi
PY=$(command -v python3 2>/dev/null || true)
if [ -z "$NODE" ] || [ -z "$PY" ]; then
  echo "church-archive: node or python3 not found on the NAS -- nothing done" >&2
  exit 4
fi
# DSM keeps docker off the PATH of a non-login shell; plain when it may be used, sudo -n when it is granted.
BIN=${DOCKER_BIN:-$(command -v docker 2>/dev/null || true)}
DOCKER="$BIN"
if [ -n "$BIN" ] && ! "$BIN" ps >/dev/null 2>&1; then
  if sudo -n "$BIN" ps >/dev/null 2>&1; then DOCKER="sudo -n $BIN"; else DOCKER=""; fi
fi
# Stamp BEFORE the pass: a failing pass is retried on the next slot, never
# every 15 minutes (the budget holds on failure too).
echo "$now" > "$STAMP"

T=$(mktemp -d /tmp/church-archive.XXXXXX) || exit 5
trap 'rm -rf "$T"' EXIT
LOG="$STATE/church-archive.out"
: > "$LOG"
rc=0
step() { # step <name> <seconds> <command...>: run, log, remember the worst exit
  name="$1"; secs="$2"; shift 2
  if command -v timeout >/dev/null 2>&1; then timeout "$secs" "$@" >> "$LOG" 2>&1; else "$@" >> "$LOG" 2>&1; fi
  s=$?
  [ "$s" -ne 0 ] && { echo "church-archive: $name exited $s" >> "$LOG"; [ "$rc" -eq 0 ] && rc=$s; }
  return 0
}

LOCK="$STATE/church-archive.lock.d"
if ! mkdir "$LOCK" 2>/dev/null; then
  if [ -n "$(find "$LOCK" -maxdepth 0 -mmin +60 2>/dev/null)" ]; then
    rm -rf "$LOCK"; mkdir "$LOCK" 2>/dev/null || { echo "church-archive: lock busy; skipped"; exit 0; }
  else
    echo "church-archive: another pass holds the lock; skipped"; exit 0
  fi
fi
trap 'rm -rf "$T" "$LOCK"' EXIT

(
  cd "$REPO" || exit 6
  step collect 60 "$NODE" scripts/church-site-archive-collect.mjs --out "$T/archive" --mode site
  if [ -f "$T/archive/manifest.json" ]; then
    step keep 90 "$PY" infra/nas-church-archive/church_archive_keep.py "$T/archive"
  fi
  if [ "${CHURCH_CALENDAR_READ:-on}" = "off" ]; then
    echo "church-archive: reading is OFF (CHURCH_CALENDAR_READ=off); pictures are still kept" >> "$LOG"
  elif [ -z "$DOCKER" ]; then
    echo "church-archive: docker not found -- pictures kept, none read" >> "$LOG"
  elif ! $DOCKER image inspect "$EYES" >/dev/null 2>&1; then
    # The first time only: the eyes are made, and the next pass reads with them, soon.
    step eyes 280 $DOCKER build -q -t "$EYES" infra/nas-church-archive
    echo "$((now - EVERY_SECONDS + 900))" > "$STAMP"
  else
    # No processor limit by docker: this NAS's kernel refuses it and nothing was read (measured 2027-01-01). The reader is held to two threads.
    timeout 200 $DOCKER run --rm --memory 700m -e OMP_THREAD_LIMIT=2 -v "$REPO/scripts/church-days:/days:ro" "$EYES" python /days/read_days.py --site > "$T/days.json" 2>> "$LOG"
    s=$?
    if [ "$s" -eq 0 ]; then
      step file 45 "$PY" infra/nas-church-archive/church_days_file.py "$T/days.json"
    else
      echo "NOT READ: the days did not read (exit $s); the calendar stands as it was" >> "$LOG"; [ "$rc" -eq 0 ] && rc=$s
    fi
  fi
  exit "$rc"
)
rc=$?

grep -E '^(pages:|pictures:|ARCHIVE-RESULT|PULL-RESULT|CALENDAR-READ|READ-RESULT|read:|not read:|filed:|NOT READ|church-archive:)|::error::' "$LOG" | tail -30
if [ "$rc" -eq 0 ]; then
  [ -f "$SEEN.new" ] && mv -f "$SEEN.new" "$SEEN"
  rm -f "$STATE/church-site.stuck"
  echo "church-archive: OK"
else
  touch "$STATE/church-site.stuck"
  echo "church-archive: FAILED (exit $rc) -- see $LOG" >&2
fi
exit "$rc"
