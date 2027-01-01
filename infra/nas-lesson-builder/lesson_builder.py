#!/usr/bin/env python3
"""
lesson_builder.py -- a lesson starts THE MOMENT the words land (DR-0669).

Darrell 2026-09-29: "Do we need claude? Can we build the workflows inside the
PoeTech App?" -> "Yes build it all in the app!!!"; "Voice recordings are
another lane!!!!!!! No limits!!!!"; "Why have any cap?!... If I push through
1000 in a day get it done... period!!!!!!"; "I'm not trying to cut any
quality...".

THE TRIGGER (no polling interval). Migration 0243 puts a trigger on
agent_inbox: a row tagged `lesson` (and not yet `lesson-captured`) that is
inserted, or whose tags change, calls pg_notify('lesson_inbox', <row id>).
This service LISTENs on the NAS's own Postgres -- the database the app writes
to (REPOINT-ARMED) and the database the Whisper loop files transcripts into --
so a typed lesson, a Whisper transcript and a Governor's approval all ring the
builder the instant they are written. One sweep runs at start, after every
reconnect, and on SIGHUP (the installer sends one each services-sync cycle as
a safety net for a notification missed while the service was down).

THE STAGES (deterministic, except `writing`). Each stage writes its time back
to the row as a tag `build:<stage>@<UTC ISO time>` -- the vocabulary the
in-app "Your lessons" screen (DR-0668) reads:

  claimed, grouped, verses-fetched, writing, written, gated, selected,
  numbered, files-written, test-generated, reconciled, tested, committed,
  pushed, previewed (the gated lesson in the NAS copy as a preview, DR-0677),
  published
  -- and on the other roads: failed, released, deferred, duplicate,
     skipped-test, awaiting-review (more than one version: Darrell decides in
     the app), decided (his decision row was read), requeued (the house's
     retry door, DR-1710: only failures after it are counted)

plus: lesson-building (held while a build owns the row), build-group:<id>,
build-writer:<name>, build-prompt:<sha256 first 16>, build-lesson:L<n>,
build-dr:DR-<n>, build-reason:<text> (why it failed / was deferred),
build-code:<sha first 16> (the code that failed it, so a gate change can offer
the row to the new gate once -- the same sha install.sh:49 restarts on),
build-failed; and after the push SUCCEEDS: lesson-captured, lesson-published,
lesson-id:<id>. Nothing is marked captured before the push.

THE BRAKES (the amended three-brakes law, DR-0247 / DR-0248 / DR-0667):
  no count cap        every waiting teaching is built (Darrell).
  budget              each build runs in its own process with a wall-clock
                      budget (LESSON_BUILD_MAX_SECONDS, default 2700). A hung
                      build is killed, and its rows are marked failed with the
                      reason; they are never left looking busy.
  lock                per row, twice: an O_EXCL lock file on the NAS and the
                      atomic claim in the database (tag lesson-building, set
                      only WHERE the row does not already carry it).
  kill                the stop-paths of the deterministic fleet: services.json
                      lesson-builder enabled:false, or ARMED-BY-RECORD removed
                      from infra/nas-loops. Checked before every build.

DORMANT UNTIL A WRITER. With no writer reachable (no signed-in Claude Code CLI
on the NAS or over SSH, no key for any optional writer) the service arms,
claims NOTHING, writes status.json "waiting on a writer" naming every writer
it tried and why, and the hourly Routine remains the builder.
"""
import argparse
import datetime
import errno
import fcntl
import hashlib
import json
import os
import re
import select
import signal
import subprocess
import sys
import threading
import time
import uuid

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
# pg8000 is committed under infra/nas-agent/.vendor (DSM root cannot pip).
sys.path.insert(1, os.path.join(HERE, "..", "nas-agent", ".vendor"))
import lesson_gates as gates  # noqa: E402
import lesson_people as people  # noqa: E402
import lesson_redo as redo  # noqa: E402
import lesson_writer as writer  # noqa: E402

DATA = os.environ.get("LESSON_BUILDER_DATA", "/volume1/PoeTech/lesson-builder")
MIRROR = os.environ.get("POETECH_REPO", "/volume1/PoeTech/repos/Kingdom-PWA-Node")
REMOTE_URL = os.environ.get("LESSON_BUILDER_REMOTE", "https://github.com/darrellpoe06/Kingdom-PWA-Node.git")
TOKEN_FILE = os.environ.get("LESSON_BUILDER_TOKEN_FILE", "/volume1/PoeTech/secrets/github-token.txt")
RUN_AS = os.environ.get("LESSON_BUILDER_USER", "dpoe")
SERVICE_NAME = "lesson-builder"
CHANNEL = "lesson_inbox"
# Darrell's two accounts (DR-0667 s4): his rows are built without approval.
OWNER_IDS = ("f13843f2-742b-4f8a-82af-7ecfbdc536ec", "c2a6c39a-ae99-4ff7-83c6-b927e2e7f1cc")
BUILD_MAX_SECONDS = int(os.environ.get("LESSON_BUILD_MAX_SECONDS", "2700"))
WRITER_MAX_SECONDS = int(os.environ.get("LESSON_WRITER_MAX_SECONDS", "1500"))
# 4, not 2 (DR-1641, measured 2026-11-24). At 2 a teaching got ONE blind and
# exactly ONE informed retry -- previous_failures() feeds the gates' own named
# spans forward (DR-1552) -- and was then abandoned. Six of the ten rows then
# waiting read "failed after 2": they spent that single informed retry and
# stopped, the oldest 12 days old. Raising a bounded count leaves every brake
# whole, by the same reasoning DR-1202 recorded for RATE_LIMIT_RETRIES: the
# per-build budget (BUILD_MAX_SECONDS), the per-row lock (the lesson-captured
# tag) and the stop-paths are all unchanged.
#
# 5, not 4 (DR-1676, measured 2026-11-26) -- and NOT because more tries help.
# That was measured and the answer was no: DR-1641's raise extended the queue by
# one cycle without clearing it. This is one attempt because THE GATE CHANGED
# UNDER THE ROWS. DR-1670/DR-1672 relaxed the cause that refused 25 of the 33
# waiting teachings, and the receipt proves the NAS took it (code
# 98a82136aec37d6a, 14:04Z). Every one of those 33 reads "failed after 4" or
# "rate-limited after 6", so not one would ever be offered to the new gate: the
# premise of the earlier measurement is gone, and it has to be re-taken.
#
# THAT re-review came due 2026-12-03 and is now DONE: the mechanism is built
# below. It was the third instance of the same friction, and it had gone overdue
# INVISIBLY -- this promise lived in a Python comment, and
# re-review-ratchet-guard reads only `.(mjs|js|json)` for the key spelling
# `reReview:`, so the house's own canonical spelling (`re-review:`, the one
# CLAUDE.md tells us to write) in the entire Python half was watched by nothing.
# Measured 2026-12-07.
#
# What is built: every failure now carries `build-code:<sha>` -- the sha of the
# code that failed it, computed exactly as install.sh:49 computes the one it
# restarts on (lesson_builder + lesson_writer + lesson_gates, sha256, first 16).
# So when a gate is relaxed, a row that failed only under older code can be
# offered to the NEW gate once, instead of a blanket MAX_ATTEMPTS raise. The
# bound is the sha itself and needs no counter: the moment the row fails under
# the current code it carries that code, so it is never offered for this reason
# again until the code changes again. GATE_CHANGE_CEILING is the backstop so a
# row cannot ride code change after code change forever.
#
# WHAT THIS DOES NOT DO, stated plainly because the comment above scopes it to
# "the NEXT gate change": it does not clear the 110 rows waiting as of
# 2026-12-07. Those failed under code that never stamped itself, so their code
# is UNKNOWN, and unknown is not "a different code" (DR-0076 section 8) -- a
# blanket release is precisely the move DR-1641 and DR-1676 already measured as
# "extended the queue by one cycle without clearing it", and it would stampede
# 110 rows into a pipeline whose dominant failure is already the model's rate
# limit (64 of 110, census run 47929282652). The HOUSE's door for those rows is
# the one DR-1710 already built: `build:requeued@<ts>`, a recorded decision per
# row. From this code forward, the targeted retry needs no such decision.
MAX_ATTEMPTS = int(os.environ.get("LESSON_BUILD_MAX_ATTEMPTS", "5"))
# A lesson live longer than this is marked built without a phone message (DR-2579, DR-2343).
QUIET_AFTER_DAYS = int(os.environ.get("LESSON_QUIET_AFTER_DAYS", "2"))
# The absolute stop for the gate-change retry: beyond this many failures a row
# is a person's however often the code changes.
GATE_CHANGE_CEILING = int(os.environ.get("LESSON_BUILD_GATE_CHANGE_CEILING", "12"))
PARALLEL = int(os.environ.get("LESSON_BUILD_PARALLEL", "3"))
SIMILAR = float(os.environ.get("LESSON_SIMILAR", "0.5"))

LIVING = "app/src/lib/living-lessons-class.js"
DATES = "app/src/lib/living-lessons-dates.js"
# One file per lesson since DR-1468 (L307 on). The builder numbers past these too (DR-1908).
PER_FILE = "app/src/lib/living-lessons/"
LEDGER = "app/src/lib/ai-usage-ledger.json"
SESSIONS = "app/src/lib/bible-study-session.js"
BG_MESSAGES = "app/src/lib/bishop-gwin-message-lessons.js"
CROSSLIST = "app/src/__tests__/learn-crosslist.test.js"
INDEX = "docs/decisions/INDEX.md"
# The counts a new Living Lesson moves (the set L192-L195 moved, DR-0643).
BASELINES = (
    ("app/src/lib/band-differentiation-baseline.json", "measuredLessons"),
    ("app/src/lib/course-quotation-integrity-baseline.json", "measuredLessons"),
    ("app/src/lib/full-levels-baseline.json", "measuredLessons"),
    ("app/src/lib/reading-level-baseline.json", "measuredLessons"),
    ("app/src/lib/stage-reaches-reader-baseline.json", "lessons"),
    ("app/src/lib/title-in-narrative-baseline.json", "measuredLessons"),
)
DUP_SOURCES_PREFIX = ("app/src/lib/", "docs/decisions/")

STAGES = ("claimed", "grouped", "verses-fetched", "writing", "written", "gated", "selected", "numbered",
          "files-written", "test-generated", "reconciled", "tested", "committed", "pushed", "previewed", "published")
OTHER_STAGES = ("failed", "released", "deferred", "duplicate", "skipped-test", "awaiting-review", "decided",
                "requeued")
# The mid-build stages that ring the bell (every finish rings too) -- DR-0725.
BELL_MILESTONE_STAGES = ("gated",)


# =============================================================================
# pure: time and tags
# =============================================================================

def utc_now():
    return datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")


def stage_tag(stage, ts):
    assert stage in STAGES or stage in OTHER_STAGES, stage
    return "build:{}@{}".format(stage, ts)


def stage_times(tags):
    """{stage: last ISO time} from a row's tags -- what 'Your lessons' shows."""
    out = {}
    for t in tags or []:
        m = re.match(r"^build:([a-z-]+)@(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ)$", str(t))
        if m:
            out[m.group(1)] = m.group(2)
    return out


def _epoch(ts):
    return datetime.datetime.strptime(ts, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=datetime.timezone.utc).timestamp()


# THE LANE'S RETRY DOOR (DR-1710). A row is offered again, with a fresh
# attempt budget, when the HOUSE says so: a migration (or the app, through the
# same tag) appends `build:requeued@<time>`, and only the failures AFTER it are
# counted. Never a delete of history -- every earlier build:failed@ and its
# build-reason: stay on the row, auditable. Darrell 2026-11-30: "Fix the
# builder so all 8 become lessons!!!!" -- eight research teachings were left
# at "failed after 5/7" by causes this file has since been taught to fix, and
# nothing could offer them to the fixed builder. The budget is unchanged: a
# requeue buys MAX_ATTEMPTS (or the machine budget) once, and only a new
# requeue -- a new record -- buys it again.
_REQUEUED = re.compile(r"^build:requeued@(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ)$")


def requeued_at(tags):
    """(epoch, index) of the newest requeue tag, or (None, -1)."""
    best, idx = None, -1
    for i, t in enumerate(tags or []):
        m = _REQUEUED.match(str(t))
        if m:
            at = _epoch(m.group(1))
            if best is None or at >= best:
                best, idx = at, i
    return best, idx


def failed_attempts(tags):
    """The failures that count: every build:failed@ AFTER the newest requeue."""
    since, _ = requeued_at(tags)
    n = 0
    for t in tags or []:
        m = re.match(r"^build:failed@(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ)$", str(t))
        if m and (since is None or _epoch(m.group(1)) > since):
            n += 1
    return n


# THE CODE THAT FAILED IT (the 2026-12-03 re-review, built). The sha is computed
# over the same five files, in the same order, that install.sh:49 hashes to
# decide whether to restart the service -- so the tag a row carries names the
# very code the box was running, and `code: <sha>` in the queue census is the
# same string. Verified 2026-12-07: both roads print 6f0d00bd2fec1499 for main.
_CODE_FILES = ("lesson_builder.py", "lesson_writer.py", "lesson_gates.py", "lesson_staged.py", "lesson_staged_mend.py", "lesson_king.py", "lesson_people.py", "lesson_redo.py", "lesson_reality.py", os.path.join("..", "nas-research", "research_sources.py"))
_CODE_TAG = re.compile(r"^build-code:([0-9a-f]{16})$")


def code_sha(src_dir=None):
    """The 16-hex sha of the builder's own code, or None when it cannot be read.

    None rather than a guess: a row stamped with a made-up code would claim the
    gate had changed when nothing had (DR-0076 section 8 -- unknown is not a
    value). The caller stamps nothing in that case.
    """
    d = src_dir or os.path.dirname(os.path.abspath(__file__))
    h = hashlib.sha256()
    try:
        for name in _CODE_FILES:
            with open(os.path.join(d, name), "rb") as fh:
                h.update(fh.read())
    except OSError:
        return None
    return h.hexdigest()[:16]


def code_tag(sha=None):
    """`build-code:<sha>`, or None when the code cannot be read."""
    s = code_sha() if sha is None else sha
    return f"build-code:{s}" if s else None


def codes_failed_under(tags):
    """The builder codes this row has already failed under, in the live window.

    Same window as failed_attempts: only tags after the newest requeue count, so
    a requeue that buys a fresh attempt budget also forgets which codes failed
    it -- otherwise a requeued row would be judged on history the house retired.
    """
    since, idx = requeued_at(tags)
    out = set()
    for i, t in enumerate(tags or []):
        m = _CODE_TAG.match(str(t))
        if m and (since is None or i > idx):
            out.add(m.group(1))
    return out


def gate_changed_since_every_failure(tags, now_sha=None, ceiling=None):
    """Has the code changed since every failure on this row? (the trigger)

    True when none of the codes the row failed under is the one running now.
    A row with no recorded code failed before stamping existed, so under a
    different code (DR-1829). No ceiling: each code change is one trigger and
    bounds itself; `ceiling` is kept only for a caller that asks for one.
    """
    seen = codes_failed_under(tags)
    cur = code_sha() if now_sha is None else now_sha
    if not cur:
        return False  # the code running now cannot be read: never a release on a guess
    if not seen:
        # DR-1829: every failure path stamps its code (fail(), _run_job), so a
        # row with NO stamp failed under the code from before stamping existed --
        # a different code from this one, by construction. It is offered once;
        # that try stamps it, and the next offer waits for a real change. The
        # stampede DR-1641/1676 feared is the model's limit, and one limit now
        # pauses the whole house (DR-1829), so the queue waits, never thrashes.
        return failed_attempts(tags) > 0
    if cur in seen:
        return False
    if ceiling is None:
        return True  # DR-1829: each code change is one trigger, so it bounds itself
    return failed_attempts(tags) < ceiling


# A RATE LIMIT IS A WAIT, NOT A FAILED LESSON (DR-1202, measured 2026-10-22).
# The research road's first lesson row (d5480d79) failed twice in 34 seconds,
# 01:24:00 and 01:24:34, both on the model API's HTTP 429. Nothing was wrong
# with the teaching; the limit had not passed yet, and two immediate tries
# spent both of the row's attempts inside one minute, so it fell to the hourly
# Routine. Now a row whose failure says it was rate-limited waits out a
# cooldown before it is offered again (the services-sync sweep re-offers it; no
# new timer), and earns RATE_LIMIT_RETRIES more tries beyond MAX_ATTEMPTS --
# bounded and spaced, so the AI-class brakes stay whole: the per-build budget,
# the per-row lock and the stop-paths are unchanged.
#
# BACKOFF, NOT A COUNTDOWN (DR-1710, measured 2026-11-30). Row 84f74456 met
# "You've hit your weekly limit - resets Nov 23" on 11-19, and a flat 30-minute
# cooldown spent all seven of its tries inside the same week the limit held --
# it was "rate-limited after 7" before the limit ever lifted. The wait now
# doubles each time (30 min, 1 h, 2 h ... capped at a day), and the machine
# budget is 13 tries, which spans about seven days: a weekly limit is outlived,
# and the count is still a bound, never a loop (DR-0248: budget + lock).
RATE_LIMIT_COOLDOWN_SECONDS = int(os.environ.get("LESSON_RATE_LIMIT_COOLDOWN_SECONDS", "1800"))
RATE_LIMIT_COOLDOWN_MAX_SECONDS = int(os.environ.get("LESSON_RATE_LIMIT_COOLDOWN_MAX_SECONDS", "86400"))
RATE_LIMIT_RETRIES = int(os.environ.get("LESSON_RATE_LIMIT_RETRIES", "8"))
_RATE_LIMITED = re.compile(r'api_error_status\\?"?\s*:\s*429|\bHTTP 429\b|\b429 Too Many|rate[ _-]?limit|overloaded', re.I)
# A PASSING MOMENT, NOT A FAILED LESSON (DR-1232, measured 2026-10-27): six
# builds started at once and the CLI's sign-in refresh raced -- "Failed to
# refresh OAuth token: another Claude Code process is refreshing it or exited
# mid-refresh". The writer now takes one call at a time (lesson_writer.py), and
# a row that met this is waited out like a rate limit, never blamed for it.
#
# THE MACHINE'S OWN STATE IS NEVER THE TEACHING'S FAILURE (DR-1710, measured
# 2026-11-30 on the eight research rows): two crashed in the builder's git
# fetch ("RuntimeError: git -C .../repo exit 1") while three builds shared one
# clone, and one met "OAuth session expired and could not be refreshed". Both
# were counted as failed LESSONS. They are the box's, so they are waited out
# like a rate limit, and the row keeps its attempts for its words.
_TRANSIENT = re.compile(r"Failed to refresh OAuth token|another Claude Code process is refreshing|\btransient:"
                        r"|OAuth session expired|Failed to authenticate|RuntimeError: git -C |the builder's clone is busy",
                        re.I)


def rate_limited(tags):
    """Did this row's builds fail on a limit or a passing moment (a rate limit,
    a sign-in refresh race, the box's own clone or sign-in) the next try can
    pass? Waited out, never blamed. Only the reasons written AFTER the newest
    requeue count (tags are appended in order), so a requeued row starts clean."""
    _, after = requeued_at(tags)
    return any(str(t).startswith("build-reason:") and (_RATE_LIMITED.search(str(t)) or _TRANSIENT.search(str(t)))
               for t in list(tags or [])[after + 1:])


def cooldown_seconds(fails):
    """The wait after the n-th machine-side failure: doubling, capped at a day."""
    return min(RATE_LIMIT_COOLDOWN_SECONDS * (2 ** max(0, fails - 1)), RATE_LIMIT_COOLDOWN_MAX_SECONDS)


# ONE LIMIT PAUSES THE HOUSE (DR-1829, measured 2026-12-08). The public census
# counted 120 waiting rows, all build-failed at the retry ceiling, 64 on the
# weekly model limit. The limit is the MACHINE's, one for every row, yet each
# row waited it out alone -- so one shared limit spent thirteen tries on every
# row it met, and they all fell off the end together. Now the first
# rate-limited failure writes one pause for the whole house: until the limit
# resets (the day the limit names, else the same doubling backoff), consider()
# starts no build, so no row spends a try on a wall every row would hit. The
# per-row bound above is unchanged; it now takes thirteen limit EPISODES to
# reach, not one afternoon. A published build ends the pause. A torn or
# missing file reads as no pause: the pause is a saving, never a stop-path.
MODEL_PAUSE_FILE = "model-limited.json"
_MONTHS = {m: i + 1 for i, m in enumerate(("jan", "feb", "mar", "apr", "may", "jun",
                                           "jul", "aug", "sep", "oct", "nov", "dec"))}
_RESETS = re.compile(r"\bresets\s+(?:on\s+)?([A-Za-z]{3,9})\.?\s+(\d{1,2})\b")


def limit_resets_at(why, now):
    """The day a limit message names ("... resets Nov 23"), as epoch seconds at
    00:00 UTC, or None. A month already past is next year's."""
    m = _RESETS.search(str(why or ""))
    if not m or m.group(1)[:3].lower() not in _MONTHS:
        return None
    year = datetime.datetime.fromtimestamp(now, datetime.timezone.utc).year
    for y in (year, year + 1):
        try:
            at = datetime.datetime(y, _MONTHS[m.group(1)[:3].lower()], int(m.group(2)),
                                   tzinfo=datetime.timezone.utc).timestamp()
        except ValueError:
            return None
        if at + 86400 > now:
            return at
    return None


def pause_until(why, episodes, now):
    """When the house may build again after its n-th limit in a row."""
    named = limit_resets_at(why, now)
    return named if named and named > now else now + cooldown_seconds(episodes)


def read_model_pause(data_dir):
    """{until, episodes} or None. Unreadable reads as no pause."""
    try:
        with open(os.path.join(data_dir, MODEL_PAUSE_FILE), encoding="utf-8") as f:
            p = json.load(f)
        return {"until": float(p["until"]), "episodes": int(p.get("episodes") or 1)}
    except (OSError, ValueError, KeyError, TypeError):
        return None


def write_model_pause(data_dir, why, now):
    """Record one more limit: the episode count grows until a build publishes."""
    prior = read_model_pause(data_dir)
    episodes = (prior["episodes"] + 1) if prior else 1
    until = pause_until(why, episodes, now)
    if prior and prior["until"] > until:
        until = prior["until"]
    os.makedirs(data_dir, exist_ok=True)
    tmp = os.path.join(data_dir, MODEL_PAUSE_FILE + ".tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump({"until": until, "episodes": episodes}, f)
    os.replace(tmp, os.path.join(data_dir, MODEL_PAUSE_FILE))
    return until


def clear_model_pause(data_dir):
    try:
        os.remove(os.path.join(data_dir, MODEL_PAUSE_FILE))
    except OSError:
        pass


def last_failed_at(tags):
    """The newest build:failed@ time, as epoch seconds, or None."""
    best = None
    for t in tags or []:
        m = re.match(r"^build:failed@(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ)$", str(t))
        if m:
            at = datetime.datetime.strptime(m.group(1), "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=datetime.timezone.utc).timestamp()
            best = at if best is None or at > best else best
    return best


# ONE PROBE, NOT A STAMPEDE (DR-1819, measured 2026-12-08). 64 of 119 waiting
# teachings read "rate-limited after 5..12": while the vendor writer sat at its
# weekly limit and no house writer answered, every row was offered on its own
# clock and each spent a try on a wall that had not moved. The limit is the
# MACHINE's state and one row can read it for all of them. So while the newest
# limit failure on ANY waiting row is fresh and no house writer (a tower, the
# NAS's own model) answers: nothing is offered for an hour after that failure,
# and after it one build per look, the probe. A probe that passes leaves no new
# failure, so the hold ends by itself; a house writer answering ends it at once.
# This only ever starts FEWER builds: every other brake is unchanged.
VENDOR_LIMIT_HOLD_SECONDS = int(os.environ.get("LESSON_VENDOR_LIMIT_HOLD_SECONDS", "3600"))
VENDOR_LIMIT_MEMORY_SECONDS = int(os.environ.get("LESSON_VENDOR_LIMIT_MEMORY_SECONDS", "86400"))
HOUSE_WRITER_KINDS = ("ollama",)


def limit_failed_at(tags):
    """When this row last failed on the vendor's LIMIT (not a passing moment),
    counting only reasons written after its newest requeue; else None."""
    _, after = requeued_at(tags)
    hit = any(str(t).startswith("build-reason:") and _RATE_LIMITED.search(str(t)) for t in list(tags or [])[after + 1:])
    return last_failed_at(tags) if hit else None


def house_writer_answers(status):
    return any(isinstance(w, dict) and w.get("ok") is True and w.get("kind") in HOUSE_WRITER_KINDS
               for w in ((status or {}).get("writers") or []))


# THE HOUSE WRITES FIRST, ONE BUILD TO A SEAT (DR-1914, DR-1920). Darrell
# 2026-12-15: the tower writes lessons first, not Claude. Measured that day:
# every eligible row was started at once, one build took tower-left, and the
# others waited 1,200 s, lost ("is still writing another lesson") and called the
# vendor -- nine of the newest build records. A row with no seat is now not
# started at all: it keeps its place in the queue, gets no failure mark and
# costs no vendor call. LESSON_HOUSE_FIRST=0 on the NAS is the stop-path back
# to the Governor's mode outside a vendor pause.
HOUSE_FIRST_STANDING = os.environ.get("LESSON_HOUSE_FIRST", "1") != "0"
SEAT_LOOK_SECONDS = 15  # how soon the listen loop looks again while a house build runs


def house_seats(status):
    """The house writers that are HERE to write: answering, or busy writing a
    lesson. Each is one seat (its writer name is its lock's name)."""
    return [w["writer"] for w in ((status or {}).get("writers") or [])
            if isinstance(w, dict) and w.get("seat") and w.get("kind") in HOUSE_WRITER_KINDS
            and (w.get("ok") is True or w.get("cause") == "busy")]


def seat_locked(data_dir, name):
    """True when a build (or a trial) holds this seat's lock right now."""
    try:
        import fcntl
        with open(os.path.join(data_dir, name + ".lock"), "a+") as fh:
            try:
                fcntl.flock(fh.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
            except OSError:
                return True
            fcntl.flock(fh.fileno(), fcntl.LOCK_UN)
    except Exception:  # noqa: BLE001 -- no fcntl, no dir: nothing holds it
        return False
    return False


def vendor_limit_hold(pending, status, now=None, woke_at=None):
    """(cap, word). cap None = no hold; 0 = offer nothing this look; 1 = one
    probe. The word is one of '', 'hold', 'probe' (an enumerated word, so it
    may ride the public census). A wake (DR-1829: service start, the pause
    ending, a publish) is the trigger that ends a hold: only a limit hit AT or
    AFTER the newest wake counts, so the two brakes never disagree."""
    if house_writer_answers(status):
        return None, ""
    hits = [at for at in (limit_failed_at(r.get("tags")) for r in pending or [])
            if at and (woke_at is None or at >= woke_at)]
    if not hits:
        return None, ""
    age = (time.time() if now is None else now) - max(hits)
    if age > VENDOR_LIMIT_MEMORY_SECONDS:
        return None, ""
    return (0, "hold") if age < VENDOR_LIMIT_HOLD_SECONDS else (1, "probe")


# ONE PROBE AT A TIME, BEFORE THE LIMIT HAS TOLD US (DR-2070, measured 2026-12-19).
# Four times (12-09, 12-10, 12-14, 12-15) 65 rows each failed on the SAME weekly
# limit inside one hour: 65 builds, 65 tries spent, the same wall. The cause was
# in vendor_limit_hold above: it reads the newest limit failure AT OR AFTER the
# newest wake, and a wake (service start, the pause ending, a publish) is exactly
# when there is no such failure yet, so the first look after every wake had cap
# None and started every eligible row at once. DR-1819's "one probe" only existed
# once a failure had been written; the herd arrived before it could be. And its
# memory was 24 hours against a limit that lasts a week.
# Now: within a week of a vendor limit, the vendor's writer carries a CEILING of
# ONE build in flight, whatever a wake says: a single probe at a time, and nothing
# else starts while it runs, so a wall costs one try, not sixty-five. With no limit
# in a week there is NO ceiling, so "no count cap, every waiting teaching is built"
# (Darrell 2026-09-29) is untouched; nothing is dropped, rows start on later looks as
# the probe ends. A house writer answering is not under any of this. This only ever
# starts FEWER builds.
VENDOR_AFTER_LIMIT_CAP = int(os.environ.get("LESSON_VENDOR_AFTER_LIMIT_CAP", "1"))
VENDOR_LIMIT_WEEK_SECONDS = int(os.environ.get("LESSON_VENDOR_LIMIT_WEEK_SECONDS", str(7 * 86400)))


def vendor_start_cap(pending, status, now, in_flight, hold_cap):
    """How many MORE builds may start this look on the vendor's writer. `hold_cap`
    is vendor_limit_hold's answer (None = no hold). None back = no ceiling. Pure."""
    if house_writer_answers(status):
        return hold_cap
    if hold_cap == 0:
        return 0
    recent = any(at and now - at <= VENDOR_LIMIT_WEEK_SECONDS
                 for at in (limit_failed_at(r.get("tags")) for r in pending or []))
    if not recent:
        return hold_cap
    ceiling = VENDOR_AFTER_LIMIT_CAP if hold_cap is None else min(VENDOR_AFTER_LIMIT_CAP, hold_cap)
    return max(0, ceiling - int(in_flight))


def trace_tag(exc, attempt):
    """`build-trace:<Type> at <file>:<line> in <function> (attempt n)` -- the
    innermost frame in THIS directory's code (DR-1710). Names only: a file, a
    line, a function, a type. Never the exception's message."""
    import traceback
    here = os.path.dirname(os.path.abspath(__file__))
    frames = traceback.extract_tb(exc.__traceback__) if exc.__traceback__ else []
    ours = [f for f in frames if os.path.dirname(os.path.abspath(f.filename)) == here] or frames
    where = "{}:{} in {}".format(os.path.basename(ours[-1].filename), ours[-1].lineno, ours[-1].name) if ours else "unknown"
    return "build-trace:{} at {} (attempt {})".format(type(exc).__name__, where, attempt)


def reason_tag(text):
    """The row's own why, as a tag. 200 characters, so a reader's list stays
    readable -- and the ONE signal eligibility() reads back from it is kept
    at the FRONT (DR-1232). Measured 2026-10-27 on fifteen rows: the CLI's
    429 sat ~250 characters into its JSON tail, after "no version passed
    every gate (1 written): cli-local cli-local exit 1: ", so the cut tag read
    `..."killed":{"parent"` and rate_limited() saw nothing; the rows were
    counted as two failed lessons and left for the hourly Routine with
    nothing wrong in them. A rate-limited failure now names itself first."""
    why = re.sub(r"\s+", " ", str(text)).strip()
    if _RATE_LIMITED.search(why) and not why.lower().startswith("rate-limited"):
        why = "rate-limited: " + why
    elif _TRANSIENT.search(why) and not why.lower().startswith("transient"):
        why = "transient: " + why
    return "build-reason:" + why[:200]


# =============================================================================
# pure: which rows are ours to build (the hourly Routine's rules, as code)
# =============================================================================

def eligibility(row, owners=OWNER_IDS, max_attempts=MAX_ATTEMPTS, now=None, woke_at=None):
    """(ok, why). Mirrors the in-app Routine's rules (DR-0608/0610/0611/0635)."""
    tags = row.get("tags") or []
    if "lesson" not in tags:
        return False, "not a lesson row"
    if "lesson-captured" in tags:
        return False, "already captured"
    if "withdrawn" in tags:
        # DR-1142: its person took it back from the lesson door (the wrong
        # door, or a situation they will gather into a lesson later). Its words
        # still come back through Whisper; nothing builds from it unless they
        # restore it.
        return False, "withdrawn by its person"
    if "lesson-building" in tags:
        return False, "a build holds it"
    if "awaiting-review" in tags:
        return False, "its versions wait for Darrell's decision"
    if "not-a-lesson" in tags:
        # Decided already: either chosen as a READING at record time (DR-0810)
        # or judged by a human afterwards (DR-0768). Its words still come back
        # through Whisper; nothing builds a lesson from it, and nobody is asked
        # to decide a second time what was already decided.
        return False, "marked not a lesson"
    if "canary" in tags:
        return False, "canary rows are the Routine's"
    if "voice-failed" in tags:
        return False, "voice-failed: the Routine reports it"
    if "voice" in tags and "voice-transcript" not in tags:
        return False, "waiting for its words (the transcript row carries them)"
    if "build:deferred@" in " ".join(str(t) for t in tags) or any(str(t).startswith("build:deferred@") for t in tags):
        return False, "deferred to the hourly Routine"
    # TRIGGERS, NOT COUNTERS (DR-1829, Darrell 2026-12-08: "Why should we need
    # a counter that isn't continuously clearing the road?!" and "Trigger
    # based?!"). A count that strands a row is a dead end, never a brake; the
    # brakes are the build's budget, the row lock and the kill-switch. A row is
    # offered again when something CHANGES: the machine's wait ends (woke_at,
    # the service's newest wake: start, a pause ended, a lesson published), or
    # the builder's code changes under a teaching the gates refused.
    fails = failed_attempts(tags)
    if fails and rate_limited(tags):
        last = last_failed_at(tags)
        if woke_at is not None:
            if last is not None and last >= woke_at:
                return False, "waiting for the house's next wake (the model's limit, or the box's own moment)"
        else:
            wait = (last + cooldown_seconds(fails) - (time.time() if now is None else now)) if last else 0
            if wait > 0:
                return False, "rate-limited: waiting out the model's limit, offered again in {} min".format(int(wait // 60) + 1)
    elif fails >= max_attempts and not gate_changed_since_every_failure(tags):
        return False, "refused {} times by the gates: offered again when the builder's code changes".format(fails)
    if "lesson-declined" in tags:
        return False, "declined by the Governor"
    if str(row.get("created_by") or "") not in owners and "lesson-approved" not in tags:
        return False, "a member's lesson waits for the Governor"
    if not (row.get("body") or "").strip():
        return False, "no words"
    return True, "eligible"


# =============================================================================
# pure: one teaching, one lesson (DR-0610)
# =============================================================================

def words(text):
    return re.findall(r"[a-z0-9']+", (text or "").lower())


def shingle_set(text, k=5):
    w = words(text)
    return set(tuple(w[i:i + k]) for i in range(max(0, len(w) - k + 1)))


def similarity(a, b):
    sa, sb = shingle_set(a), shingle_set(b)
    if not sa or not sb:
        return 0.0
    return len(sa & sb) / float(min(len(sa), len(sb)))


def group_teaching(seed, pending, owners=OWNER_IDS, threshold=SIMILAR, woke_at=None):
    """The seed row plus every other eligible pending row carrying the SAME
    teaching (a Whisper transcript and a typed copy; the same text sent twice).
    Sorted oldest first."""
    group = [seed]
    for r in pending:
        if r.get("id") == seed.get("id"):
            continue
        ok, _ = eligibility(r, owners, woke_at=woke_at)
        if ok and similarity(seed.get("body", ""), r.get("body", "")) >= threshold:
            group.append(r)
    return sorted(group, key=lambda r: str(r.get("created_at") or ""))


def companion_ids(group):
    """The original voice rows a transcript came from (of:<id>): they are
    tagged captured with the lesson, never built on their own."""
    out = []
    for r in group:
        for t in r.get("tags") or []:
            if str(t).startswith("of:") and t[3:] not in out:
                out.append(t[3:])
    return out


def teaching_of(group):
    """The words to teach from: the fullest body in the group."""
    return max((r.get("body") or "" for r in group), key=len)


def normalize_for_search(text):
    return re.sub(r"[^a-z0-9]+", " ", (text or "").lower()).strip()


def fingerprints(text, n=3, min_words=8):
    sents = [normalize_for_search(s) for s in re.split(r"[.!?\n]+", text or "")]
    sents = [s for s in sents if len(s.split()) >= min_words]
    return sorted(set(sents), key=len, reverse=True)[:n]


def already_built(fps, corpus_norm):
    """The teaching's longest sentences already stand in a lesson catalog or a
    decision record (the Routine's DR-0610 check, deterministic)."""
    if not fps:
        return False
    hits = sum(1 for s in fps if s in corpus_norm)
    return hits >= min(2, len(fps))


# =============================================================================
# pure: numbers (taken atomically, never colliding with a parallel build)
# =============================================================================

# Both spellings of an entry's id: the hand-written `id: 'll…'` and the
# JSON-style `"id": "ll…"` that L199–L206 carry. The 2026-10-02 build read only
# the first, saw 198 as the top, numbered a new lesson L199 and overwrote the
# real L199's verse test (DR-0750 corrections).
LL_ID = re.compile(r"""["']?id["']?\s*:\s*["']ll(\d+)-""")
DR_NUM = re.compile(r"DR-(\d{4})")


def max_ll(texts):
    return max([int(m) for t in texts for m in LL_ID.findall(t or "")] or [0])


def max_per_file(names):
    """The highest lesson number among app/src/lib/living-lessons/ll<N>-….js names."""
    return max([int(m) for m in re.findall(r"(?:^|/)ll(\d+)-[^/\n]*\.js", names or "", re.M)] or [0])


def ledger_slot(entry_id, length, guard=40):
    """Where scripts/ai-usage-ledger.mjs --add puts an entry (placementIndex,
    DR-1536/DR-1757), so a line the builder writes sits where the script would
    put it and never among the guarded tail."""
    if length <= guard:
        return length
    h = 0x811C9DC5
    for ch in str(entry_id):
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xFFFFFFFF
    h ^= h >> 16
    h = (h * 0x85EBCA6B) & 0xFFFFFFFF
    h ^= h >> 13
    h = (h * 0xC2B2AE35) & 0xFFFFFFFF
    h ^= h >> 16
    return h % (length - guard + 1)


def ledger_with(text, dr, ll, title, version, rows, date, build_id):
    """The usage ledger with this lesson's line (DR-1347: every record has one).
    Measured 2026-12-15: the first lesson the builder pushed after that rule
    had none, and `ai-usage-ledger --check` refused its pull request."""
    ledger = json.loads(text)
    staged = (version.get("usage") or {}).get("staged") or {}
    hours = round(max(int(version.get("elapsed_ms") or 0), 36000) / 3600000.0, 2)
    tokens = None
    if staged.get("input_tokens") is not None:
        tokens = {"in": int(staged["input_tokens"]), "out": int(staged.get("output_tokens") or 0)}
    entry = {
        "id": "lesson-ll{}-nas-{}".format(ll, str(build_id)[:8]),
        "date": date,
        "task": "L{} {}: a Living Lesson built on the NAS by the lesson builder from row(s) {}, written by {}".format(
            ll, title, ", ".join(str(r["id"])[:8] for r in rows), version.get("writer")),
        "drs": ["DR-{:04d}".format(dr)],
        "prs": [],
        "model": "local" if version.get("family") == "ollama" else "unrecorded",
        "tokens": tokens,
        "costUsd": None,
        "wallClockHours": int(hours) if hours == int(hours) else hours,
        "estimateWithoutAiHours": 8,
        "notes": "Written and gated with no person in between (DR-0669). The estimate is the shelf's usual figure for one lesson by hand.",
    }
    at = ledger_slot(entry["id"], len(ledger["entries"]))
    ledger["entries"].insert(at, entry)
    return json.dumps(ledger, indent=2, ensure_ascii=False) + "\n"


def max_dr(texts):
    return max([int(m) for t in texts for m in DR_NUM.findall(t or "")] or [0])


NUMBER_TRIES = 25


def reserve_numbers(state_path, repo_ll, repo_dr, build_id, held_ll=(), held_dr=(), claim=None):
    """Under an exclusive file lock. THE LESSON NUMBER IS THE LOWEST FREE ONE
    ABOVE MAIN, AND IT IS RESERVED ON ORIGIN (DR-1926): `repo_ll` is what MAIN
    holds, `held_ll` the numbers reserved on origin, and `claim(kind, n)` wins
    the reservation or returns False. The app refuses a lesson whose number
    leaves an unreserved hole below it; measured 2026-12-16, pull requests 3165
    and 3166 were numbered L409 and L410 past a branch that never landed and
    failed on that alone. The record number stays one past everything seen.
    Kept until release_numbers(); two builds on this box never share one."""
    os.makedirs(os.path.dirname(state_path), exist_ok=True)
    with open(state_path + ".lock", "a+") as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        try:
            try:
                with open(state_path, encoding="utf-8") as f:
                    state = json.load(f)
            except (OSError, ValueError):
                state = {}
            inflight = state.get("inflight") or {}
            taken = {v[0] for v in inflight.values()} | set(held_ll)
            ll, tries = repo_ll + 1, 0
            while ll in taken or (claim and not claim("ll", ll)):
                ll, tries = ll + 1, tries + (ll not in taken)
                if tries > NUMBER_TRIES:
                    raise BuildFailed("no lesson number could be reserved on origin")
            dr, tries = max([repo_dr] + [v[1] for v in inflight.values()] + list(held_dr)) + 1, 0
            while claim and not claim("dr", dr):
                dr, tries = dr + 1, tries + 1
                if tries > NUMBER_TRIES:
                    raise BuildFailed("no record number could be reserved on origin")
            inflight[build_id] = [ll, dr]
            state["inflight"] = inflight
            tmp = state_path + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(state, f)
            os.replace(tmp, state_path)
            return ll, dr
        finally:
            fcntl.flock(lk, fcntl.LOCK_UN)


def release_numbers(state_path, build_id):
    try:
        with open(state_path + ".lock", "a+") as lk:
            fcntl.flock(lk, fcntl.LOCK_EX)
            try:
                with open(state_path, encoding="utf-8") as f:
                    state = json.load(f)
                (state.get("inflight") or {}).pop(build_id, None)
                with open(state_path, "w", encoding="utf-8") as f:
                    json.dump(state, f)
            finally:
                fcntl.flock(lk, fcntl.LOCK_UN)
    except (OSError, ValueError):
        pass


# =============================================================================
# pure: the files a Living Lesson changes
# =============================================================================

def js_str(s):
    s = str(s).replace("\\", "\\\\").replace("'", "\\'").replace("\r", "").replace("\n", "\\n")
    s = s.replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
    if "\\'" in s:
        # A string with an apostrophe is written as a template literal, the way the
        # hand-built lessons are: prettier (format-guard, every added app file)
        # would otherwise re-quote it and refuse the file.
        return "`" + s.replace("\\'", "'").replace("`", "\\`").replace("${", "\\${") + "`"
    return "'" + s + "'"


# THE FORMATTER'S OWN LAYOUT (DR-1922). format-guard runs prettier on every file a
# pull request adds, and the NAS has no node to run it, so the builder writes the
# layout prettier would (app/.prettierrc: 160 columns, 2 spaces): a list of plain
# values on one line when it fits; a quoted string too long for its line moved
# under its key, unless the key is shorter than five characters or the string is a
# template literal (prettier never breaks before those). test_lesson_builder
# checks the result with prettier itself wherever node is present.
JS_WIDTH = 160
JS_SHORT_KEY = 5


def js_value(v, indent, lead=None, trail=1):
    """`lead` is how many columns the value's own line already holds (indent, key
    and colon); `trail` the mark that follows it (a comma or a semicolon)."""
    pad, inner = " " * indent, " " * (indent + 2)
    lead = indent if lead is None else lead
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return str(v)
    if isinstance(v, str):
        return js_str(v)
    if isinstance(v, list):
        if not v:
            return "[]"
        if all(isinstance(x, (str, int, float, bool)) for x in v):
            flat = "[" + ", ".join(js_value(x, 0) for x in v) + "]"
            if "\n" not in flat and lead + len(flat) + trail <= JS_WIDTH:
                return flat
        return "[\n" + "".join(inner + js_value(x, indent + 2) + ",\n" for x in v) + pad + "]"
    if isinstance(v, dict):
        return "{\n" + "".join(inner + js_pair(k, x, indent + 2, ": ") + ",\n" for k, x in v.items()) + pad + "}"
    raise TypeError("cannot write {!r} as JS".format(type(v)))


def js_pair(key, v, indent, join):
    """`key: value` (join ': ') or `const NAME = value` (join ' = ') on a line
    that starts at `indent`, broken after the key where prettier breaks it."""
    lead = indent + len(key) + len(join)
    text = js_value(v, indent, lead)
    short = join == ": " and len(key) < JS_SHORT_KEY
    if isinstance(v, str) and text.startswith("'") and not short and lead + len(text) + 1 > JS_WIDTH:
        return key + join.rstrip() + "\n" + " " * (indent + 2) + text
    return key + join + text


def lesson_id(ll, slug):
    slug = "-".join(slug.split("-")[:14])
    return "ll{}-{}".format(ll, slug)


def _heading(title):
    """A movement's heading as the app's reader and presenter find it: capitals,
    and no mark that ends a sentence (measured 2026-12-15: "1. Title Case. ..."
    gave lessonPoints() 0 points on a real lesson and "1. TITLE. ..." gave 4,
    and presenter-notes-carry-the-lesson refused the lesson)."""
    return re.sub(r"[.!?:;\s]+$", "", str(title).strip()).upper()


def _under(title, text):
    """The movement's text without its own heading said again as its first line."""
    t = str(text).strip()
    first, _, rest = t.partition("\n")
    same = re.sub(r"\W+", "", first).lower() == re.sub(r"\W+", "", str(title)).lower()
    return rest.strip() if (same and rest.strip()) else t


def story_entries(obj):
    """The lesson's stories as the app carries them (kind, tone, title, body, verse)."""
    out = []
    for i, st in enumerate(obj.get("stories") or []):
        if not isinstance(st, dict):
            continue
        e = {"kind": st.get("kind") or "parable", "tone": st.get("tone") or ("light" if i == 0 else "solemn"),
             "title": str(st.get("title") or "").strip(), "body": str(st.get("body") or "").strip()}
        for k in ("verse", "source"):
            if str(st.get(k) or "").strip():
                e[k] = str(st[k]).strip()
        out.append(e)
    return out


def compose_lesson(obj):
    """The full lesson string from its parts: intro, the numbered movements
    (numbered HERE, so a merge of movements from different writers still reads
    1, 2, 3...), and the close."""
    mv = ["{}. {}. {}".format(i, _heading(m["title"]), _under(m["title"], m["text"]))
          for i, m in enumerate(obj["movements"], 1)]
    return "\n\n".join([obj["lesson_intro"].strip()] + mv + [obj["lesson_close"].strip()])


PRAYER_CLOSE = "In Jesus\u2019 Name, Amen."
_PRAYER_CLOSES = re.compile(
    r"in\s+(the\s+name\s+of\s+jesus|jesus[\u2019']?s?\s+name)[^.!]*[.!]?\s*amen[.!]?\s*$", re.IGNORECASE)
_QUOTE_MARKS = ('"', "\u201c", "\u201d")


def lesson_prayer(obj):
    """The prayer a writer wrote with the lesson (Darrell 2026-12-07: "All
    lessons should have a prayer in the end... In Jesus Name", "In context
    prayer based on the lessons"), or '' when it may not be carried.

    The prayer is NOT part of the composed lesson the verse gates read, so it
    may hold no quotation at all: one with a quotation mark is left out, and
    the app prays the house's prayer for that lesson instead
    (app/src/lib/lesson-prayer.js). A prayer that forgot its close is given
    it; nothing here refuses a build."""
    p = obj.get("prayer") if isinstance(obj, dict) else None
    if not isinstance(p, str) or not p.strip():
        return ""
    p = " ".join(p.split())
    if any(q in p for q in _QUOTE_MARKS):
        return ""
    if _PRAYER_CLOSES.search(p):
        return p
    p = p.rstrip(" ,;:")
    if p[-1:] not in ".!?":
        p += "."
    return p + " " + PRAYER_CLOSE


_ROS_SMALL = frozenset("a an and as at but by for from in into nor of on or the to with".split())


def _ros_title(title):
    """A movement title as the run of show names it: title case, small words low."""
    words = str(title).strip().rstrip(".!?:;").lower().split()
    return " ".join(w if (i and w in _ROS_SMALL) else re.sub(r"^([^a-z]*)([a-z])", lambda m: m.group(1) + m.group(2).upper(), w)
                    for i, w in enumerate(words))


def run_of_show(obj):
    """facilitator.howToRun, laid out from what the lesson already holds (DR-1979):
    its anchor verses read aloud, its movements in their own order across the
    middle forty minutes, then the talking points and the quiz. Nothing new is
    taught. Measured 2026-12-16: without it every builder lesson counted as
    waiting in the library ratchet (DR-1266) and failed the build. The same
    shape is scripts/lib/run-of-show.mjs, which backfilled the lessons this
    builder had already landed."""
    refs = [r.strip() for r in str((obj.get("anchor") or {}).get("ref") or "").split(";") if r.strip()]
    said = refs[0] if len(refs) == 1 else (", ".join(refs[:-1]) + " and " + refs[-1] if refs else "")
    parts = ["Sixty minutes.", "0-10: read {} aloud.".format(said) if said else "0-10: read the anchor verses aloud."]
    titles = [_ros_title(m.get("title", "")) for m in (obj.get("movements") or []) if str(m.get("title", "")).strip()]
    n = len(titles)
    for i, t in enumerate(titles):
        a = int(round(10 + 40.0 * i / n + 1e-9))
        b = int(round(10 + 40.0 * (i + 1) / n + 1e-9))
        parts.append("{}-{}: {}.".format(a, b, t))
    if not n:
        parts.append("10-50: the lesson, read and talked through section by section.")
    parts.append("50-60: the talking points, then the quiz.")
    return " ".join(parts)


def lesson_module(obj, ll):
    """The committed lesson object, in the series' key order. A lesson whose
    writer wrote a prayer carries it last; one without is prayed for by the app."""
    module = _lesson_module_core(obj, ll)
    prayer = lesson_prayer(obj)
    if prayer:
        module["prayer"] = prayer
    return module


def _lesson_module_core(obj, ll):
    q = [{"q": x["q"], "options": list(x["options"]), "answer": int(x["answer"]), "explain": x["explain"]}
         for x in obj["quiz"]["questions"]]
    return {
        "id": lesson_id(ll, obj["slug"]),
        "title": obj["title"],
        "bigIdea": obj["bigIdea"],
        "inApp": obj["inApp"],
        "anchor": {"ref": obj["anchor"]["ref"], "theme": obj["anchor"]["theme"]},
        "benefits": list(obj["benefits"]),
        "stories": story_entries(obj),
        "levels": {b: obj["levels"][b] for b in gates.FULL_BANDS},
        "quiz": {"questions": q},
        "facilitator": {"talkingPoints": list(obj["facilitator"]["talkingPoints"]), "howToRun": run_of_show(obj)},
        "lesson": compose_lesson(obj),
    }


def lesson_file_js(module, ll, dr, date, rows, version):
    """app/src/lib/living-lessons/<id>.js as living-lessons-per-file.js requires it:
    ORDER is the number in the id, ADDED the day, the default export the lesson."""
    head = [
        "// L{} — {} (DR-{:04d}).".format(ll, module["title"], dr),
        "// Built on the NAS by the lesson builder (DR-0669) from agent_inbox row(s)",
        "// {}.".format(", ".join(str(r["id"]) for r in rows)),
        "// Written by {} ({}). Every quoted span was read against the in-repo KJV".format(
            version["writer"], version.get("family", "")),
        "// (app/public/bible/kjv) before the push; its own test pins each one.",
        "",
        "export const ORDER = {};".format(int(ll)),
        "export const ADDED = {};".format(js_str(date)),
        "",
        "export default " + js_value(module, 0) + ";",
        "",
    ]
    return "\n".join(head)


def module_js(module):
    return "  " + js_value(module, 2) + ",\n"


def insert_module(src, js):
    start = src.index("export const LIVING_LESSONS_MODULES = [")
    end = src.index("\n];\n", start)
    return src[:end + 1] + js + src[end + 1:]


# DERIVED COUNTS (DR-0677, #1848): LIVING_LESSONS_META.weeks is a getter over
# the modules, the school totals derive from the registry, and the baselines'
# lesson counts are no longer pinned. A new lesson then edits NO count line:
# every bump below detects that regime and does nothing.
DERIVED_WEEKS = re.compile(r"get weeks\(\)\s*\{\s*return\s+LIVING_LESSONS_MODULES\.length")


def bg_wednesday(rows):
    """(date, video id) when this teaching is Bishop Gwin's own Wednesday
    message (bg-message-lessons.py, DR-1433), else None. Pure."""
    for r in rows or []:
        tags = [str(t) for t in (r.get("tags") or [])]
        if "bg-message" not in tags or "service-type:wednesday" not in tags:
            continue
        date = next((t[len("service-date:"):] for t in tags if t.startswith("service-date:")), "")
        vid = next((t[len("bg-message:"):] for t in tags if t.startswith("bg-message:")), "")
        if date and vid:
            return date, vid
    return None


def register_bg_session(src, lesson_id, date, vid, dr):
    """Append one entry to BIBLE_STUDY_SESSION_LESSONS (app/src/lib/bible-study-
    session.js) for a Wednesday lesson Bishop Gwin taught. Idempotent: a lesson
    already listed is left as it is. Pure."""
    if "id: '{}'".format(lesson_id) in src:
        return src
    marker = "export const BIBLE_STUDY_SESSION_LESSONS = Object.freeze(["
    start = src.find(marker)
    end = src.find("\n]);", start)
    if start < 0 or end < 0:
        raise BuildFailed("bible-study-session.js has no BIBLE_STUDY_SESSION_LESSONS list to add to")
    entry = (
        "\n  Object.freeze({{\n"
        "    id: '{id}',\n"
        "    file: 'living-lessons-class.js',\n"
        "    date: '{date}',\n"
        "    teacher: 'BG',\n"
        "    evidence: 'its source: Bishop Lloyd E. Gwin\\'s own Wednesday Bible Study, video {vid}, which the church\\'s archive and channel name him as preaching; filed by bg-message-lessons on the NAS ({dr}, DR-1433)',\n"
        "  }}),"
    ).format(id=lesson_id, date=date, vid=vid, dr=dr)
    return src[:end] + entry + src[end:]


def bg_message(rows):
    """(date, service, video id) when this teaching is one of Bishop Gwin's own
    messages, any service (DR-2032), else None. Pure."""
    for r in rows or []:
        tags = [str(t) for t in (r.get("tags") or [])]
        if "bg-message" not in tags:
            continue
        date = next(
            (t[len("service-date:") :] for t in tags if t.startswith("service-date:")),
            "",
        )
        service = next(
            (t[len("service-type:") :] for t in tags if t.startswith("service-type:")),
            "",
        )
        vid = next(
            (t[len("bg-message:") :] for t in tags if t.startswith("bg-message:")), ""
        )
        if date and vid:
            return date, service or "message", vid
    return None


def register_bg_message(src, lesson_id, date, service, vid):
    """Append one line to BISHOP_GWIN_MESSAGE_LESSONS (app/src/lib/bishop-gwin-
    message-lessons.js): the list his portrait, cover and name follow (DR-2032).
    Idempotent. Pure."""
    if "id: '{}'".format(lesson_id) in src:
        return src
    start = src.find("export const BISHOP_GWIN_MESSAGE_LESSONS = Object.freeze([")
    end = src.find("\n]);", start)
    if start < 0 or end < 0:
        raise BuildFailed(
            "bishop-gwin-message-lessons.js has no BISHOP_GWIN_MESSAGE_LESSONS list to add to"
        )
    entry = "\n  Object.freeze({{ id: '{}', date: '{}', service: '{}', video: '{}' }}),".format(
        lesson_id, date, service, vid
    )
    return src[:end] + entry + src[end:]


def counts_derived(living_src):
    """True when the Living Lessons count is derived from the data (DR-0677)."""
    return bool(DERIVED_WEEKS.search(living_src or ""))


def bump_weeks(src, ll, title, date):
    """(src, n). n is None when the count is derived: nothing to edit."""
    if counts_derived(src):
        return src, None
    m = re.search(r"weeks: (\d+), // ", src)
    if not m:
        raise ValueError("LIVING_LESSONS_META.weeks not found")
    n = int(m.group(1)) + 1
    return src[:m.start()] + "weeks: {}, // L{} {} ({}) · ".format(n, ll, title, date) + src[m.end():], n


def insert_date(src, lid, date, dr):
    start = src.index("export const LIVING_LESSONS_ADDED = {")
    end = src.index("\n};", start)
    line = "\n  {}: '{}', // added with the lesson on the NAS (DR-{:04d})".format(js_str(lid), date, dr)
    return src[:end] + line + src[end:]


def bump_json_count(text, key):
    """Used only while the counts are pinned; a key that is gone is left gone."""
    m = re.search(r'"{}": (\d+)'.format(re.escape(key)), text)
    if not m:
        return text
    return text[:m.start(1)] + str(int(m.group(1)) + 1) + text[m.end(1):]


CROSS_A = re.compile(r"(courseLessonCount\(c\), 0\)\)\.toBe\()(\d+)(\))")
CROSS_B = re.compile(r"(d\.lessons, 0\)\)\.toBe\()(\d+)(\))")


def bump_crosslist(text, ll, title, dr, date):
    """(text, n). n is None when the totals are derived (no literal pins)."""
    a, b = CROSS_A.search(text), CROSS_B.search(text)
    if not a and not b:
        return text, None
    if not (a and b) or a.group(2) != b.group(2):
        raise ValueError("learn-crosslist totals not found or not equal")
    n = int(a.group(2)) + 1
    line_start = text.rfind("\n", 0, a.start()) + 1
    indent = re.match(r"\s*", text[line_start:]).group(0)
    note = "{}// And to {} on {} for L{} ({}, DR-{:04d}), built on the NAS,\n{}// a lesson into the existing Living Lessons course, so only the total moves.\n".format(
        indent, n, date, ll, title.replace("\n", " ")[:80], dr, indent)
    text = text[:line_start] + note + text[line_start:]
    text = CROSS_A.sub(lambda m: m.group(1) + str(n) + m.group(3), text, count=1)
    text = CROSS_B.sub(lambda m: m.group(1) + str(n) + m.group(3), text, count=1)
    return text, n


def dr_filename(dr, slug):
    return "DR-{:04d}-{}.md".format(dr, "-".join(slug.split("-")[:14]))


def dr_markdown(dr, ll, module, version, versions, group, date, provenance):
    lines = [
        "# DR-{:04d} — L{}: {}".format(dr, ll, module["title"]),
        "",
        "- **Status:** accepted",
        "- **Tier:** B",
        "- **Type:** word",
        "- **Date:** {}".format(date),
        "- **Scope:** `{}{}.js` (L{}, new, one file to a lesson); `app/src/__tests__/living-lessons-l{}-verses.test.js` (new).".format(
            PER_FILE, module["id"], ll, ll),
        "- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS",
        "- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).",
        "",
        "## Context",
        "",
        provenance,
        "",
        "## What was measured",
        "",
        "The same prompt (sha256 `{}`) went to {} writer(s). Every version was gated the same way; the verse gate is a hard stop.".format(
            version["prompt_sha256"], len(versions)),
        "",
        "| Writer | Family | Verse spans verbatim | Gates | Elapsed |",
        "| --- | --- | --- | --- | --- |",
    ]
    for v in versions:
        g = v.get("gates") or {}
        vg = g.get("verse") or {}
        lines.append("| {} | {} | {} / {} | {} | {} ms |".format(
            v.get("writer"), v.get("family"), vg.get("verbatim", 0), vg.get("spans", 0),
            "passed" if g.get("passed") else "failed" if v.get("ok") else "no draft: " + str(v.get("error", ""))[:60].replace("|", "/"),
            v.get("elapsed_ms", 0)))
    lines += [
        "",
        "## Impact",
        "",
        "The teaching reaches the reader as L{} without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.".format(ll),
        "",
        "## Decision",
        "",
        "**Placement: Living Lessons, L{}.** Shipped version: **{}** ({}). {}".format(ll, version["writer"], version.get("selection_why", ""), version["body"].get("dr_summary", "")),
        "",
        "Movements, Word first:",
        "",
    ]
    for i, mv in enumerate(version["body"].get("movements") or [], 1):
        lines.append("{}. {}".format(i, mv.get("title", "") if isinstance(mv, dict) else mv))
    lines += [
        "",
        "## Verification",
        "",
        "- Every quoted span re-verified against `app/public/bible/kjv` before the push: {} of {} verbatim.".format(
            (version["gates"].get("verse") or {}).get("verbatim"), (version["gates"].get("verse") or {}).get("spans")),
        "- Pinned in `living-lessons-l{}-verses.test.js`, with a proven-to-catch one-word change.".format(ll),
        "- Rows: {}.".format(", ".join("`{}`".format(r["id"]) for r in group)),
        "- re-review: {}".format((datetime.date.fromisoformat(date) + datetime.timedelta(days=30)).isoformat()),
        "",
    ]
    return "\n".join(lines)


INDEX_ROW_MAX = 700  # scripts/record-length-guard.mjs: a row is read at a glance


def index_row(dr, fname, ll, title, summary):
    """The lesson's INDEX row, its summary cut at a word so the whole row fits the
    ratchet (measured 2026-12-15: the L406 row was 722 characters and
    record-length-guard refused the lesson's pull request)."""
    s = re.sub(r"\s+", " ", summary).replace("|", "/").strip()[:400]
    row = "| [DR-{:04d}]({}) | **L{}: {}.** Built on the NAS lesson builder (DR-0669). {} | accepted | B | Living Lessons | WORD-FIRST, VERIFICATION-DOCTRINE |"
    full = row.format(dr, fname, ll, title.replace("|", "/"), s)
    over = len(full) - INDEX_ROW_MAX
    if over > 0:
        s = s[: max(0, len(s) - over)].rsplit(" ", 1)[0].rstrip(" ,;:") if len(s) > over else ""
        full = row.format(dr, fname, ll, title.replace("|", "/"), s)
    return full


def update_index(text, row, dr, slug, date):
    rows = [(int(m.group(1)), m.start()) for m in re.finditer(r"^\| \[DR-(\d{4})\]", text, re.M)]
    if not rows:
        raise ValueError("INDEX.md has no DR rows")
    top = max(rows)
    # Directly after the highest-numbered row, where the newest rows gather
    # (the table below it is older rows kept in the order they merged).
    line_end = text.index("\n", top[1])
    text = text[:line_end + 1] + row + "\n" + text[line_end + 1:]
    m = re.search(r"\*\*Next ID:\*\* DR-(\d{4})\.", text)
    if m:
        # Only an INDEX from before DR-1477 still types a number here. Since
        # then the pointer is one derived sentence with no number, this search
        # finds nothing, and the line is left exactly as it is.
        nxt = max(top[0], dr) + 1
        text = text[:m.start()] + "**Next ID:** DR-{:04d}. (DR-{:04d} = {}, {}, built on the NAS.)".format(
            nxt, dr, slug, date) + text[m.end():]
    return text


# =============================================================================
# pure: the pinned verse test
# =============================================================================

def pick_catch(module):
    """(field, span, mutated) for the proven-to-catch: a quoted span in the
    lesson body (or a band) with one word of four letters or more changed."""
    fields = [("lesson", module["lesson"])] + [("levels." + b, module["levels"][b]) for b in gates.FULL_BANDS]
    for field, text in fields:
        for m in gates.SPAN_WITH_REFERENCE.finditer(text):
            span = m.group(1)
            w = re.search(r"\b[a-z]{4,}\b", span)
            if w:
                return field, span, span[:w.start()] + "xyzzy" + span[w.end():]
    return None


def verse_test_js(module, ll, dr, date, rows, version):
    spans = []
    for s in gates.referenced_spans(module):
        if s["quoted"] not in spans:
            spans.append(s["quoted"])
    catch = pick_catch(module)
    if not catch:
        raise ValueError("no quoted span to prove the gate with")
    field, span, mutated = catch
    if field == "lesson":
        broken = "{ ...L(), lesson: L().lesson.replace(CATCH_FROM, CATCH_TO) }"
    else:
        band = field.split(".")[1]
        broken = "{ ...L(), levels: { ...L().levels, %s: L().levels.%s.replace(CATCH_FROM, CATCH_TO) } }" % (band, band)
    head = [
        "// @vitest-environment node",
        "// =============================================================================",
        "// L{} — {}".format(ll, module["title"]),
        "// =============================================================================",
        "// Built on the NAS by the lesson builder (DR-0669; this lesson DR-{:04d}) from".format(dr),
        "// agent_inbox row(s) {}.".format(", ".join(r["id"] for r in rows)),
        "// Written by {} ({}); every quoted span was re-verified against the in-repo".format(version["writer"], version.get("family", "")),
        "// KJV (app/public/bible/kjv) before the push. Every span is pinned below so a",
        "// later edit cannot soften it, and a one-word change is proven to fail.",
        "import { describe, it, expect } from 'vitest';",
        "import { LIVING_LESSONS_MODULES, LIVING_LESSONS_META } from '../lib/living-lessons-class.js';",
        "import { LIVING_LESSONS_ADDED } from '../lib/living-lessons-dates.js';",
        "import { scanQuotedVerses } from '../../../scripts/quoted-verse-is-the-verse.mjs';",
        "import { quotedTexts } from '../../../scripts/quotation-integrity.mjs';",
        "import { measureFullness, FULL_BANDS, FULL_FLOOR } from '../../../scripts/full-levels.mjs';",
        "import { measureLesson, isInverted, breachesChildCeiling, NEW_LESSON_CHILD_CEILING } from '../../../scripts/reading-level.mjs';",
        "import { measureDifferentiation, DIFF_CEILING } from '../../../scripts/band-differentiation.mjs';",
        "import { namesItsLesson } from '../../../scripts/title-in-narrative.mjs';",
        "",
        "const ID = {};".format(js_str(module["id"])),
        "const L = () => {",
        "  const m = LIVING_LESSONS_MODULES.find((x) => x.id === ID);",
        "  expect(m, 'L{} must be in the series').toBeTruthy();".format(ll),
        "  return m;",
        "};",
        "const ALL = () =>",
        "  quotedTexts(L())",
        "    .map(([, t]) => t)",
        "    .join(' ');",
        js_pair("const SPANS", spans, 0, " = ") + ";",
        js_pair("const CATCH_FROM", span, 0, " = ") + ";",
        js_pair("const CATCH_TO", mutated, 0, " = ") + ";",
        "",
        "describe('L{} is really in the series', () => {{".format(ll),
        "  it('carries all the fields and four authored bands', () => {",
        "    const m = L();",
        "    expect(m.title).toBe({});".format(js_str(module["title"])),
        "    for (const f of ['bigIdea', 'inApp', 'lesson']) expect(typeof m[f]).toBe('string');",
        "    expect(m.quiz.questions.length).toBe({});".format(len(module["quiz"]["questions"])),
        "    expect(m.facilitator.talkingPoints.length).toBe({});".format(len(module["facilitator"]["talkingPoints"])),
        "    for (const b of FULL_BANDS) expect(typeof m.levels[b], `${b} must be authored`).toBe('string');",
        "  });",
        "",
        "  it('the week count equals the module count, and the lesson carries its day', () => {",
        "    expect(LIVING_LESSONS_META.weeks).toBe(LIVING_LESSONS_MODULES.length);",
        "    expect(LIVING_LESSONS_ADDED[ID]).toBe('{}');".format(date),
        "  });",
        "});",
        "",
        "describe('every quoted span is the verse it names', () => {",
        "  it('the whole lesson resolves verbatim, on every surface', () => {",
        "    const scan = scanQuotedVerses([L()], quotedTexts);",
        "    expect(scan.spans).toBeGreaterThanOrEqual({});".format(len(spans)),
        "    expect(scan.faults.map((f) => `${f.where} :: ${f.kind} :: ${f.ref || ''}`)).toEqual([]);",
        "    expect(scan.verbatim).toBe(scan.spans);",
        "  });",
        "",
        "  it('every double-quoted span carries its reference; straight quotes; no ellipsis, record id or percentage', () => {",
        "    for (const [where, text] of quotedTexts(L())) {",
        "      const quotes = (String(text).match(/\"([^\"]+)\"/g) || []).length;",
        "      const withRef = (String(text).match(/\"([^\"]+)\"\\s*\\(([1-3]?\\s?[A-Za-z]+(?: of [A-Za-z]+)*)\\s+(\\d+):([\\d\\-,\\s]+)\\)/g) || []).length;",
        "      expect(withRef, `${where}: ${quotes} quoted spans, ${withRef} with a reference`).toBe(quotes);",
        "      for (const span of String(text).matchAll(/\"([^\"]+)\"/g)) expect(/\\.\\.\\.|…/.test(span[1]), `${where} elides`).toBe(false);",
        "      expect(/DR-\\d{4}/.test(text), `${where} recites a record id`).toBe(false);",
        "      expect(/\\d\\s*%/.test(text), `${where} states a percentage`).toBe(false);",
        "    }",
        "    expect(ALL().includes('\u201c') || ALL().includes('\u201d')).toBe(false);",
        "  });",
        "",
        "  it('every span it was built with is still in the lesson, word for word', () => {",
        "    for (const s of SPANS) expect(ALL()).toContain(s);",
        "  });",
        "",
        "  it('PROVEN-TO-CATCH: one changed word inside a quotation fails the verse gate', () => {",
        "    const broken = {};".format(broken),
        "    expect(scanQuotedVerses([broken], quotedTexts).faults.length).toBeGreaterThan(0);",
        "  });",
        "});",
        "",
        "describe('our voice keeps the bindings', () => {",
        "  it('says Yahweh in our own voice: no generic \"God\" and no capitalised adversary name outside a quotation', () => {",
        # The same two names the voice gate lets stand (GOD_SHAPES, DR-1672): measured
        # 2026-12-16, L408 passed the gate on a congregation's own name and failed here.
        "    const prose = ALL()",
        "      .replace(/\"[^\"]*\"/g, ' ')",
        "      .replace(/Church\\s+of\\s+the\\s+Living\\s+God\\b/g, ' ')",
        "      .replace(/\\bGod\\s+of\\s+[A-Z]/g, ' ');",
        "    expect(prose.match(/\\bGod\\b/g)).toBe(null);",
        "    expect(/\\b(Satan|Lucifer|Devil|Baal)\\b/.test(prose)).toBe(false);",
        "  });",
        "",
        "  it('every band and the lesson end with the confession', () => {",
        "    for (const t of [L().lesson, ...FULL_BANDS.map((b) => L().levels[b])]) {",
        "      expect(t.trimEnd().endsWith('Jesus is the Lamb of Yahweh and the Eternal Son of Yahweh.')).toBe(true);",
        "    }",
        "  });",
        "});",
        "",
        "describe('the register is ordered, and measured rather than asserted', () => {",
        "  it('every band clears its full-levels floor', () => {",
        "    const f = measureFullness(L());",
        "    for (const b of FULL_BANDS) expect(f.bands[b].share, b).toBeGreaterThanOrEqual(FULL_FLOOR[b]);",
        "  });",
        "  it('the grades ascend and the child band is held to the age', () => {",
        "    const m = measureLesson(L());",
        "    expect(isInverted(m), JSON.stringify(m.bands)).toBe(false);",
        "    expect(breachesChildCeiling(m, NEW_LESSON_CHILD_CEILING)).toBe(false);",
        "  });",
        "  it('the four bands are genuinely different texts', () => {",
        "    const d = measureDifferentiation(L());",
        "    expect(d).toBeTruthy();",
        "    expect(d.worst).toBeLessThan(DIFF_CEILING);",
        "  });",
        "  it('every band names its own lesson near its start', () => {",
        "    for (const b of FULL_BANDS) expect(namesItsLesson(L().title, L().levels[b]), b).toBe(true);",
        "  });",
        "});",
        "",
    ]
    return "\n".join(head)


def failure_lines(gate_results, limit=30):
    """What a failed draft got wrong, in words a writer can act on -- read from
    the stored gate results, deterministic."""
    g = gate_results or {}
    out = []
    for f in (g.get("verse") or {}).get("faults") or []:
        if f.get("kind") == "not-the-verse":
            out.append('({}) was quoted as "{}" but the verse reads: {}'.format(f.get("ref"), f.get("quoted"), f.get("verse")))
        else:
            out.append("({}) {}".format(f.get("ref"), f.get("kind")))
    for k in ("quotation", "voice", "process", "repeat", "depth", "structure"):
        out.extend((g.get(k) or {}).get("problems") or [])
    rg = g.get("repo_gates") or {}
    if (rg.get("processLanguage") or {}).get("passed") is False:
        out.append("these sentences tell the reader our research errand instead of the subject; state what the "
                   "record shows, or leave the point out: " + "; ".join(rg["processLanguage"].get("sentences") or []))
    if (rg.get("fullLevels") or {}).get("passed") is False:
        out.append("these bands are too short against the full lesson (own words, quotations removed): "
                   + ", ".join(rg["fullLevels"].get("short") or []))
    if (rg.get("title") or {}).get("passed") is False:
        out.append("these bands do not name the lesson's title near their start: " + ", ".join(rg["title"].get("unnamed") or []))
    if (rg.get("readingLevel") or {}).get("passed") is False:
        out.append("reading levels must rise child < youth < teen < senior, and the child band must read at grade 5 or below")
    if (rg.get("differentiation") or {}).get("passed") is False:
        out.append("the bands repeat each other; each band must be its own telling")
    return out[:limit]


def _earlier_records(group, data_dir, current_build):
    """Every stored version record of this teaching's EARLIER builds on this NAS."""
    out = []
    for r in group:
        for t in r.get("tags") or []:
            if not str(t).startswith("build-group:") or t[12:] == current_build:
                continue
            try:
                with open(os.path.join(data_dir, "versions", t[12:] + ".json"), encoding="utf-8") as f:
                    recs = json.load(f)
            except (OSError, ValueError):
                continue
            if isinstance(recs, list):
                out.extend(x for x in recs if isinstance(x, dict))
    return out


def previous_failures(group, data_dir, current_build):
    """The failure lines of this teaching's earlier builds on this NAS."""
    out = []
    for rec in _earlier_records(group, data_dir, current_build):
        out.extend(failure_lines(rec.get("gate_results")))
    seen, uniq = set(), []
    for x in out:
        if x not in seen:
            seen.add(x)
            uniq.append(x)
    return uniq[:30]


def best_previous_draft(group, data_dir, current_build):
    """The CLOSEST earlier draft of this teaching, for repair instead of a fresh
    write -- or None when there is none to repair.

    WHY (2026-11-26, DR-1696, measured). Five informed attempts per teaching
    produced the SAME fault classes every time: across the 32 rows still waiting,
    `not-the-verse` on 27 and the bare generic "God" on 26. Reading the prompt
    rather than guessing at it, `build_prompt()` carries the standard, the
    verbatim KJV verses, the fault list and the teaching -- and NOT the draft that
    failed. So every attempt wrote a fresh 2000+ word lesson carrying 100+
    quotations, told only "a previous draft failed these checks".

    That cannot converge, and the arithmetic says why: a clean draft needs EVERY
    quotation right at once, so per-draft success is roughly the per-quotation
    accuracy raised to the hundredth power. At 99% per quotation that is about
    37% per draft; at 97% it is about 5%. Fixing the named verse while the other
    hundred are rewritten from scratch re-rolls the dice rather than narrowing.
    Five independent rolls is exactly what was observed, and the queue went 33 to
    32 across a full rebuild of 29 teachings.

    So the retry REPAIRS. Chooses the earlier draft with the fewest problems --
    fewest first, then the most recent of those -- because repairing the closest
    draft is the shortest path to a clean one. Only a draft that is a dict with
    the lesson verdict can be repaired; anything else answers None and the build
    writes fresh exactly as before.
    """
    best, best_score = None, None
    for rec in _earlier_records(group, data_dir, current_build):
        body = rec.get("body")
        if not isinstance(body, dict) or body.get("verdict") != "lesson":
            continue
        g = rec.get("gate_results") or {}
        if not isinstance(g, dict) or g.get("passed"):
            # A draft that PASSED was published; it is not a repair candidate.
            continue
        score = len(failure_lines(g, limit=10 ** 6))
        # Fewest problems wins; a later record of the same score replaces an
        # earlier one, so the most recent of the closest drafts is chosen.
        if best_score is None or score <= best_score:
            best, best_score = body, score
    return best


def provenance_text(group, owners=OWNER_IDS):
    parts = []
    for r in group:
        tags = r.get("tags") or []
        who = "Darrell" if str(r.get("created_by")) in owners else "a member (approved by the Governor)"
        if "class-question" in tags:
            who = "a child in our classes, whose name was never kept"
        how = "spoken and transcribed by Whisper on our own machines" if "voice-transcript" in tags else "typed"
        rung = next((t[8:] for t in tags if str(t).startswith("whisper:")), "")
        parts.append("Row `{}` ({}, {}{}, {}).".format(r["id"], who, how, " on " + rung if rung else "", str(r.get("created_at", ""))[:19]))
    return ("On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. "
            + " ".join(parts) + " The rows are one teaching (DR-0610).")


# =============================================================================
# the brakes
# =============================================================================

def kill_state(mirror=MIRROR):
    """(stopped, why) -- the deterministic stop-paths (DR-0248)."""
    armed = os.path.join(mirror, "infra", "nas-loops", "ARMED-BY-RECORD")
    if not os.path.isfile(armed):
        return True, "ARMED-BY-RECORD is gone from infra/nas-loops: the fleet is disarmed by record"
    try:
        with open(os.path.join(mirror, "infra", "nas-loops", "services.json"), encoding="utf-8") as f:
            doc = json.load(f)
    except (OSError, ValueError) as e:
        return True, "services.json unreadable ({}): stopping rather than guessing".format(e)
    entry = next((s for s in doc.get("services", []) if s.get("name") == SERVICE_NAME), None)
    if not entry:
        return True, "services.json has no {} entry".format(SERVICE_NAME)
    if not entry.get("enabled"):
        return True, "services.json {} is enabled:false".format(SERVICE_NAME)
    return False, "armed by record"


def _pid_alive(pid):
    try:
        os.kill(pid, 0)
        return True
    except OSError as e:
        return e.errno == errno.EPERM


def acquire_row_lock(data_dir, row_id, now=None, max_age=BUILD_MAX_SECONDS + 120):
    """O_EXCL lock file per row: True if we hold it now. A lock whose process
    is gone, or that is older than the build budget, is broken once."""
    now = now if now is not None else time.time()
    d = os.path.join(data_dir, "locks")
    os.makedirs(d, exist_ok=True)
    p = os.path.join(d, re.sub(r"[^A-Za-z0-9-]", "", row_id) + ".lock")
    for _ in range(2):
        try:
            fd = os.open(p, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o644)
            with os.fdopen(fd, "w") as f:
                f.write("{} {}".format(os.getpid(), int(now)))
            return True
        except OSError as e:
            if e.errno != errno.EEXIST:
                raise
            try:
                with open(p) as f:
                    pid_s, t_s = (f.read().split() + ["0", "0"])[:2]
                pid, t = int(pid_s), int(t_s)
            except (OSError, ValueError):
                pid, t = 0, 0
            if (pid and _pid_alive(pid)) and now - t <= max_age:
                return False
            try:
                os.remove(p)
            except OSError:
                return False
    return False


def release_row_lock(data_dir, row_id):
    try:
        os.remove(os.path.join(data_dir, "locks", re.sub(r"[^A-Za-z0-9-]", "", row_id) + ".lock"))
    except OSError:
        pass


# After a budget kill, how long the build's pipes may drain before they are let go (DR-1777).
DRAIN_SECONDS = 5


def run_with_budget(argv, seconds, stdin_bytes=b"", env=None):
    """Run a build in its own process group with a wall-clock budget.
    Returns {"timed_out": bool, "code": int|None, "stdout": str, "stderr": str}.
    On overrun the WHOLE group is killed (a hung writer cannot outlive it)."""
    p = subprocess.Popen(argv, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                         start_new_session=True, env=env)
    try:
        out, err = p.communicate(stdin_bytes, timeout=seconds)
        return {"timed_out": False, "code": p.returncode, "stdout": out.decode("utf-8", "replace"),
                "stderr": err.decode("utf-8", "replace")}
    except subprocess.TimeoutExpired:
        try:
            os.killpg(p.pid, signal.SIGKILL)
        except OSError:
            p.kill()
        # DR-1777: a helper the writer started in its OWN session is outside the group killpg
        # just ended; if it still holds stdout, a bare communicate() waits for an EOF that never
        # comes, the slot never frees and every later claim waits behind it. Drain for a bounded
        # moment, then let the pipes go: the build is over either way.
        try:
            out, err = p.communicate(timeout=DRAIN_SECONDS)
        except subprocess.TimeoutExpired:
            out, err = b"", b""
            for pipe in (p.stdin, p.stdout, p.stderr):
                try:
                    if pipe:
                        pipe.close()
                except OSError:
                    pass
            try:
                p.wait(timeout=DRAIN_SECONDS)
            except subprocess.TimeoutExpired:
                pass
        return {"timed_out": True, "code": None, "stdout": (out or b"").decode("utf-8", "replace"),
                "stderr": (err or b"").decode("utf-8", "replace")}


# =============================================================================
# the build (one teaching). Every external call goes through `db`, `git`,
# `writers` and `hosted`, so the tests drive the whole road without a network.
# =============================================================================

# =============================================================================
# THE REPAIR PASS (DR-1824) -- a refused draft is re-read by today's editor and
# today's gates, with no writer at all.
#
# MEASURED 2026-12-08 on the house census: 26 rows wait as `gates`, 15 of them
# at the 12-failure ceiling where nothing offers them again, and 64 more wait
# out a vendor's limit. Every one of those builds stored its closest draft on
# this NAS (versions/<build>.json). The editor that puts a verse back word for
# word and says Yahweh in our voice (DR-1710) and the two allowances since
# (DR-1672, DR-1806) all landed AFTER many of those drafts were refused -- and
# the only door back to them was a fresh write by a writer at its limit.
#
# So: the closest stored draft goes through the editor and every gate again.
# If it passes, it ships like any lesson. If it does not, the row is stamped
# with the code that tried it and the gates still refusing it, and NOTHING is
# spent: no writer, no attempt, no failure tag.
#
# BRAKES (the deterministic class, DR-0248). Budget: REPAIR_PER_SWEEP rows a
# sweep, each row once per builder code, inside the child's wall-clock budget.
# Lock: the same row lock and claim every build takes. Stop-paths: the
# builder's own kill state, and LESSON_REPAIR=off in lesson-builder.env.
# =============================================================================
REPAIR_WRITER = "house-editor"
REPAIR_PER_SWEEP = int(os.environ.get("LESSON_REPAIR_PER_SWEEP", "2"))
REPAIR_GATES = ("structure", "verse", "quotation", "voice", "process", "repeat", "depth")
_REPAIR_CODE = "repair-code:"
_REPAIR_LEFT = "repair-left:"


def repair_on(env=None):
    return str((os.environ if env is None else env).get("LESSON_REPAIR", "on")).strip().lower() != "off"


def repair_left(gate_results):
    """Which gates still refuse a draft, in this file's own words (never prose)."""
    g = gate_results if isinstance(gate_results, dict) else {}
    left = [k for k in REPAIR_GATES if isinstance(g.get(k), dict) and g[k].get("passed") is False]
    rg = g.get("repo_gates") or {}
    if isinstance(rg, dict) and rg.get("skipped") is None and rg and not rg.get("passed"):
        left.append("bands")
    return left or ["shape"]


def repair_candidate(row, sha=None):
    """Is this row one the repair pass should read under the code running now?

    A lesson row that has been built before (it carries a build group, so a
    draft may be stored), that every rule OTHER than the attempt count and the
    cooldown would allow, and that this code has not already tried. The attempt
    rules are set aside on purpose: the pass spends no attempt and no writer.
    """
    tags = [str(t) for t in (row.get("tags") or [])]
    cur = code_sha() if sha is None else sha
    if not cur or (_REPAIR_CODE + cur) in tags:
        return False
    if not any(t.startswith("build-group:") for t in tags):
        return False
    return eligibility(row, max_attempts=10 ** 9, now=float("inf"))[0]


class BuildFailed(Exception):
    pass


class Build:
    def __init__(self, group, db, git, writers, corpus, data_dir=DATA, owners=OWNER_IDS, hosted=None,
                 band_gates=None, local_tests=None, today=None, build_id=None, now=utc_now,
                 writer_timeout=WRITER_MAX_SECONDS, mode=writer.DEFAULT_MODE, selected=(), fixes=None,
                 previewer=None, repair_only=False):
        self.group, self.db, self.git, self.writers, self.corpus = group, db, git, writers, corpus
        self.repair_only = repair_only  # DR-1824: the editor and the gates only; never a writer
        self.fixes = fixes  # the parity loop's fixes (DR-0671), tower writers only; None = not installed
        # previewer(worktree, course_key, lesson_id, branch) -> the DR-0677 gate's
        # verdict with the preview rows; None = no preview (the lesson still ships).
        self.previewer = previewer
        self.data_dir, self.owners, self.hosted = data_dir, owners, hosted
        self.band_gates, self.local_tests, self.now = band_gates, local_tests, now
        self.today = today or datetime.date.today().isoformat()
        self.build_id = build_id or str(uuid.uuid4())
        self.writer_timeout = writer_timeout
        # The row may choose its own run (writer-mode:/writer: tags); else the default.
        self.mode, self.selected = writer.mode_for_row(
            [t for r in group for t in (r.get("tags") or [])], mode, selected)
        self.ids = [r["id"] for r in group]
        self.companions = [c for c in companion_ids(group) if c not in self.ids]
        self.numbers = os.path.join(data_dir, "numbers.json")
        self.held = []  # the numbers this build reserved on origin, given back if it does not ship
        self.report = {"build_id": self.build_id, "rows": self.ids, "stages": {}, "outcome": ""}
        self.worktree = None
        self.heard = ""  # what earlier people taught about this (DR-2341)
        self.asked = ""  # what a redo was asked to change (DR-2341); '' on a new lesson
        self.began = time.monotonic()
        self.people_writer = redo.write_people

    # -- tags --------------------------------------------------------------
    def stage(self, name, extra=()):
        ts = self.now()
        self.report["stages"][name] = ts
        for rid in self.ids:
            self.db.add_tags(rid, [stage_tag(name, ts)] + list(extra))
        if name in BELL_MILESTONE_STAGES:
            self._milestone()

    def _milestone(self):
        """Tell the LISTENing service a row reached a milestone: 'stage:<id>' on
        the lesson channel, the id only (DR-0725). Never stops the build."""
        note = getattr(self.db, "notify_stage", None)
        for rid in self.ids:
            try:
                if note:
                    note(rid)
            except Exception:  # noqa: BLE001
                pass

    def finish(self, add, remove=("lesson-building",), companions_add=(), hosted_add=()):
        for rid in self.ids:
            self.db.add_tags(rid, list(add))
            self.db.remove_tags(rid, list(remove))
        self._milestone()
        for cid in self.companions:
            if companions_add:
                self.db.add_tags(cid, list(companions_add))
        if self.hosted and hosted_add:
            for rid in self.ids + self.companions:
                try:
                    self.hosted.merge_tags(rid, list(hosted_add))
                except Exception:  # noqa: BLE001 -- not mirrored yet: the mirror carries the tags later
                    pass

    def fail(self, why, stage="failed"):
        ts = self.now()
        self.report["stages"][stage] = ts
        self.report["outcome"] = stage
        self.report["why"] = str(why)
        add = [stage_tag(stage, ts), reason_tag(why)] + (["build-failed"] if stage == "failed" else [])
        # The code that failed it, so a later gate change can offer this row to
        # the new gate once (the 2026-12-03 re-review). Only on a real failure:
        # a deferral or a skip is not the gate refusing the words.
        if stage == "failed":
            ct = code_tag()
            if ct and ct not in add:
                add.append(ct)
            if _RATE_LIMITED.search(str(why)) or _TRANSIENT.search(str(why)):
                try:  # DR-1829: the machine's limit pauses the house, once for every row
                    write_model_pause(self.data_dir, why, _epoch(ts))
                except (OSError, ValueError):
                    pass
        self.finish(add)
        self._give_back()
        release_numbers(self.numbers, self.build_id)
        self._drop_worktree()
        return self.report

    def _give_back(self):
        """A build that reserved its numbers and did not ship gives them back, so
        no reserved hole is left for a later lesson to stand on (DR-1926)."""
        for kind, n in self.held:
            try:
                self.git.unreserve(kind, n)
            except (RuntimeError, BuildFailed, OSError) as e:
                self.report.setdefault("reservations_left", []).append("{}-{}: {}".format(kind, n, str(e)[:120]))
        self.held = []

    def _drop_worktree(self):
        if self.worktree:
            try:
                self.git.worktree_remove(self.worktree)
            except Exception:  # noqa: BLE001
                pass
            self.worktree = None

    # -- the road ----------------------------------------------------------
    def run(self):
        try:
            return self._run()
        except BuildFailed as e:
            return self.fail(e)
        except Exception as e:  # noqa: BLE001 -- every crash is a stated failure on the row
            # THE ROW SAYS WHERE IT CRASHED (DR-1710). The 11-12 crashes could
            # be read only as "RuntimeError" from outside; the trace was in the
            # box's journal, which no road reaches without a hand. Now the
            # builder writes the trace head into the row it failed, as a tag:
            # the exception, the innermost frame of OUR code, the attempt. No
            # message text rides here (build-reason carries that, cut to 200),
            # so no draft or teaching words can leak through it.
            for rid in self.ids:
                try:
                    self.db.add_tags(rid, [trace_tag(e, failed_attempts(self._tags(rid)) + 1)])
                except Exception:  # noqa: BLE001 -- the trace is a courtesy; the failure below is the record
                    pass
            return self.fail("{}: {}".format(type(e).__name__, e))

    def _tags(self, rid):
        for r in self.group:
            if r.get("id") == rid:
                return r.get("tags") or []
        return []

    def _run(self):
        if self.repair_only:
            # Before any stage tag: a row the editor cannot clear must look
            # exactly as it did, plus its stamp (DR-1824).
            self.git.fetch()
            teaching = teaching_of(self.group)
            prior = best_previous_draft(self.group, self.data_dir, self.build_id)
            kept = self._repair_without_a_writer(prior, teaching, gates.cited_references(teaching, self.corpus))
            if kept is None:
                return self._repair_left()
        self.stage("grouped", ["build-group:" + self.build_id])
        self.git.fetch()
        # One teaching, one lesson (DR-0610): already built -> compare, build nothing.
        teaching = teaching_of(self.group)
        corpus_norm = normalize_for_search(" ".join(self.git.catalog_texts()))
        if already_built(fingerprints(teaching), corpus_norm):
            ts = self.now()
            self.report["outcome"] = "duplicate"
            self.finish([stage_tag("duplicate", ts), "lesson-captured", "parallel-compared"],
                        companions_add=["lesson-captured"], hosted_add=["lesson-captured", "parallel-compared"])
            return self.report

        verses = gates.cited_references(teaching, self.corpus)
        self.stage("verses-fetched")
        feedback = previous_failures(self.group, self.data_dir, self.build_id)
        # REPAIR the closest earlier draft rather than writing a fresh one
        # (DR-1696). None on a first attempt, or when no earlier draft is
        # repairable -- then this is the fresh write it always was.
        prior = best_previous_draft(self.group, self.data_dir, self.build_id)
        if prior is not None:
            self.report["repairing"] = True
        self.heard = redo.already_heard(redo.fullest(self.group), redo.kept_on_main(self.git))
        prompt = writer.build_prompt(teaching, self.group, self.owners, verses,
                                     feedback=feedback, previous_draft=prior, known=self.heard)
        sha = writer.sha256_text(prompt)
        # THE EDITOR FIRST (DR-1824): the closest stored draft, through today's
        # editor and every gate. A draft that now passes ships with no writer
        # called -- which is also how a row gets out from under a vendor's limit.
        versions = self._repair_without_a_writer(prior, teaching, verses)
        if versions is not None:
            self.stage("gated", ["build-repaired:" + REPAIR_WRITER])
        elif self.repair_only:
            return self._repair_left()
        else:
            versions = self._write_versions(prompt, sha, teaching, verses)
        self.report["versions"] = [{"writer": v["writer"], "ok": v["ok"], "passed": v["gates"].get("passed"),
                                    "verse": (v["gates"].get("verse") or {}).get("verbatim"),
                                    "error": v.get("error", "")} for v in versions]

        drafts = [v for v in versions if isinstance(v.get("body"), dict)]
        verdicts = [v["body"].get("verdict") for v in drafts]
        primary = writer.primary_name(self.writers)
        if drafts and all(x in ("test-only", "not-a-lesson") for x in verdicts):
            self._store(versions, None)
            ts = self.now()
            self.report["outcome"] = "skipped-test"
            self.finish([stage_tag("skipped-test", ts), "lesson-captured", reason_tag("the writers read it as " + verdicts[0])],
                        companions_add=["lesson-captured"], hosted_add=["lesson-captured"])
            return self.report

        lessons = [v for v in drafts if v["body"].get("verdict") == "lesson" and not v.get("mended_by")]
        if self.mode != "primary" and len(lessons) > 1:
            # MORE THAN ONE VERSION: Darrell decides (2026-09-29: "those end in
            # PoeTech for me to review their and the decide on which one or merge
            # 2 of them or all of them"). Nothing ships until his decision row.
            self._store(versions, None)
            ts = self.now()
            self.report["outcome"] = "awaiting-review"
            self.finish([stage_tag("awaiting-review", ts), "awaiting-review"],
                        hosted_add=["awaiting-review"])
            return self.report

        chosen, why = gates.select_version(versions, primary)
        if chosen is None:
            self._store(versions, None)
            detail = why + ": " + "; ".join(
                "{} {}".format(v["writer"], v.get("error") or self._gate_summary(v["gates"])) for v in versions)
            if self._waits_for_a_mender(versions):
                # THE HOUSE DRAFT WAITS FOR ITS MENDER (DR-1795). The other
                # writers were down, the house wrote, and the gates refused the
                # draft. That is the machine's state, not the teaching's: the
                # row is waited out (the transient class) and keeps its five
                # attempts, and the stored draft is what the next build repairs.
                self.report["waits_for_mender"] = True
                raise BuildFailed("transient: the house draft waits for a mender; " + detail)
            raise BuildFailed(detail)
        chosen["selection_why"] = why
        placement = chosen["body"].get("placement")
        if placement != "living-lessons":
            self._store(versions, None)
            ts = self.now()
            self.report["outcome"] = "deferred"
            self.finish([stage_tag("deferred", ts), reason_tag(
                "placement {} is built by the hourly Routine; this builder writes Living Lessons".format(placement))])
            return self.report
        self.stage("selected", ["build-writer:" + chosen["writer"]])
        return self.ship(chosen, versions)

    def _asked_rule(self):
        return "\n- WHAT DARRELL ASKED OF THIS TELLING (follow it): " + " ".join(self.asked.split())[:1500] if self.asked else ""

    def _write_versions(self, prompt, sha, teaching, verses):
        """The writers write and every reply meets every gate. One version per reply."""
        first = [w for w in self.writers if not getattr(w, "fallback", False)]
        spare = [w for w in self.writers if getattr(w, "fallback", False)]
        # HOUSE FIRST (DR-1795), a mode a row or the config asks for; never the
        # default. The house's own models write; the others wait to mend.
        house = [w for w in self.writers if writer.is_tower(w)]
        menders = [w for w in self.writers if not writer.is_tower(w)]
        house_first = self.mode == writer.HOUSE_FIRST and bool(house)
        if house_first:
            run_writers = house
            mode_note = "mode house-first: {} write; {} mend what the gates refuse".format(
                ", ".join(w.name for w in house), ", ".join(w.name for w in menders) or "no one is here to")
        else:
            if self.mode == writer.HOUSE_FIRST:
                self.mode = writer.DEFAULT_MODE
                self.report["house_first"] = {"asked": True, "ran": False, "why": "no house writer is configured"}
            run_writers, mode_note = writer.select_writers(first or self.writers, self.mode, self.selected)
        self.report["mode"] = mode_note
        self.stage("writing", ["build-prompt:" + sha[:16], "build-mode:" + self.mode])
        # What a house writer that writes IN PARTS is handed (DR-1893): the
        # teaching, this row's rules and the corpus, instead of the one prompt.
        # DR-2035: what was sent in is cited by its maker's own name, read from
        # the video's public card; a link that cannot be read is still cited.
        self.credits = writer.source_credit(self.group)
        named_source = writer.source_rule(self.credits)
        staged = {"teaching": teaching, "rules": writer.row_rules(self.group, self.owners) + ("\n" + named_source if named_source else "") + self.heard + self._asked_rule(), "corpus": self.corpus,
                  "emailed": any(writer.is_emailed(r.get("tags")) for r in self.group),
                  "bg_message": any("bg-message" in (r.get("tags") or []) for r in self.group)}
        if house_first:
            results, tried = writer.house_ladder(run_writers, prompt, self.writer_timeout, fixes=self.fixes,
                                                 teaching=teaching, staged=staged)
        else:
            results, tried = writer.fan_out(run_writers, prompt, self.writer_timeout, fixes=self.fixes, teaching=teaching)
        if house_first:
            self.report["house_first"] = {"asked": True, "ran": True, "wrote": [r["writer"] for r in results if r.get("ok")]}
            if menders and not any(r.get("ok") for r in results):
                # No house draft came back at all (the model is down): the
                # lesson must not stall, so the others write it fresh.
                more, more_tried = writer.fan_out(writer.select_writers(menders, "primary")[0], prompt,
                                                  self.writer_timeout, fixes=self.fixes, teaching=teaching)
                results, tried = list(results) + list(more), list(tried) + list(more_tried)
                self.report["house_first"]["fell_through_to"] = [t["writer"] for t in more_tried]
        elif first and spare and not any(r.get("ok") for r in results):
            # SOVEREIGN WAYS (DR-1710): no vendor draft came back (a lapsed
            # sign-in, a limit, nothing reachable), so the house's own writer
            # writes. The same prompt, and every gate below unchanged.
            more, more_tried = writer.house_ladder(spare, prompt, self.writer_timeout, fixes=self.fixes,
                                                   teaching=teaching, staged=staged)
            results, tried = list(results) + list(more), list(tried) + list(more_tried)
            self.report["fell_through_to"] = [t["writer"] for t in more_tried]
        self.report["writers_tried"] = tried
        in_parts = [{"writer": r["writer"], "calls": s.get("calls"), "seconds": s.get("seconds"),
                     "failed": s.get("failed"), "missing": s.get("missing"), "stopped": s.get("stopped", "")}
                    for r in results for s in [(r.get("usage") or {}).get("staged")] if isinstance(s, dict)]
        if in_parts:
            self.report["staged"] = in_parts
        if not results:
            raise BuildFailed("no writer reachable: " + "; ".join("{} ({})".format(t["writer"], t["why"]) for t in tried))
        self.stage("written")

        versions = self._gate_drafts(results, prompt, teaching, verses)
        versions = self._mend_house_drafts(versions, menders, teaching, verses) if house_first else versions
        self.stage("gated")
        return versions

    def _repair_without_a_writer(self, prior, teaching, verses):
        """The closest stored draft through today's editor and gates, or None.

        Returns a one-version list only when that version passes EVERY gate,
        the verse gate included. Anything else answers None and says which
        gates are left in the report -- the caller then writes as before, or
        (repair only) stamps the row and stops."""
        if not isinstance(prior, dict) or not repair_on():
            self.report["repair"] = {"tried": False, "why": "off" if isinstance(prior, dict) else "no stored draft"}
            return None
        text = json.dumps(prior)
        result = {"writer": REPAIR_WRITER, "family": "editor", "ok": True, "text": text,
                  "prompt_sha256": writer.sha256_text(text), "elapsed_ms": 0}
        versions = self._gate_drafts([result], "", teaching, verses)
        g = versions[0].get("gates") or {}
        passed = bool(g.get("passed") and g.get("verse_passed"))
        self.report["repair"] = {"tried": True, "passed": passed, "left": [] if passed else repair_left(g),
                                 "edits": len(versions[0].get("edited") or [])}
        return versions if passed else None

    def _repair_left(self):
        """Repair only, and the editor could not clear it: stamp, release, spend nothing."""
        note = self.report.get("repair") or {}
        left = note.get("left") or ["no-draft"]
        add = [_REPAIR_LEFT + "+".join(left)]
        sha = code_sha()
        if sha:
            add.append(_REPAIR_CODE + sha)
        self.report["outcome"] = "repair-left"
        self.finish(add)
        return self.report

    def _gate_drafts(self, results, prompt, teaching, verses):
        """Each writer's reply: read, mended, edited, then every gate. One
        version per reply, passed or not."""
        versions = []
        for r in results:
            v = dict(r)
            v["build_id"], v["prompt_text"] = self.build_id, prompt
            obj, module = None, None
            if r["ok"]:
                try:
                    obj = gates.canonical_apostrophes(writer.extract_json(r["text"]))
                    obj, mended = gates.mend_unreferenced_quotes(obj, self.corpus)
                    # Then the editor (DR-1710): a Scripture span gets its
                    # reference, a misquote becomes the verse, our voice says
                    # Yahweh. AFTER the mend, so words it took out of quotes
                    # are our voice too. The gates below are unchanged.
                    obj, edited = gates.edit_draft(obj, self.corpus, cited=[ref for ref, _ in verses])
                    if edited:
                        v["edited"] = edited[:80]
                    if mended:
                        v["mended_quotes"] = mended[:40]
                except ValueError as e:
                    v["ok"], v["error"] = False, "unreadable reply: {}".format(e)
            obj = writer.apply_post_fix(self.fixes, v, teaching, obj)
            v["body"] = obj
            if isinstance(obj, dict) and obj.get("verdict") == "lesson" and not self.shape_problems(obj):
                module = lesson_module(obj, 0)
            v["gates"] = gates.gate_version(obj, module, self.corpus, self.shape_problems,
                                            band_gates=self.band_gates) if obj is not None else {"passed": False, "verse_passed": False}
            if v.get("parity_fixes"):
                v["gates"] = dict(v["gates"], parity_fixes=v["parity_fixes"])
            v["family"] = r.get("family")
            versions.append(v)
        return versions

    def _waits_for_a_mender(self, versions):
        """True when a house writer left a lesson draft the gates refused, and
        every other configured writer returned nothing (signed out, limited,
        unreachable). With no other writer configured there is no one to wait
        for, and the failure is the teaching's as before."""
        others = [w for w in self.writers if not writer.is_tower(w)]
        if not others:
            return False
        house = [v for v in versions if writer.is_tower(v.get("family") or "")
                 and isinstance(v.get("body"), dict) and v["body"].get("verdict") == "lesson"]
        returned = [v for v in versions if not writer.is_tower(v.get("family") or "") and isinstance(v.get("body"), dict)]
        return bool(house) and not returned

    def _mend_house_drafts(self, versions, menders, teaching, verses):
        """HOUSE FIRST, the second half (DR-1795): when no house draft passed
        every gate, the closest one is handed to the first of the other writers
        as a REPAIR (DR-1696) -- the same lesson with only the named faults
        fixed. A house draft that passed is left alone and no other writer is
        called. The mended version meets every gate like any other."""
        note = self.report.setdefault("house_first", {})
        house = [v for v in versions if writer.is_tower(v.get("family") or "")]
        note["passed"] = [v["writer"] for v in house if v["gates"].get("passed") and v["gates"].get("verse_passed")]
        if note["passed"] or not house or not menders or any(
                v["gates"].get("passed") and v["gates"].get("verse_passed") for v in versions):
            return versions
        best, faults = None, None
        for v in house:
            body = v.get("body")
            if not isinstance(body, dict) or body.get("verdict") != "lesson":
                continue
            lines = failure_lines(v["gates"], limit=10 ** 6)
            if lines and (faults is None or len(lines) < len(faults)):
                best, faults = v, lines
        if best is None:
            note["mend"] = "no house draft was a lesson to repair"
            return versions
        prompt = writer.build_prompt(teaching, self.group, self.owners, verses,
                                     feedback=faults[:30], previous_draft=best["body"])
        results, tried = writer.fan_out(writer.select_writers(menders, "primary")[0], prompt,
                                        self.writer_timeout, fixes=self.fixes, teaching=teaching)
        self.report["writers_tried"] = list(self.report.get("writers_tried") or []) + list(tried)
        mended = self._gate_drafts(results, prompt, teaching, verses)
        for v in mended:
            v["mended_from"] = best["writer"]
        if mended:
            best["mended_by"] = [v["writer"] for v in mended]
        note.update(mended_from=best["writer"], faults=len(faults), mended_by=[v["writer"] for v in mended],
                    mend_passed=[v["writer"] for v in mended if v["gates"].get("passed") and v["gates"].get("verse_passed")])
        return versions + mended

    def ship(self, chosen, versions, on_stored=None, store=None):
        """numbered -> files-written -> test-generated -> reconciled -> tested ->
        committed -> pushed -> published. Shared by the one-writer build and the
        decision stage (a chosen or merged composite). The verse gate is re-run
        on the exact committed object first; a failure raises and nothing ships."""
        self.git.fetch()  # a build is half an hour: main and the reservations are read now
        now_built = getattr(self.db, "row_tags", lambda rid: None)(self.ids[0]) or []
        if "lesson-captured" in now_built:  # DR-2343: another writer finished it while this one wrote
            self._store(versions if store is None else store, None)
            self.report["outcome"] = "duplicate"
            self._drop_worktree()
            return self.report
        held = {k: self.git.reserved(k) for k in ("ll", "dr")}

        def claim(kind, n):
            won = self.git.reserve(kind, n, self.build_id)
            if won:
                self.held.append((kind, n))
            return won

        ll, dr = reserve_numbers(self.numbers, self.git.main_ll(), self.git.max_numbers()[1], self.build_id,
                                 held_ll=held["ll"], held_dr=held["dr"], claim=claim)
        self.stage("numbered", ["build-lesson:L{}".format(ll), "build-dr:DR-{:04d}".format(dr)])

        cite = writer.source_note(getattr(self, "credits", None))
        if cite and cite not in str(chosen["body"].get("lesson_intro") or ""):
            chosen["body"]["lesson_intro"] = str(chosen["body"].get("lesson_intro") or "").rstrip() + "\n\n" + cite
        module = lesson_module(chosen["body"], ll)
        final = gates.gate_version(chosen["body"], module, self.corpus, self.shape_problems, band_gates=self.band_gates)
        if not (final.get("verse_passed") and final.get("passed")):
            raise BuildFailed("the gates failed on the committed object: " + self._gate_summary(final))
        chosen["gates"] = final
        branch = "claude/lesson-l{}-{}".format(ll, "-".join(chosen["body"]["slug"].split("-")[:6]))
        self.worktree = self.git.worktree_add(branch, self.build_id)
        self._write_files(module, ll, dr, chosen, versions)
        self.stage("files-written")
        self.stage("test-generated")
        self._reconcile(module, ll, dr)
        self.stage("reconciled")
        if self.local_tests:
            ok, detail = self.local_tests(self.worktree, ll)
            if ok is False:
                raise BuildFailed("local tests failed: " + detail)
            self.stage("tested", [] if ok else ["build-tests:ci-only"])
        subject = "Living Lessons L{}: {} (DR-{:04d})".format(ll, module["title"], dr)
        body = ("Built on the NAS by the lesson builder (DR-0669) the moment the words landed.\n"
                "Rows: {}. Writer: {} ({}). Prompt sha256 {}.\n"
                "Every quoted span re-verified against app/public/bible/kjv: {} of {} verbatim.").format(
            ", ".join(self.ids), chosen["writer"], chosen.get("family"), chosen.get("prompt_sha256", ""),
            final["verse"]["verbatim"], final["verse"]["spans"])
        self._keep_the_people(module)
        self.git.commit(self.worktree, subject, body)
        self.stage("committed")
        self.git.push(self.worktree, branch)  # raises on failure: nothing below runs
        self.held = []  # the branch is on origin: its numbers stay reserved until main holds them
        self.stage("pushed")
        self._preview(module, branch)
        self._store(versions if store is None else store, chosen, module["id"])
        if on_stored:
            on_stored(module["id"], branch)
        ts = self.now()
        self.report["further"] = file_further(self.db, self.group, chosen["body"], module["id"])
        self.report["outcome"] = "published"
        clear_model_pause(self.data_dir)  # DR-1829: a lesson shipped, so the model answers
        self.report.update(lesson_id=module["id"], branch=branch, ll=ll, dr=dr, writer=chosen["writer"])
        add = [stage_tag("published", ts), "lesson-captured", "lesson-published", "lesson-id:" + module["id"]]
        # build-failed comes off here. It is a LIVE status flag, grouped with
        # lesson-building in this file's own tag list, and the push above has
        # succeeded -- so a row that still carries it reads "shipped ...
        # [build-failed]" to everyone afterwards, which is the sibling of the
        # brake's promise that a killed build is "never left looking busy": a
        # build that later shipped must not be left looking FAILED. The history
        # is untouched -- build:failed@<time> and build-reason:<why> stay, so
        # the earlier attempt is still auditable (DR-1187).
        self.finish(add, remove=("lesson-building", "awaiting-review", "build-failed"),
                    companions_add=["lesson-captured"],
                    hosted_add=["lesson-captured", "lesson-published", "lesson-id:" + module["id"]])
        release_numbers(self.numbers, self.build_id)
        self._drop_worktree()
        return self.report

    def _keep_the_people(self, module, again=True):
        """What the people said, beside the lesson (DR-2341), in the same change when
        the build has the time for it. When it has not, the lesson still ships and
        goes into the standing order that writes this part: it is never dropped."""
        if not any(t in (r.get("tags") or []) for r in self.group for t in ("from-research", "bg-message")) \
                and not any(r.get("created_by") in self.owners for r in self.group):
            self.report["people"] = "a member's own lesson: their note stays theirs"
            return False
        rows = [dict(r) for r in self.group]
        source = redo.fullest(rows)
        left = BUILD_MAX_SECONDS - (time.monotonic() - self.began) - 420
        record, why = None, "the build had no time left for it"
        if len(source.split()) < 25:
            self.report["people"] = "too few words were sent to tell what they said"
            return False
        if left >= 300 and PEOPLE_IN_BUILD:
            house = [w for w in self.writers if writer.is_tower(w)]
            try:
                record, why = self.people_writer(
                    house or self.writers, module["id"], module["title"], source, rows, self.corpus, people.load_kept(self.worktree),
                    instruction=self.asked, credits=getattr(self, "credits", None) or (), owners=self.owners, at=self.today, budget=left)
            except Exception as e:  # noqa: BLE001 -- the lesson is never lost to its companion
                record, why = None, "{}: {}".format(type(e).__name__, str(e)[:120])
        if record is not None:
            self.git.write(self.worktree, people.DIR + module["id"] + ".json", people.as_file(record))
            self.report["people"] = "kept: " + ", ".join(p["name"] for p in record["people"])
            return True
        self.report["people"] = "queued: " + str(why)[:200]
        queue = getattr(self.db, "queue_people", None)
        if queue and again:
            try:
                queue(module["id"], module["title"], self.ids, "Keep what the people said, in every new lesson")
            except Exception as e:  # noqa: BLE001
                self.report["people"] = "not kept and not queued: {}".format(str(e)[:160])
        return False

    def _preview(self, module, branch):
        """A+ (DR-0677): the pushed lesson, gated by gateLessonForPublish, is
        written to the NAS copy as a PREVIEW (Darrell's two sign-ins and the
        Governor read it at once; everyone else once it merges and syncs). The
        preview never blocks the lesson: its PR is already pushed, and a gate
        that says no, or a box without node, is recorded, not raised."""
        if self.previewer is None:
            self.report["preview"] = {"skipped": "no previewer"}
            return
        try:
            res = self.previewer(self.worktree, "living-lessons", module["id"], branch) or {}
        except Exception as e:  # noqa: BLE001
            res = {"skipped": "preview could not run: {}".format(e)[:300]}
        if res.get("skipped"):
            self.report["preview"] = {"skipped": res["skipped"]}
            return
        if not res.get("passed") or not res.get("rows"):
            self.report["preview"] = {"passed": False, "fresh": (res.get("fresh") or [])[:20]}
            why = reason_tag("preview refused by the curriculum gate: " + "; ".join((res.get("fresh") or ["no rows"])[:2]))
            for rid in self.ids:
                self.db.add_tags(rid, [why])
            return
        try:
            self.db.write_preview(res["rows"])
        except Exception as e:  # noqa: BLE001
            self.report["preview"] = {"passed": True, "written": False, "error": str(e)[:300]}
            return
        self.report["preview"] = {"passed": True, "written": True, "pr_url": res["rows"]["lessons"][0].get("pr_url")}
        self.stage("previewed")

    @staticmethod
    def _gate_summary(g):
        bits = []
        for k in ("structure", "verse", "quotation", "voice", "process", "repeat", "depth"):
            x = g.get(k) or {}
            if x and not x.get("passed"):
                faults = x.get("faults") or x.get("problems") or []
                first = faults[0] if faults else ""
                if isinstance(first, dict):
                    first = "{} {}".format(first.get("kind"), first.get("ref"))
                bits.append("{} failed ({})".format(k, first))
        rg = g.get("repo_gates") or {}
        if rg and rg.get("skipped") is None and not rg.get("passed"):
            bits.append("repo gates failed ({})".format(",".join(k for k, x in rg.items() if isinstance(x, dict) and not x.get("passed"))))
        return "; ".join(bits) or "did not pass"

    def shape_problems(self, obj):
        """The writer's shape check PLUS the reading-under-the-light gate for an
        emailed teaching (DR-1361): the rows decide whether the rule applies."""
        return writer.schema_problems(obj) + writer.reading_problems(obj, self.group) + writer.history_problems(obj, self.group) + writer.credit_problems(obj, self.group) + writer.restitution_problems(obj)

    def _store(self, versions, chosen, lid=None):
        """Every version is kept: the database (lesson_versions) and a copy on
        the NAS. A storage failure is reported, never allowed to lose a lesson."""
        recs = []
        for v in versions:
            recs.append({
                "build_id": self.build_id, "teaching_row_id": self.ids[0], "instance_id": self.group[0].get("instance_id"),
                "lesson_id": lid if (chosen is not None and v is chosen) else None,
                "writer": v["writer"], "family": v.get("family"), "model_label": v.get("model_label"),
                "prompt_sha256": v["prompt_sha256"], "prompt_text": v["prompt_text"],
                "body": v.get("body"), "gate_results": v.get("gates"), "elapsed_ms": v.get("elapsed_ms"),
                "usage": v.get("usage"), "error": v.get("error") or None,
                "published": bool(chosen is not None and v is chosen),
                "backfill": False, "source_ref": None,
            })
        d = os.path.join(self.data_dir, "versions")
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, self.build_id + ".json"), "w", encoding="utf-8") as f:
            json.dump(recs, f, indent=1)
        try:
            for r in recs:
                self.db.insert_version(r)
            self.report["versions_stored"] = len(recs)
        except Exception as e:  # noqa: BLE001
            self.report["versions_stored"] = "database: {} (kept on the NAS at versions/{}.json)".format(e, self.build_id)

    def _write_files(self, module, ll, dr, chosen, versions):
        wt = self.worktree
        # ONE FILE TO A LESSON (DR-1468, DR-1922). The lesson is a new file, so it
        # joins the catalog after every lesson already there: the Learn integrity
        # baseline takes it as "added", the voice corpus leaves it out by design,
        # and two lessons in flight never meet in one file.
        self.git.write(wt, PER_FILE + module["id"] + ".js",
                       lesson_file_js(module, ll, dr, self.today, self.group, chosen))
        bg = bg_wednesday(self.group)
        if bg:
            # DR-1433: a Wednesday Bible Study lesson from Bishop Gwin's own
            # message is listed with its teacher and its evidence, as the
            # bible-study-session gate requires of every weekly-study lesson.
            self.git.write(wt, SESSIONS, register_bg_session(self.git.read(wt, SESSIONS), module["id"], bg[0], bg[1], dr))
        his = bg_message(self.group)
        if his:
            # DR-2032: every lesson from one of his messages, any service, is
            # listed, so his portrait, cover and name follow from the source.
            self.git.write(wt, BG_MESSAGES, register_bg_message(self.git.read(wt, BG_MESSAGES), module["id"], his[0], his[1], his[2]))
        self.git.write(wt, "app/src/__tests__/living-lessons-l{}-verses.test.js".format(ll),
                       verse_test_js(module, ll, dr, self.today, self.group, chosen))
        fname = dr_filename(dr, chosen["body"]["slug"])
        self.git.write(wt, "docs/decisions/" + fname,
                       dr_markdown(dr, ll, module, chosen, versions, self.group, self.today, provenance_text(self.group, self.owners)))
        self.git.write(wt, LEDGER, ledger_with(self.git.read(wt, LEDGER), dr, ll, module["title"], chosen,
                                               self.group, self.today, self.build_id))
        self.git.write(wt, INDEX, update_index(self.git.read(wt, INDEX),
                                               index_row(dr, fname, ll, module["title"], chosen["body"].get("dr_summary", "")),
                                               dr, chosen["body"]["slug"], self.today))

    def _reconcile(self, module, ll, dr):
        wt = self.worktree
        if counts_derived(self.git.read(wt, LIVING)):
            # DR-0677: the counts derive from the data; a lesson edits no count line.
            self.report["counts"] = "derived (DR-0677): no count line edited"
            return
        for path, key in BASELINES:
            self.git.write(wt, path, bump_json_count(self.git.read(wt, path), key))
        text, _ = bump_crosslist(self.git.read(wt, CROSSLIST), ll, module["title"], dr, self.today)
        self.git.write(wt, CROSSLIST, text)


# =============================================================================
# the real I/O
# =============================================================================

# The lines that SAY what went wrong. Measured 2026-11-30 on rows 29d2c703 and
# 7a79db92: their stored reason was "git -C .../repo exit 1: [new branch]
# probe/bank9-sources -> origin/probe/bank9-sources * [new branch] ..." -- the
# fetch's progress list filled the 400-character tail and the 200-character
# tag, and git's own error line was cut off both times. So the failure could
# not be read off the row, and its fix could not be chosen from it.
SAID = re.compile(r"^\s*(?:error|fatal|remote: error|warning: (?:unable|could not))\b.*", re.I | re.M)


def said_of(out):
    """git's own error lines when it gave any, else the tail (DR-1710)."""
    lines = [m.group(0).strip() for m in SAID.finditer(out or "")]
    return (" | ".join(lines) if lines else (out or ""))[-400:]


def _run(argv, cwd=None, env=None, timeout=600, input_bytes=None):
    r = subprocess.run(argv, cwd=cwd, env=env, capture_output=True, timeout=timeout, input=input_bytes)
    if r.returncode != 0:
        out = ((r.stdout or b"") + (r.stderr or b"")).decode("utf-8", "replace")
        raise RuntimeError("{} exit {}: {}".format(" ".join(argv[:3]), r.returncode, said_of(out)))
    return r.stdout.decode("utf-8", "replace")


# ONE BUILD AT A TIME IN THE SHARED CLONE (DR-1710). PARALLEL builds (3) each
# run `git fetch` into the SAME clone at DATA/repo. Measured 2026-11-12
# 12:17:13-12:17:38: rows 65241324, 29d2c703 and 7a79db92 were claimed within
# seven seconds, and two of them died in that fetch -- a ref lock held by the
# sibling's fetch, which heal_refs() then "healed" by deleting a LIVE lock out
# from under it, so the retry collided too. The cure is the cause: the clone's
# shared operations (fetch, worktree add/remove, push) take an exclusive file
# lock, so two builds never write the clone's refs at once. Bounded: a build
# that cannot get the clone in CLONE_LOCK_SECONDS fails as the machine's
# (transient), never the teaching's.
CLONE_LOCK_SECONDS = int(os.environ.get("LESSON_CLONE_LOCK_SECONDS", "900"))


class clone_lock:
    def __init__(self, data_dir, seconds=None, sleep=time.sleep, clock=time.time):
        self.path = os.path.join(data_dir, "clone.lock")
        self.seconds = CLONE_LOCK_SECONDS if seconds is None else seconds
        self.sleep, self.clock, self.fd = sleep, clock, None

    def __enter__(self):
        os.makedirs(os.path.dirname(self.path), exist_ok=True)
        self.fd = os.open(self.path, os.O_RDWR | os.O_CREAT, 0o644)
        deadline = self.clock() + self.seconds
        while True:
            try:
                fcntl.flock(self.fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
                return self
            except OSError as e:
                if e.errno not in (errno.EAGAIN, errno.EACCES, errno.EWOULDBLOCK):
                    raise
            if self.clock() >= deadline:
                os.close(self.fd)
                self.fd = None
                raise RuntimeError("the builder's clone is busy: another build held it {} s".format(self.seconds))
            self.sleep(1)

    def __exit__(self, *exc):
        if self.fd is not None:
            try:
                fcntl.flock(self.fd, fcntl.LOCK_UN)
            finally:
                os.close(self.fd)
                self.fd = None
        return False


# What git says when a ref in the builder's own clone cannot be moved; the
# clone heals itself and tries once more (DR-1232).
STUCK_REF = re.compile(r"unable to update local ref|cannot lock ref|unable to create '.*\.lock'|couldn't write '.*\.lock'")

# What git says when the clone cannot write its own CONFIG, which is a
# different lock from a ref's and was healed by nothing.
#
# MEASURED 2026-10-27, on the twelve waiting rows: three died with
# "could not lock config file .git/config: File exists" -- a stale
# .git/config.lock left behind in the builder's OWN clone by a run that was
# killed before it could release it. STUCK_REF does not match that sentence
# (it wants "unable to create '...lock'"), and heal_refs() only walks
# .git/refs/remotes/origin, so the top-level lock was outside both the
# pattern and the cure. The row was handed back tagged build:failed, which
# blames the TEACHING for a lock file belonging to the machine.
#
# This is DR-1232's finding a second time through a different lock, which is
# why the cure is widened rather than special-cased: the clone is the
# builder's own disposable state (ensure() re-clones it from nothing), so a
# leftover lock in it is never a teaching's fault and never a reason to stop.
STUCK_CONFIG = re.compile(r"could not lock config file|error locking config file")

# A lock file younger than this may belong to a git that is still running, and
# is left alone. Only one builder runs at a time (the single-instance lock),
# so a lock older than this is leftover rather than live -- but the floor
# costs nothing and removes the one way this cure could do harm.
STALE_LOCK_SECONDS = 60

# The clone's own top-level locks. Each is a file git creates beside the thing
# it guards and removes on success; a leftover one only ever blocks the next
# run. Refs are NOT in this list -- heal_refs() owns those.
CLONE_LOCKS = ("config.lock", "index.lock", "HEAD.lock", "shallow.lock", "packed-refs.lock")


class Git:
    """The builder's OWN clone at DATA/repo (never the services-sync mirror, so
    a build can never leave the mirror dirty)."""

    def __init__(self, data_dir=DATA, remote=REMOTE_URL, token_file=TOKEN_FILE):
        self.clone = os.path.join(data_dir, "repo")
        self.wt_dir = os.path.join(data_dir, "worktrees")
        self.remote, self.token_file, self.data_dir = remote, token_file, data_dir

    def g(self, *args, cwd=None, timeout=600, env=None):
        return _run(self.as_owner(["git", "-C", cwd or self.clone] + list(args), env), env=env, timeout=timeout)

    def as_owner(self, argv, env=None):
        """THE CLONE IS WORKED BY ITS OWNER, NEVER BY ROOT (DR-2581, mending DR-2579). systemd runs the
        listener as root; the clone at DATA/repo belongs to the user the builds run
        as. git refuses a repository another user owns ("fatal: detected dubious
        ownership", measured on the NAS 2026-12-31), and shipped_rows read that
        refusal as "nothing shipped": a lesson on main never left the line, its
        phone message never went out, and the tower wrote it again (L631, attempt
        115). Trusting the clone as root would mend that and leave root-owned
        objects and refs the builds then cannot update, so the listener does what
        _spawn_child already does: it drops to the owner (`sudo -n -u <owner> -H`).
        Only a root process working a clone someone else owns is changed; every
        other call keeps its argv. GIT_* values the caller set ride across sudo's
        reset by /usr/bin/env, as LESSON_* do for a build."""
        owner = self.owner_name()
        if not owner:
            return argv
        carry = [f"{k}={v}" for k, v in (env or {}).items() if k.startswith("GIT_")]
        return ["sudo", "-n", "-u", owner, "-H", "--", "/usr/bin/env"] + carry + argv

    def owner_name(self, euid=None, owner_uid=None):
        """The clone owner's name when this process is root and someone else owns it; else None."""
        euid = (os.geteuid() if hasattr(os, "geteuid") else -1) if euid is None else euid
        if euid != 0:
            return None
        if owner_uid is None:
            here = self.clone if os.path.exists(self.clone) else self.data_dir
            try:
                owner_uid = os.stat(here).st_uid
            except OSError:
                return None
        if owner_uid == 0:
            return None
        try:
            import pwd
            return pwd.getpwuid(owner_uid).pw_name
        except (ImportError, KeyError):
            return f"#{owner_uid}"

    def ensure(self):
        if not os.path.isdir(os.path.join(self.clone, ".git")):
            os.makedirs(self.data_dir, exist_ok=True)
            _run(self.as_owner(["git", "clone", "--no-tags", self.remote, self.clone]), timeout=1800)
        try:
            self._identity()
        except RuntimeError as e:
            if not STUCK_CONFIG.search(str(e)):
                raise
            # A STALE CONFIG LOCK IS HEALED, NOT HANDED BACK -- the same rule
            # DR-1232 set for a stuck ref. Only a second failure is a failure.
            self.heal_locks()
            self._identity()

    def _identity(self):
        self.g("config", "user.name", "PoeTech NAS lesson builder")
        self.g("config", "user.email", "darrellpoe06@gmail.com")

    def heal_locks(self, now=None):
        """Drop the clone's own STALE top-level lock files; return what went.

        Every name in CLONE_LOCKS is a file git writes beside the thing it
        guards and deletes on success, so one still present belongs to a run
        that died. A lock younger than STALE_LOCK_SECONDS is left alone, so
        this can never pull the floor out from under a git that is still
        working. Best effort by design: the retry in the caller is the proof,
        not this function's return value."""
        now = time.time() if now is None else now
        gitdir = os.path.join(self.clone, ".git")
        removed = []
        for name in CLONE_LOCKS:
            path = os.path.join(gitdir, name)
            try:
                age = now - os.stat(path).st_mtime
            except OSError:
                continue  # not there, which is the normal case
            if age < STALE_LOCK_SECONDS:
                continue  # may be live; never race a running git
            try:
                os.remove(path)
                removed.append(name)
            except OSError:
                pass
        return removed

    def fetch(self):
        with clone_lock(self.data_dir):
            self._fetch()

    def _fetch(self):
        self.ensure()
        try:
            self.g("fetch", "--quiet", "--prune", "--no-tags", "origin", "+refs/heads/*:refs/remotes/origin/*", timeout=900)
        except RuntimeError as e:
            if not STUCK_REF.search(str(e)):
                raise
            # A STUCK REF IS HEALED, NOT HANDED BACK (DR-1232). Measured
            # 2026-10-27 on rows 52121525 and 0593ae29: their third build died
            # in this fetch -- "(unable to update local ref)" on a branch the
            # builder's own clone could not update (a stale ref lock, or a
            # branch whose name is now a directory of other branches) -- and
            # the TEACHING was blamed with a build:failed tag. The clone is the
            # builder's own state; it prunes, drops stale locks, repacks, and
            # fetches once more. Only a second failure is a failure.
            self.heal_refs()
            self.g("fetch", "--quiet", "--prune", "--no-tags", "origin", "+refs/heads/*:refs/remotes/origin/*", timeout=900)

    def heal_refs(self):
        """Clear what stops a fetch from updating refs/remotes/origin: stale
        lock files, refs the remote no longer has, loose refs a packed one
        shadows. Each step is best effort; the retry in fetch() is the proof."""
        # A stale top-level lock stops `gc` and `pack-refs` below as surely as
        # it stopped `config`, so the clone's own locks go first.
        self.heal_locks()
        for args in (("remote", "prune", "origin"), ("pack-refs", "--all"), ("gc", "--prune=now", "--quiet")):
            try:
                self.g(*args, timeout=900)
            except RuntimeError:
                pass
        refs_dir = os.path.join(self.clone, ".git", "refs", "remotes", "origin")
        for root, _dirs, files in os.walk(refs_dir):
            for f in files:
                if f.endswith(".lock"):
                    try:
                        os.remove(os.path.join(root, f))
                    except OSError:
                        pass

    def show(self, ref, path):
        try:
            return self.g("show", "{}:{}".format(ref, path), timeout=120)
        except RuntimeError:
            return ""

    def recent_refs(self, days=21):
        out = self.g("for-each-ref", "--format=%(refname) %(committerdate:unix)", "refs/remotes/origin")
        cutoff = time.time() - days * 86400
        refs = []
        for line in out.splitlines():
            parts = line.split()
            if len(parts) == 2 and parts[1].isdigit() and int(parts[1]) >= cutoff and not parts[0].endswith("/HEAD"):
                refs.append(parts[0])
        return refs

    def max_numbers(self):
        """The highest lesson and DR numbers on main AND every branch pushed in
        the last three weeks (the lanes in flight), plus INDEX.md's claims."""
        ll, dr = 0, 0
        for ref in ["refs/remotes/origin/main"] + self.recent_refs():
            try:
                hits = self.g("grep", "-h", "-E", "[\"']?id[\"']? *: *[\"']ll[0-9]+-", ref, "--", LIVING, timeout=120)
            except RuntimeError:
                hits = ""
            ll = max(ll, max_ll([hits]))
            try:
                ll = max(ll, max_per_file(self.g("ls-tree", "--name-only", ref, "--", PER_FILE, timeout=120)))
            except RuntimeError:
                pass
            try:
                names = self.g("ls-tree", "--name-only", ref, "docs/decisions/", timeout=120)
            except RuntimeError:
                names = ""
            dr = max(dr, max([int(m) for m in re.findall(r"DR-(\d{4})-", names)] or [0]))
        dr = max(dr, max_dr([self.show("refs/remotes/origin/main", INDEX)]))
        return ll, dr

    def shipped_rows(self, ids):
        """{row id: (lesson id, the day it joined)} for each waiting note a lesson on main
        says it came from: in the lesson's own file, or the script that wrote it."""
        ids = [i for i in ids if _UUID.match(i)]
        if not ids:
            return {}
        try:
            hits = self.g("grep", "-l", "-F", *[x for i in ids for x in ("-e", i)], "refs/remotes/origin/main", "--",
                          PER_FILE, "app/src/lib/sovereign-ai-lessons/", "scripts/*-fill.mjs", timeout=120).splitlines()
        except RuntimeError:
            return {}
        out = {}
        for hit in hits:
            path = hit.split(":", 1)[-1]
            text = self.show("refs/remotes/origin/main", path)
            name = re.search(r"const ID = '([a-z0-9-]+)'", text) if path.endswith("-fill.mjs") else None
            lesson = name.group(1) if name else os.path.basename(path)[:-3]
            day = re.search(r"ADDED = '(\d{4}-\d{2}-\d{2})'", text)
            for i in ids:
                if i in text and re.match(r"^[a-z]+\d+-", lesson):
                    out.setdefault(i, (lesson, day.group(1) if day else datetime.date.today().isoformat()))
        return out

    def catalog_texts(self):
        files = self.g("ls-tree", "-r", "--name-only", "refs/remotes/origin/main", "app/src/lib", "docs/decisions", timeout=120)
        out = []
        for p in files.splitlines():
            if p.startswith(DUP_SOURCES_PREFIX) and (p.endswith("-class.js") or p.endswith(".md")):
                out.append(self.show("refs/remotes/origin/main", p))
        return out

    def worktree_add(self, branch, build_id):
        os.makedirs(self.wt_dir, exist_ok=True)
        path = os.path.join(self.wt_dir, build_id)
        with clone_lock(self.data_dir):
            self.g("worktree", "add", "-B", branch, path, "refs/remotes/origin/main", timeout=600)
        nm = os.path.join(self.clone, "app", "node_modules")
        if os.path.isdir(nm) and not os.path.exists(os.path.join(path, "app", "node_modules")):
            os.symlink(nm, os.path.join(path, "app", "node_modules"))
        return path

    def worktree_remove(self, path):
        with clone_lock(self.data_dir):
            self.g("worktree", "remove", "--force", path, timeout=300)

    def read(self, wt, rel):
        with open(os.path.join(wt, rel), encoding="utf-8") as f:
            return f.read()

    def write(self, wt, rel, text):
        p = os.path.join(wt, rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", encoding="utf-8") as f:
            f.write(text)

    def commit(self, wt, subject, body):
        self.g("add", "-A", cwd=wt)
        self.g("commit", "-q", "-m", subject, "-m", body, cwd=wt)

    def _auth(self):
        if not os.path.isfile(self.token_file):
            raise BuildFailed("no GitHub token at {} to push with".format(self.token_file))
        askpass = os.path.join(self.data_dir, "askpass.sh")
        if not os.path.isfile(askpass):
            with open(askpass, "w") as f:
                f.write('#!/bin/sh\ncase "$1" in Username*) echo x-access-token ;; *) cat "{}" ;; esac\n'.format(self.token_file))
            os.chmod(askpass, 0o700)
        return dict(os.environ, GIT_ASKPASS=askpass, GIT_TERMINAL_PROMPT="0")

    def main_ll(self):
        """The highest lesson number MAIN holds (branches are not counted: a
        branch that never lands must not push the numbering past a hole)."""
        main = "refs/remotes/origin/main"
        try:
            hits = self.g("grep", "-h", "-E", "[\"']?id[\"']? *: *[\"']ll[0-9]+-", main, "--", LIVING, timeout=120)
        except RuntimeError:
            hits = ""
        return max(max_ll([hits]), max_per_file(self.g("ls-tree", "--name-only", main, "--", PER_FILE, timeout=120)))

    def reserved(self, kind):
        """The numbers of `kind` ('ll' or 'dr') reserved on origin (DR-1468)."""
        out = self.g("ls-remote", "origin", "refs/heads/reserve/{}-*".format(kind), env=self._auth(), timeout=120)
        return {int(m) for m in re.findall(r"refs/heads/reserve/{}-(\d+)".format(kind), out)}

    def reserve(self, kind, n, who):
        """Win refs/heads/reserve/<kind>-<n> on origin, or learn it is held.
        The same write scripts/lib/reserve-ref.mjs makes: an empty commit on
        main, pushed with a lease that says the ref must not exist yet."""
        ref = "refs/heads/reserve/{}-{}".format(kind, "{:04d}".format(n) if kind == "dr" else n)
        main = "refs/remotes/origin/main"
        sha = self.g("commit-tree", main + "^{tree}", "-p", main, "-m", "reserve {} for the NAS lesson builder, build {}".format(ref, who)).strip()
        try:
            self.g("push", "--force-with-lease={}:".format(ref), "origin", "{}:{}".format(sha, ref), env=self._auth(), timeout=300)
        except RuntimeError:
            if n in self.reserved(kind):
                return False  # held by another claimant: the caller takes the next
            raise
        return True

    def unreserve(self, kind, n):
        ref = "refs/heads/reserve/{}-{}".format(kind, "{:04d}".format(n) if kind == "dr" else n)
        self.g("push", "origin", ":" + ref, env=self._auth(), timeout=300)

    def push(self, wt, branch):
        env = self._auth()
        with clone_lock(self.data_dir):
            self.g("push", "-u", "origin", "{0}:refs/heads/{0}".format(branch), cwd=wt, env=env, timeout=600)


def local_tests(wt, ll):
    """The new pin and the count suites, when node_modules is on the box.
    Returns (True, ''), (False, why), or (None, 'ci-only: ...')."""
    vitest = os.path.join(wt, "app", "node_modules", ".bin", "vitest")
    if not os.path.exists(vitest):
        return None, "ci-only: no node_modules in the builder clone"
    files = ["src/__tests__/living-lessons-l{}-verses.test.js".format(ll), "src/__tests__/learn-crosslist.test.js"]
    r = subprocess.run([vitest, "run"] + files, cwd=os.path.join(wt, "app"), capture_output=True, timeout=900)
    if r.returncode != 0:
        return False, (r.stdout + r.stderr)[-600:].decode("utf-8", "replace")
    return True, ""


def node_preview(wt, course_key, lesson_id, branch, run=subprocess.run, pr_finder=None, timeout=900):
    """The DR-0677 publish gate on the pushed worktree (preview_lesson.mjs under
    vite-node), or {"skipped": why} on a box without node_modules. Never a pass
    it did not measure."""
    vite_node = os.path.join(wt, "app", "node_modules", ".bin", "vite-node")
    shared = os.path.join(MIRROR, "app", "node_modules")
    if not os.path.exists(vite_node) and os.path.exists(os.path.join(shared, ".bin", "vite-node")) \
            and not os.path.lexists(os.path.join(wt, "app", "node_modules")):
        os.symlink(shared, os.path.join(wt, "app", "node_modules"))  # the mirror's install, shared read-only
    if not os.path.exists(vite_node):
        return {"skipped": "no node_modules in the builder clone; the lesson goes public when its PR merges and syncs"}
    pr_url = (pr_finder or find_pr)(branch, tries=3, wait=10) or \
        "https://github.com/darrellpoe06/Kingdom-PWA-Node/tree/" + branch
    commit = subprocess.run(["git", "-C", wt, "rev-parse", "HEAD"], capture_output=True).stdout.decode().strip()
    req = json.dumps({"course_key": course_key, "lesson_id": lesson_id, "pr_url": pr_url, "commit": commit})
    r = run([vite_node, "../infra/nas-lesson-builder/preview_lesson.mjs"], cwd=os.path.join(wt, "app"),
            env=dict(os.environ, PREVIEW_REQUEST=req), capture_output=True, timeout=timeout)
    if r.returncode != 0:
        return {"skipped": "preview gate exit {}: {}".format(r.returncode, (r.stderr or b"")[-300:].decode("utf-8", "replace"))}
    try:
        return json.loads(r.stdout.decode("utf-8").strip().splitlines()[-1])
    except (ValueError, IndexError):
        return {"skipped": "the preview gate printed no JSON"}


def file_further(db, group, body, lesson_id):
    """DR-1361: one emailed newsletter may hold several lessons. After THIS lesson
    ships, each item the writer named in further_lessons becomes its own
    agent_inbox row (tagged lesson + newsletter-item + split-from:<parent>) so
    the lane builds it on its own clock (DR-0667). Brakes: only for a parent
    that arrived by email and is not itself a split item; once per parent
    (newsletter-split); at most MAX_FURTHER rows; a filing fault is reported,
    never allowed to fail a lesson that already shipped."""
    out = {"filed": 0, "skipped": None, "error": None}
    parent = group[0] if group else {}
    tags = [str(t) for t in (parent.get("tags") or [])]
    items = body.get("further_lessons") if isinstance(body, dict) else None
    if not items:
        out["skipped"] = "no further lessons named"
        return out
    if not writer.is_emailed(tags) or "newsletter-item" in tags:
        out["skipped"] = "only an emailed newsletter is split, and an item is never split again"
        return out
    if "newsletter-split" in tags:
        out["skipped"] = "this newsletter was already split"
        return out
    mail = [t for t in tags if t.startswith("mail:")]
    try:
        for i, it in enumerate(items[:writer.MAX_FURTHER], start=1):
            text = ("NEWSLETTER ITEM {} of {} (split from the emailed newsletter that became {} "
                    "by the lesson builder, DR-1361)\nItem: {}\nWhy it is its own lesson: {}\n\n"
                    "THE NEWSLETTER, in full, for the reading under the light:\n{}").format(
                i, min(len(items), writer.MAX_FURTHER), lesson_id, it["item"].strip(), it["why"].strip(),
                teaching_of(group))
            db.insert_lesson_row(parent.get("instance_id"), parent.get("created_by"), text,
                                 ["lesson", "newsletter-item", "split-from:" + str(parent.get("id")),
                                  "newsletter-title:" + it["title"].strip()[:80]] + mail, "email-split")
            out["filed"] += 1
        db.add_tags(parent.get("id"), ["newsletter-split"])
    except Exception as e:  # noqa: BLE001 -- the lesson shipped; the filing fault is reported, not raised
        out["error"] = f"{e.__class__.__name__}: {e}"[:300]
    return out


class Db(redo.RedoDb):
    """pg8000 on the database the app reads (agent_consumer.resolve_db: the
    sovereign stack when REPOINT-ARMED, the same door the box agent uses)."""

    def __init__(self, params):
        import pg8000.native  # vendored under infra/nas-agent/.vendor
        self.con = pg8000.native.Connection(
            user=params["user"], password=params["password"], host=params["host"], port=params["port"],
            database=params["database"], ssl_context=None, timeout=60)
        self.con.run("SET statement_timeout = '30s'")

    def pending(self):
        rows = self.con.run(
            "SELECT id::text, instance_id::text, created_by::text, body, tags, created_at::text FROM public.agent_inbox "
            "WHERE tags @> '[\"lesson\"]'::jsonb AND NOT tags @> '[\"lesson-captured\"]'::jsonb "
            "AND NOT tags @> '[\"withdrawn\"]'::jsonb ORDER BY (tags ? 'build-first') DESC, created_at ASC")
        return [{"id": r[0], "instance_id": r[1], "created_by": r[2], "body": r[3],
                 "tags": r[4] if isinstance(r[4], list) else json.loads(r[4] or "[]"), "created_at": r[5]} for r in rows]

    def lesson_is_built(self, rid, lesson_id, day):
        """Migration 0390 (DR-2343): this note is already that lesson. True when it was still waiting."""
        return bool(self.con.run("SELECT public.lesson_is_built(CAST(:i AS uuid), :l, CAST(:d AS date))", i=rid, l=lesson_id, d=day)[0][0])

    def quiet_published(self, rid):
        """Hold the unsent 'published' message of a lesson long live (DR-2579; 0390's own DELETE)."""
        self.con.run("DELETE FROM public.push_outbox WHERE dedupe_key = :k AND sent_at IS NULL",
                     k="lesson:" + rid + ":published")

    def notify_stage(self, rid):
        """A build milestone on the lesson channel: 'stage:<id>', never a word."""
        self.con.run("SELECT pg_notify(:c, :p)", c=CHANNEL, p=BELL_STAGE_PREFIX + rid)

    def row_tags(self, rid):
        """One row's tags (never its body), for the bell. None when gone."""
        rows = self.con.run("SELECT tags FROM public.agent_inbox WHERE id = CAST(:id AS uuid)", id=rid)
        if not rows:
            return None
        t = rows[0][0]
        return t if isinstance(t, list) else json.loads(t or "[]")

    def waiting_tags(self):
        """Every waiting lesson row's id and tags (never a body), for the bell's sweep."""
        rows = self.con.run(
            "SELECT id::text, tags FROM public.agent_inbox WHERE tags ? 'lesson' AND NOT (tags ? 'lesson-captured') "
            "AND NOT (tags ? 'lesson-building') AND NOT (tags ? 'awaiting-review') AND NOT (tags ? 'withdrawn') "
            "ORDER BY created_at ASC")
        return [{"id": r[0], "tags": r[1] if isinstance(r[1], list) else json.loads(r[1] or "[]")} for r in rows]

    def stale_sweep(self, first_hours, repeat_hours):
        """Migration 0252: alarm every root lesson row waiting past first_hours,
        no sooner than repeat_hours apart. Returns the rows alarmed (ids, never a word)."""
        rows = self.con.run(
            "SELECT id::text, created_by::text, waited_hours, alarm_no "
            "FROM public.lesson_inbox_stale_sweep(CAST(:f AS int), CAST(:r AS int))", f=first_hours, r=repeat_hours)
        return [{"id": r[0], "created_by": r[1], "waited_hours": r[2], "alarm_no": r[3]} for r in rows]

    def release_dead_claims(self, after_minutes, max_releases):
        """Migration 0349 (DR-1745): release every lesson claim held past after_minutes
        that nobody finished; past max_releases the row is given up with its reason.
        Returns ids, minutes and outcomes only (never a word)."""
        rows = self.con.run(
            "SELECT id::text, held_minutes, release_no, outcome "
            "FROM public.lesson_inbox_release_dead_claims(CAST(:a AS int), CAST(:m AS int))",
            a=after_minutes, m=max_releases)
        return [{"id": r[0], "held_minutes": r[1], "release_no": r[2], "outcome": r[3]} for r in rows]

    def claim(self, rid, ts):
        """Atomic: the row is ours only if no one holds it and it is not captured."""
        rows = self.con.run(
            "UPDATE public.agent_inbox SET tags = tags || CAST(:add AS jsonb) WHERE id = CAST(:id AS uuid) "
            "AND NOT (tags ?| array['lesson-building','lesson-captured']) RETURNING id::text",
            add=json.dumps(["lesson-building", stage_tag("claimed", ts)]), id=rid)
        return bool(rows)

    def insert_lesson_row(self, instance_id, created_by, body, tags, source):
        """A new inbox row the lane will pick up (DR-1361 split items): the same
        INSERT lesson_mail.py uses, so a split item is a lesson row like any other."""
        self.con.run(
            "INSERT INTO public.agent_inbox (instance_id, created_by, body, tags, source) "
            "VALUES (CAST(:iid AS uuid), CAST(:cby AS uuid), :body, CAST(:tags AS jsonb), :src)",
            iid=instance_id, cby=created_by, body=body, tags=json.dumps(list(tags)), src=source)

    def add_tags(self, rid, tags):
        self.con.run(
            "UPDATE public.agent_inbox SET tags = tags || (SELECT coalesce(jsonb_agg(x), '[]'::jsonb) "
            "FROM jsonb_array_elements(CAST(:add AS jsonb)) x WHERE NOT agent_inbox.tags @> jsonb_build_array(x)) "
            "WHERE id = CAST(:id AS uuid)", add=json.dumps(list(tags)), id=rid)

    def remove_tags(self, rid, names):
        self.con.run("UPDATE public.agent_inbox SET tags = tags - CAST(:names AS text[]) WHERE id = CAST(:id AS uuid)",
                     names=list(names), id=rid)

    def insert_version(self, r):
        refuse_published_backfill(r)
        self.con.run(
            "INSERT INTO public.lesson_versions (build_id, teaching_row_id, instance_id, lesson_id, writer, family, "
            "model_label, prompt_sha256, prompt_text, body, gate_results, elapsed_ms, usage, error, published, backfill, source_ref) VALUES "
            "(CAST(:build_id AS uuid), CAST(:teaching_row_id AS uuid), CAST(:instance_id AS uuid), :lesson_id, :writer, "
            ":family, :model_label, :prompt_sha256, :prompt_text, CAST(:body AS jsonb), CAST(:gate_results AS jsonb), "
            ":elapsed_ms, CAST(:usage AS jsonb), :error, :published, :backfill, :source_ref)",
            build_id=r["build_id"], teaching_row_id=r["teaching_row_id"], instance_id=r["instance_id"],
            lesson_id=r["lesson_id"], writer=r["writer"], family=r["family"], model_label=r["model_label"],
            prompt_sha256=r["prompt_sha256"], prompt_text=r["prompt_text"], body=json.dumps(r["body"]),
            gate_results=json.dumps(r["gate_results"]), elapsed_ms=r["elapsed_ms"], usage=json.dumps(r["usage"] or {}),
            error=r["error"], published=r["published"], backfill=bool(r.get("backfill")),
            source_ref=r.get("source_ref"))

    def settings(self):
        """(mode, selected, backfill_requested) from public.lesson_builder_settings,
        the Governor's in-app control. Absent table/row -> None."""
        try:
            rows = self.con.run("SELECT writer_mode, selected_writers, backfill_requested_at::text, "
                                "backfill_done_at::text, backfill_scope FROM public.lesson_builder_settings WHERE id = 1")
        except Exception:  # noqa: BLE001 -- the migration has not reached this database yet
            return None
        if not rows:
            return None
        r = rows[0]
        return {"mode": r[0], "selected": list(r[1] or []), "backfill_requested_at": r[2],
                "backfill_done_at": r[3], "backfill_scope": r[4]}

    def write_preview(self, rows):
        """One transaction: the lesson's rows as a PREVIEW in the NAS copy
        (DR-0677). A public row is never touched: a lesson already public is
        the sync's, not the builder's. The 0242 trigger refuses the row unless
        its gate verdict passed over exactly its content hash."""
        doc = json.dumps(rows)
        self.con.run("BEGIN")
        try:
            self.con.run(
                "INSERT INTO public.curriculum_courses (course_key, position, title, category, wiring, unit_cap, meta, session_flow, entry) "
                "SELECT c.course_key, c.position, c.title, c.category, c.wiring, c.unit_cap, c.meta, c.session_flow, c.entry "
                "FROM jsonb_to_recordset(CAST(:doc AS jsonb)->'courses') AS c(course_key text, position int, title text, "
                "category text, wiring text, unit_cap text, meta jsonb, session_flow jsonb, entry jsonb) "
                "ON CONFLICT (course_key) DO NOTHING", doc=doc)
            n = self.con.run(
                "INSERT INTO public.curriculum_lessons (course_key, lesson_id, position, key_order, title, big_idea, in_app, "
                "lesson_text, anchor, benefits, facilitator, child_keys, rest, content_sha256, status, pr_url, source_commit, gate_verdict) "
                "SELECT l.course_key, l.lesson_id, l.position, l.key_order, l.title, l.big_idea, l.in_app, l.lesson_text, l.anchor, "
                "l.benefits, l.facilitator, l.child_keys, l.rest, l.content_sha256, 'preview', l.pr_url, l.source_commit, l.gate_verdict "
                "FROM jsonb_to_recordset(CAST(:doc AS jsonb)->'lessons') AS l(course_key text, lesson_id text, position int, "
                "key_order text[], title text, big_idea text, in_app text, lesson_text text, anchor jsonb, benefits jsonb, "
                "facilitator jsonb, child_keys text[], rest jsonb, content_sha256 text, pr_url text, source_commit text, gate_verdict jsonb) "
                "ON CONFLICT (course_key, lesson_id) DO UPDATE SET position = EXCLUDED.position, key_order = EXCLUDED.key_order, "
                "title = EXCLUDED.title, big_idea = EXCLUDED.big_idea, in_app = EXCLUDED.in_app, lesson_text = EXCLUDED.lesson_text, "
                "anchor = EXCLUDED.anchor, benefits = EXCLUDED.benefits, facilitator = EXCLUDED.facilitator, "
                "child_keys = EXCLUDED.child_keys, rest = EXCLUDED.rest, content_sha256 = EXCLUDED.content_sha256, "
                "pr_url = EXCLUDED.pr_url, source_commit = EXCLUDED.source_commit, gate_verdict = EXCLUDED.gate_verdict, updated_at = now() "
                "WHERE curriculum_lessons.status = 'preview' RETURNING lesson_id", doc=doc)
            if not n:
                raise ValueError("the lesson is already public in the NAS copy; the sync owns it")
            for table, cols, types in (
                    ("curriculum_lesson_bands", "band, position, text", "band text, position int, text text"),
                    ("curriculum_lesson_quiz", "position, q, answer, question", "position int, q text, answer int, question jsonb"),
                    ("curriculum_lesson_movements", "position, title, text, movement", "position int, title text, text text, movement jsonb"),
                    ("curriculum_lesson_provenance", "position, kind, detail", "position int, kind text, detail jsonb"),
                    ("curriculum_lesson_verse_spans", "position, field, quoted, book, chapter, verses",
                     "position int, field text, quoted text, book text, chapter int, verses text")):
                key = {"curriculum_lesson_provenance": "sources", "curriculum_lesson_verse_spans": "verse_spans"}.get(
                    table, table.replace("curriculum_lesson_", ""))
                self.con.run(
                    "DELETE FROM public.{t} x USING jsonb_to_recordset(CAST(:doc AS jsonb)->'lessons') AS l(course_key text, lesson_id text) "
                    "WHERE x.course_key = l.course_key AND x.lesson_id = l.lesson_id".format(t=table), doc=doc)
                self.con.run(
                    "INSERT INTO public.{t} (course_key, lesson_id, {c}) SELECT r.course_key, r.lesson_id, {rc} "
                    "FROM jsonb_to_recordset(CAST(:doc AS jsonb)->'{k}') AS r(course_key text, lesson_id text, {ty})".format(
                        t=table, c=cols, rc=", ".join("r." + x.strip() for x in cols.split(",")), k=key, ty=types), doc=doc)
            self.con.run("COMMIT")
        except Exception:
            self.con.run("ROLLBACK")
            raise

    def promotions(self):
        """Rows of public.lesson_parity_promotion (DR-0671), or None when the
        parity loop's migration has not reached this database."""
        try:
            rows = self.con.run("SELECT writer_family, model_label, status, held FROM public.lesson_parity_promotion")
        except Exception:  # noqa: BLE001 -- table absent: the config's primary stands
            return None
        return [{"writer_family": r[0], "model_label": r[1], "status": r[2], "held": r[3]} for r in rows]

    def publish_status(self, status):
        """What the service sees (writers tried, state) -- for the app's tick-boxes."""
        try:
            self.con.run("INSERT INTO public.lesson_builder_settings (id, service_status, service_status_at) "
                         "VALUES (1, CAST(:s AS jsonb), now()) ON CONFLICT (id) DO UPDATE SET "
                         "service_status = EXCLUDED.service_status, service_status_at = now()", s=json.dumps(status))
        except Exception:  # noqa: BLE001
            pass

    def backfill_done(self, summary):
        self.con.run("UPDATE public.lesson_builder_settings SET backfill_done_at = now(), "
                     "backfill_summary = CAST(:s AS jsonb) WHERE id = 1", s=json.dumps(summary))

    # -- decisions (public.lesson_decisions, written by the app) -------------
    DECISION_COLS = ("id", "build_id", "teaching_row_id", "version_id", "merge_map", "edits", "status")

    def decision(self, did):
        rows = self.con.run("SELECT id::text, build_id::text, teaching_row_id::text, version_id::text, merge_map, edits, status "
                            "FROM public.lesson_decisions WHERE id = CAST(:id AS uuid)", id=did)
        if not rows:
            return None
        d = dict(zip(self.DECISION_COLS, rows[0]))
        for k in ("merge_map", "edits"):
            if isinstance(d[k], str):
                d[k] = json.loads(d[k])
        return d

    def pending_decisions(self):
        return [r[0] for r in self.con.run(
            "SELECT id::text FROM public.lesson_decisions WHERE status = 'decided' ORDER BY decided_at ASC")]

    def claim_decision(self, did):
        return bool(self.con.run("UPDATE public.lesson_decisions SET status = 'building' WHERE id = CAST(:id AS uuid) "
                                 "AND status = 'decided' RETURNING id", id=did))

    def update_decision(self, did, **f):
        sets, args = ["processed_at = now()"], {"id": did}
        for k, v in f.items():
            if k not in ("status", "gate_result", "lesson_id", "branch", "pr_url"):
                raise ValueError(k)
            sets.append("{0} = {1}".format(k, "CAST(:gate_result AS jsonb)" if k == "gate_result" else ":" + k))
            args[k] = json.dumps(v) if k == "gate_result" else v
        self.con.run("UPDATE public.lesson_decisions SET " + ", ".join(sets) + " WHERE id = CAST(:id AS uuid)", **args)

    def versions(self, build_id):
        rows = self.con.run("SELECT id::text, writer, family, model_label, prompt_sha256, prompt_text, body, gate_results "
                            "FROM public.lesson_versions WHERE build_id = CAST(:b AS uuid) AND NOT backfill", b=build_id)
        out = []
        for r in rows:
            body = r[6] if not isinstance(r[6], str) else json.loads(r[6])
            g = r[7] if not isinstance(r[7], str) else json.loads(r[7])
            out.append({"id": r[0], "writer": r[1], "family": r[2], "model_label": r[3], "prompt_sha256": r[4],
                        "prompt_text": r[5], "body": body, "gates": g, "ok": body is not None})
        return out

    def rows_by_build(self, build_id):
        rows = self.con.run(
            "SELECT id::text, instance_id::text, created_by::text, body, tags, created_at::text FROM public.agent_inbox "
            "WHERE tags @> CAST(:t AS jsonb) ORDER BY created_at ASC", t=json.dumps(["build-group:" + build_id]))
        return [{"id": r[0], "instance_id": r[1], "created_by": r[2], "body": r[3],
                 "tags": r[4] if isinstance(r[4], list) else json.loads(r[4] or "[]"), "created_at": r[5]} for r in rows]

    def listen(self):
        self.con.run("LISTEN " + CHANNEL)

    def socket(self):
        for attr in ("_usock", "_sock"):
            s = getattr(self.con, attr, None)
            if s is not None and hasattr(s, "fileno"):
                return s
        return None

    def drain(self):
        """Pump the connection and return every notified row id."""
        self.con.run("SELECT 1")
        out = []
        while self.con.notifications:
            n = self.con.notifications.popleft()
            out.append(n[2] if isinstance(n, (tuple, list)) else getattr(n, "payload", ""))
        return [x for x in out if x]


def resolve_db_params():
    sys.path.insert(0, os.path.join(HERE, "..", "nas-agent"))
    from agent_consumer import resolve_db  # noqa: E402 -- also puts the vendored pg8000 on sys.path
    return resolve_db()


def resolve_hosted():
    sys.path.insert(0, os.path.join(HERE, "..", "nas-lesson-voice"))
    try:
        import lesson_voice_transcribe as lv  # noqa: E402
        source, url, _ = lv.load_live()
        hurl, hkey = lv.load_hosted()
        if source == "sovereign" and hurl and hkey and hurl != url:
            return {"url": hurl, "key": hkey}
    except Exception:  # noqa: BLE001
        pass
    return None


class Hosted:
    """The hosted copy the hourly Routine reads (DR-0614): the builder carries
    its outcome tags there so the Routine never builds the same teaching."""

    def __init__(self, url, key):
        sys.path.insert(0, os.path.join(HERE, "..", "nas-lesson-voice"))
        import lesson_voice_transcribe as lv  # noqa: E402
        self.io = lv.SupabaseIO(url, key)

    def merge_tags(self, rid, tags):
        self.io.merge_tags(rid, tags)




# =============================================================================
# THE DECISION STAGE -- Darrell's choice or merge, gated again, then shipped
# =============================================================================
# Darrell 2026-09-29: "When we have all same lessons those end in PoeTech for
# me to review their and the decide on which one or merge 2 of them or all of
# them..." The app writes public.lesson_decisions (DR-0669 documents the
# shape): a version_id (take one), and/or a merge_map {part: version_id}, and
# edits {part: text}. Quoted Scripture is LOCKED: an edit may not change,
# add or drop a quoted span. The composite is assembled here, EVERY gate runs
# on it again, and only a composite that passes them all ships.

import copy  # noqa: E402

PART_KEYS = ("title", "slug", "placement", "bigIdea", "inApp", "anchor", "benefits", "levels.child",
             "levels.youth", "levels.teen", "levels.senior", "quiz", "facilitator", "lesson_intro",
             "movements", "lesson_close", "dr_summary")


class Rewrite(Build):
    """A published lesson written again from the words it came from (DR-2341). It
    meets every gate a new lesson meets, keeps its id, its number, its record and
    the day it joined, and leaves the inbox rows exactly as they are."""

    def __init__(self, item, asked, group, *args, **kw):
        super().__init__(group, *args, **kw)
        self.item, self.asked, self.mode = item, asked, writer.HOUSE_FIRST if any(writer.is_tower(w) for w in self.writers) else self.mode

    def stage(self, name, extra=()):
        self.report["stages"][name] = self.now()

    def finish(self, add, remove=(), companions_add=(), hosted_add=()):
        pass

    def _run(self):
        self.git.fetch()
        path = PER_FILE + self.item["lesson_id"] + ".js"
        old = self.git.show(redo.MAIN, path)
        teaching = teaching_of(self.group)
        verses = gates.cited_references(teaching, self.corpus)
        prompt = writer.build_prompt(teaching, self.group, self.owners, verses, title_hint=(
            "{} -- THIS LESSON IS BEING WRITTEN AGAIN; keep its subject and its title.{}".format(self.item["title"], self._asked_rule())))
        versions = self._write_versions(prompt, writer.sha256_text(prompt), teaching, verses)
        chosen, why = gates.select_version(versions, writer.primary_name(self.writers))
        if chosen is None or not (chosen["gates"].get("passed") and chosen["gates"].get("verse_passed")):
            self._store(versions, None)
            raise BuildFailed(why + ": " + "; ".join("{} {}".format(v["writer"], v.get("error") or self._gate_summary(v["gates"])) for v in versions))
        ll = int(re.match(r"ll(\d+)-", self.item["lesson_id"]).group(1))
        day = re.search(r"export const ADDED = '(\d{4}-\d{2}-\d{2})'", old)
        dr = re.search(r"DR-(\d{4})", old)
        module = dict(lesson_module(chosen["body"], ll), id=self.item["lesson_id"], title=self.item["title"])
        sha = self.git.g("rev-parse", redo.MAIN).strip()
        branch = "claude/redo-whole-l{}-{}".format(ll, self.build_id[:8])
        self.worktree = self.git.worktree_add(branch, self.build_id)
        text = lesson_file_js(module, ll, int(dr.group(1)) if dr else 2341, day.group(1) if day else self.today, self.group, chosen)
        self.git.write(self.worktree, path, "// Written again {} at Darrell's word, order item {} (DR-2341).\n".format(self.today, self.item["id"]) + text)
        files, test = [path], "app/src/__tests__/living-lessons-l{}-verses.test.js".format(ll)
        # The old text's own pins cannot hold the new text. Every verse of the new
        # one is pinned in their place; the old files stay in the history.
        for f in self.git.g("ls-files", "app/src/__tests__/living-lessons-l{}-*".format(ll), "app/src/__tests__/living-lessons-ll{}-*".format(ll), cwd=self.worktree).split():
            if f != test:
                os.remove(os.path.join(self.worktree, f))
            files.append(f)
        self.git.write(self.worktree, test, verse_test_js(module, ll, int(dr.group(1)) if dr else 2341, day.group(1) if day else self.today, self.group, chosen))
        files.append(test)
        if self._keep_the_people(module):
            files.append(people.DIR + module["id"] + ".json")
        if self.local_tests:
            ok, detail = self.local_tests(self.worktree, ll)
            if ok is False:
                raise BuildFailed("local tests failed: " + detail)
        self.git.commit(self.worktree, "Lesson L{} written again: {}".format(ll, module["title"]),
                        "At Darrell's word (DR-2341), from the words it came from.\nRows: {}. Writer: {}.\n\n"
                        "Co-authored-by: Claude <noreply@anthropic.com>".format(", ".join(self.ids), chosen["writer"]))
        self.git.push(self.worktree, branch)
        self._store(versions, chosen, module["id"])
        self.report.update(outcome="published", branch=branch, before={"commit": sha, "files": sorted(set(files))})
        self._drop_worktree()
        return self.report


class DecisionError(Exception):
    def __init__(self, part, why):
        super().__init__("{}: {}".format(part, why))
        self.part, self.why = part, why


def _part_path(key):
    if key in PART_KEYS:
        return key.split(".")
    m = re.match(r"^movements\.(\d+)(?:\.(title|text))?$", key)
    if m:
        return ["movements", int(m.group(1))] + ([m.group(2)] if m.group(2) else [])
    raise DecisionError(key, "not a part of a lesson")


def get_part(body, key):
    cur = body
    for k in _part_path(key):
        try:
            cur = cur[k]
        except (KeyError, IndexError, TypeError):
            raise DecisionError(key, "the version has no such part")
    return cur


def set_part(body, key, value):
    path = _part_path(key)
    cur = body
    for k in path[:-1]:
        cur = cur[k]
    last = path[-1]
    if isinstance(cur, list) and isinstance(last, int):
        if last < len(cur):
            cur[last] = value
        elif last == len(cur):
            cur.append(value)
        else:
            raise DecisionError(key, "movement {} would leave a gap".format(last))
    else:
        cur[last] = value


def quoted_spans_of(value):
    """Every (quoted text, reference) in a part, in order -- the lock on His words."""
    texts = []

    def walk(v):
        if isinstance(v, str):
            texts.append(v)
        elif isinstance(v, list):
            for x in v:
                walk(x)
        elif isinstance(v, dict):
            for x in v.values():
                walk(x)
    walk(value)
    out = []
    for t in texts:
        for m in gates.QUOTED.finditer(t):
            out.append(m.group(1))
    return out


def assemble(decision, versions_by_id):
    """(composite body, sources {part: version id}). Raises DecisionError naming
    the part. Unmapped parts come from the base version: version_id, else the
    version the merge map names for its first part."""
    mm = decision.get("merge_map") or {}
    base = decision.get("version_id") or next(iter(mm.values()), None)
    if not base or base not in versions_by_id:
        raise DecisionError("version_id", "the decision names no stored version of this teaching")
    body = copy.deepcopy(versions_by_id[base].get("body") or {})
    if body.get("verdict") != "lesson":
        raise DecisionError("version_id", "the base version is not a lesson draft")
    sources = {k: base for k in PART_KEYS}
    for key in sorted(mm, key=lambda k: (0 if k in PART_KEYS else 1, k)):
        vid = mm[key]
        if vid not in versions_by_id or not isinstance(versions_by_id[vid].get("body"), dict):
            raise DecisionError(key, "version {} is not a stored draft of this teaching".format(vid))
        set_part(body, key, copy.deepcopy(get_part(versions_by_id[vid]["body"], key)))
        sources[key] = vid
    for key, text in (decision.get("edits") or {}).items():
        old = get_part(body, key)
        if not isinstance(old, str) or not isinstance(text, str):
            raise DecisionError(key, "an edit replaces text, and this part is not text")
        if quoted_spans_of(old) != quoted_spans_of(text):
            raise DecisionError(key, "the edit changes quoted Scripture; His words are locked")
        set_part(body, key, text)
        sources[key] = "edit"
    body["verdict"] = "lesson"
    return body, sources


def part_of(where, quoted, body):
    """Map a gate's `where` (quotation-integrity field names) to the lesson part
    Darrell chose, so a failure names what to fix."""
    if where.startswith("levels.") or where in ("bigIdea", "inApp"):
        return where
    if where == "anchor.theme":
        return "anchor"
    for prefix, part in (("quiz", "quiz"), ("talkingPoints", "facilitator"), ("benefits", "benefits")):
        if where.startswith(prefix):
            return part
    if where == "lesson":
        if quoted and quoted in (body.get("lesson_intro") or ""):
            return "lesson_intro"
        for i, m in enumerate(body.get("movements") or []):
            if quoted and quoted in "{} {}".format(m.get("title", ""), m.get("text", "")):
                return "movements.{}".format(i)
        if quoted and quoted in (body.get("lesson_close") or ""):
            return "lesson_close"
        return "lesson"
    return where


def composite_failures(g, body):
    """[{check, part, detail}] -- the exact failing check and the part it failed on."""
    out = []
    for f in (g.get("verse") or {}).get("faults") or []:
        out.append({"check": "verse:" + f.get("kind", ""), "part": part_of(f.get("where", ""), f.get("quoted"), body),
                    "detail": "({}) {}".format(f.get("ref"), f.get("quoted", ""))[:300]})
    for k in ("quotation", "voice"):
        for pr in (g.get(k) or {}).get("problems") or []:
            where = pr.split(":", 1)[0]
            out.append({"check": k, "part": part_of(where, None, body), "detail": pr[:300]})
    for pr in (g.get("depth") or {}).get("problems") or []:
        m = re.search(r"the (child|youth|teen|senior) band", pr)
        out.append({"check": "depth", "part": "levels." + m.group(1) if m else "lesson", "detail": pr})
    for pr in (g.get("structure") or {}).get("problems") or []:
        out.append({"check": "structure", "part": "structure", "detail": pr})
    rg = g.get("repo_gates") or {}
    if rg and rg.get("skipped") is None and not rg.get("passed"):
        for k, x in rg.items():
            if isinstance(x, dict) and x.get("passed") is False:
                out.append({"check": "repo:" + k, "part": "levels" if k in ("fullLevels", "readingLevel", "differentiation", "title") else k,
                            "detail": json.dumps({kk: vv for kk, vv in x.items() if kk != "passed"})[:300]})
    return out


def gate_composite(body, corpus, band_gates=None):
    try:
        module = lesson_module(body, 0) if not writer.schema_problems(body) else None
    except (KeyError, TypeError) as e:
        module = None
    g = gates.gate_version(body, module, corpus, writer.schema_problems, band_gates=band_gates)
    return g, composite_failures(g, body)


def find_pr(branch, opener=None, tries=6, wait=20):
    """The PR the lane opened for this branch (auto-open-pr.yml), or ''."""
    import urllib.request as ur
    opener = opener or ur.urlopen
    url = "https://api.github.com/repos/darrellpoe06/Kingdom-PWA-Node/pulls?state=all&head=darrellpoe06:" + branch
    for i in range(tries):
        try:
            with opener(url, timeout=15) as res:
                prs = json.loads(res.read().decode("utf-8"))
            if prs:
                return prs[0].get("html_url", "")
        except Exception:  # noqa: BLE001
            pass
        if i + 1 < tries:
            time.sleep(wait)
    return ""


class Decide:
    """One decision row -> the composite -> every gate -> ship, or say exactly
    which check failed on which part and ship nothing."""

    def __init__(self, decision_id, db, git, corpus, data_dir=DATA, hosted=None, band_gates=None,
                 local_tests=None, now=utc_now, pr_finder=find_pr, previewer=None):
        self.id, self.db, self.git, self.corpus = decision_id, db, git, corpus
        self.previewer = previewer
        self.data_dir, self.hosted, self.band_gates = data_dir, hosted, band_gates
        self.local_tests, self.now, self.pr_finder = local_tests, now, pr_finder

    def run(self):
        d = self.db.decision(self.id)
        if not d:
            return {"decision": self.id, "outcome": "missing"}
        if not self.db.claim_decision(self.id):
            return {"decision": self.id, "outcome": "not-decided-or-taken"}
        versions = {v["id"]: v for v in self.db.versions(d["build_id"])}
        try:
            body, sources = assemble(d, versions)
        except DecisionError as e:
            res = {"passed": False, "failures": [{"check": "assemble", "part": e.part, "detail": e.why}]}
            self.db.update_decision(self.id, status="gate-failed", gate_result=res)
            return {"decision": self.id, "outcome": "gate-failed", "gate_result": res}
        g, failures = gate_composite(body, self.corpus, self.band_gates)
        if not (g.get("passed") and g.get("verse_passed")):
            res = {"passed": False, "failures": failures or [{"check": "gates", "part": "lesson", "detail": "did not pass"}],
                   "gates": g, "sources": sources}
            self.db.update_decision(self.id, status="gate-failed", gate_result=res)
            return {"decision": self.id, "outcome": "gate-failed", "gate_result": res}
        group = self.db.rows_by_build(d["build_id"])
        if not group:
            self.db.update_decision(self.id, status="failed", gate_result={"passed": True, "why": "no teaching row carries this build"})
            return {"decision": self.id, "outcome": "failed"}
        first = next(iter(versions.values()))
        used = sorted(set(v for v in sources.values() if v != "edit"))
        chosen = {"writer": versions[used[0]]["writer"] if len(used) == 1 and "edit" not in sources.values() else "composite",
                  "family": versions[used[0]].get("family") if len(used) == 1 else "merge",
                  "model_label": "decision " + self.id, "body": body, "gates": g,
                  "prompt_sha256": first.get("prompt_sha256"), "prompt_text": first.get("prompt_text"),
                  "elapsed_ms": 0, "usage": {}, "selection_why": "Darrell's decision {} ({} version(s){})".format(
                      self.id, len(used), ", edited" if "edit" in sources.values() else "")}
        b = Build(group, self.db, self.git, [], self.corpus, data_dir=self.data_dir, hosted=self.hosted,
                  band_gates=self.band_gates, local_tests=self.local_tests, now=self.now, previewer=self.previewer)
        b.stage("decided", ["build-decision:" + self.id])
        for r in group:
            self.db.add_tags(r["id"], ["lesson-building"])
            self.db.remove_tags(r["id"], ["awaiting-review"])
        try:
            self.git.fetch()
            report = b.ship(chosen, list(versions.values()) + [chosen], store=[chosen])
        except Exception as e:  # noqa: BLE001
            report = b.fail(e)
        if report.get("outcome") != "published":
            self.db.update_decision(self.id, status="failed", gate_result={"passed": True, "gates": g, "why": report.get("why")})
            return {"decision": self.id, "outcome": "failed", "why": report.get("why")}
        pr = self.pr_finder(report["branch"]) if self.pr_finder else ""
        self.db.update_decision(self.id, status="shipped", lesson_id=report["lesson_id"], branch=report["branch"],
                                pr_url=pr or None, gate_result={"passed": True, "gates": g, "sources": sources})
        return {"decision": self.id, "outcome": "shipped", "lesson_id": report["lesson_id"], "branch": report["branch"], "pr": pr}

# =============================================================================
# BACKFILL: existing lessons through the writers -- for comparison ONLY
# =============================================================================
# Darrell 2026-09-29: "Or just do all lessons from all LLMs at the same time...
# also as an option..." A published lesson's prompt is rebuilt ONLY from its
# recorded source (the source section of the decision record that names it).
# A lesson whose source cannot be recovered faithfully is SKIPPED with the
# reason; nothing is invented. Backfill versions are stored with backfill=true
# and published=false -- ALWAYS: the code path has no file write and no push,
# Db.insert_version refuses a published backfill row, and the table carries
# CHECK (NOT (backfill AND published)). A backfill never replaces a lesson.

SOURCE_HEADINGS = ("The report", "Context", "The source", "What was sent", "The teaching", "What Darrell sent")
MIN_SOURCE_WORDS = 40
LESSON_HEAD = re.compile(r"id: '(ll\d+-[a-z0-9-]+)',\n\s+title: '((?:[^'\\]|\\.)*)'")


def split_sections(md):
    out, head, buf = [], None, []
    for line in (md or "").splitlines():
        m = re.match(r"^##\s+(.+?)\s*$", line)
        if m:
            if head is not None:
                out.append((head, "\n".join(buf).strip()))
            head, buf = m.group(1), []
        elif head is not None:
            buf.append(line)
    if head is not None:
        out.append((head, "\n".join(buf).strip()))
    return out


def recorded_source(lesson_id, dr_texts):
    """(source, source_ref) or (None, why). Only a recorded source section of a
    decision record that names the lesson; never a reconstruction."""
    names = sorted(n for n, t in dr_texts.items() if lesson_id in (t or ""))
    if not names:
        return None, "no decision record names this lesson"
    for name in names:
        for heading, text in split_sections(dr_texts[name]):
            if heading in SOURCE_HEADINGS and len(text.split()) >= MIN_SOURCE_WORDS:
                return text, "docs/decisions/{}#{}".format(name, heading)
    return None, "the record(s) {} carry no source section of {} words or more".format(", ".join(names), MIN_SOURCE_WORDS)


def published_lessons(living_src):
    return [(m.group(1), m.group(2).replace("\\'", "'")) for m in LESSON_HEAD.finditer(living_src or "")]


def backfill_record(base):
    """The ONE place a backfill row is shaped: published is forced False."""
    rec = dict(base)
    rec["backfill"] = True
    rec["published"] = False
    return rec


def refuse_published_backfill(rec):
    if rec.get("backfill") and rec.get("published"):
        raise ValueError("a backfill version can never be published: it would replace a lesson")


class Backfill:
    def __init__(self, lesson_id, title, source, source_ref, db, writers, corpus, mode=writer.DEFAULT_MODE,
                 selected=(), band_gates=None, owners=OWNER_IDS, writer_timeout=WRITER_MAX_SECONDS, build_id=None,
                 fixes=None):
        self.lesson_id, self.title, self.source, self.source_ref = lesson_id, title, source, source_ref
        self.fixes = fixes
        self.db, self.writers, self.corpus = db, writers, corpus
        self.mode, self.selected, self.band_gates, self.owners = mode, selected, band_gates, owners
        self.writer_timeout = writer_timeout
        self.build_id = build_id or str(uuid.uuid4())

    def run(self):
        verses = gates.cited_references(self.source, self.corpus)
        prompt = writer.build_prompt(self.source, [], self.owners, verses, title_hint=(
            "{} -- BACKFILL: this lesson is already published; write it fresh from its recorded source, "
            "for comparison only".format(self.title)))
        run_writers, note = writer.select_writers(self.writers, self.mode, self.selected)
        results, tried = writer.fan_out(run_writers, prompt, self.writer_timeout, fixes=self.fixes, teaching=self.source)
        stored, errors = 0, []
        for r in results:
            obj = None
            if r["ok"]:
                try:
                    obj = gates.canonical_apostrophes(writer.extract_json(r["text"]))
                    obj, mended = gates.mend_unreferenced_quotes(obj, self.corpus)
                    if mended:
                        r["mended_quotes"] = mended[:40]
                except ValueError as e:
                    r["error"] = "unreadable reply: {}".format(e)
            obj = writer.apply_post_fix(self.fixes, r, self.source, obj)
            module = lesson_module(obj, 0) if (isinstance(obj, dict) and obj.get("verdict") == "lesson"
                                              and not writer.schema_problems(obj)) else None
            g = gates.gate_version(obj, module, self.corpus, writer.schema_problems, band_gates=self.band_gates) \
                if obj is not None else {"passed": False, "verse_passed": False}
            if r.get("parity_fixes"):
                g = dict(g, parity_fixes=r["parity_fixes"])
            rec = backfill_record({
                "build_id": self.build_id, "teaching_row_id": None, "instance_id": None, "lesson_id": self.lesson_id,
                "writer": r["writer"], "family": r.get("family"), "model_label": r.get("model_label"),
                "prompt_sha256": r["prompt_sha256"], "prompt_text": prompt, "body": obj, "gate_results": g,
                "elapsed_ms": r.get("elapsed_ms"), "usage": r.get("usage"), "error": r.get("error") or None,
                "source_ref": self.source_ref})
            try:
                self.db.insert_version(rec)
                stored += 1
            except Exception as e:  # noqa: BLE001
                errors.append("{}: {}".format(r["writer"], e))
        return {"lesson_id": self.lesson_id, "source_ref": self.source_ref, "mode": note, "tried": tried,
                "written": len(results), "stored": stored, "errors": errors}

# =============================================================================
# the service: LISTEN, claim, spawn a budgeted build per teaching
# =============================================================================

def readiness(env=None, writers=None, token_file=TOKEN_FILE):
    """(ready, status). Ready = at least one writer reachable AND a push
    credential on the box. Status names every writer tried and why; a writer
    nobody configured reads "not configured", never an error."""
    env = env if env is not None else os.environ
    if writers is None:
        writers, problems = writer.writers_from_configs(writer.load_writer_configs(env), env=env,
                                                         extra_paths=writer_paths(env))
    else:
        problems = []
    tried = list(problems)
    reachable = []
    for w in writers:
        try:
            ok, why = w.probe()
        except Exception as e:  # noqa: BLE001
            ok, why = False, "probe raised: {}".format(e)
        entry = {"writer": w.name, "kind": w.kind, "family": w.family, "primary": w.primary, "ok": ok, "why": why,
                 "configured": not str(why).startswith(writer.NOT_CONFIGURED),
                 # One word each, from fixed lists, so the census may carry them (DR-1823).
                 "cause": writer.probe_cause(ok, why)}
        if writer.seat_of(w):
            entry["seat"] = writer.seat_of(w)
        tried.append(entry)
        if ok:
            reachable.append(w.name)
    push = os.path.isfile(token_file)
    state = "ready" if (reachable and push) else "waiting on a writer" if not reachable else "waiting on a push credential"
    return bool(reachable and push), {"state": state, "writers": tried, "reachable": reachable,
                                      "push_credential": "present" if push else "missing at " + token_file}


def writer_paths(env):
    return [p for p in env.get("LESSON_WRITER_PATHS", "").split(":") if p]


def job_of(payload):
    """What a notification asks for: ('sweep', None) | ('row', id) |
    ('decision', id) | ('backfill', None) | ('stage', id) -- a build milestone,
    which only rings the bell (DR-0725)."""
    if not payload:
        return "sweep", None
    if payload.startswith("decision:"):
        return "decision", payload[len("decision:"):]
    if payload == "backfill":
        return "backfill", None
    if payload == "redo":
        return "redo", None
    if payload.startswith(BELL_STAGE_PREFIX):
        return "stage", payload[len(BELL_STAGE_PREFIX):]
    return "row", payload


# =============================================================================
# THE BELL (DR-0725) -- the notification that starts a build also wakes the
# lesson intake session. No timer.
# Darrell 2026-09-30: "I don't like timers... they cost more than we need...
# don't we have a better solution/s?" and 2026-10-01: "Why can't it just be
# triggered by me doing the lesson so it's not a timer!!!!!"
# Migration 0243's pg_notify('lesson_inbox', <row id>) -- the id only, never a
# word -- reaches this LISTENer when a lesson row lands. The builder's own
# milestones ring the same channel with 'stage:<row id>' (claimed -> building,
# gated, and every finish: shipped, awaiting-review, failed, deferred, captured).
# Each NEW milestone of a row sends ONE repository_dispatch `lesson-waiting`,
# carrying the row ids only; lesson-inbox-bell.yml reads the rows in flight and
# comments on the standing bell PR only when a row reached a new milestone.
# DEDUPED: one ring per row key (its id plus its milestone, bell_milestone),
# kept in bell.json across restarts -- a re-notified row (a tag such as
# `mirrored` added) never rings twice, while a row the builder tried and handed
# back (a new `build:<stage>@` tag) is a new key and rings once more.
# Darrell 2026-10-01 asked "how long?" of a lesson showing "building": the
# milestones are how he and the intake session see progress as it happens.
# BRAKES (DR-0248 deterministic class): spacing (a burst is one dispatch,
# flushed after the spacing so the last row of a burst is never missed); a
# per-day cap (a ring past it waits for the window, never exceeds it);
# single-flight (one systemd service, one process, one bell); the stop-paths
# are the builder's own (ARMED-BY-RECORD, services.json enabled:false) plus
# LESSON_BELL=off in lesson-builder.env. The token is read in place from the
# NAS-resident secret the builder already pushes with (DR-0085); never logged.
# The services-sync sweep the builder already receives re-offers any waiting
# row that never rang (the dedupe makes it free when nothing is new).
# =============================================================================
BELL_EVENT = "lesson-waiting"
BELL_REPO = os.environ.get("LESSON_BELL_REPO", "darrellpoe06/Kingdom-PWA-Node")
BELL_SPACING = int(os.environ.get("LESSON_BELL_SPACING_SECONDS", "20"))
BELL_MAX_PER_DAY = int(os.environ.get("LESSON_BELL_MAX_PER_DAY", "60"))
BELL_STAGE_PREFIX = "stage:"
# DR-2341: the redo loop's budget. One job at a time; a job is one branch of up to
# lesson_redo.BATCH lessons, so a day is at most this many small changes.
REDO_SPACING = int(os.environ.get("LESSON_REDO_SPACING_SECONDS", "900"))
PEOPLE_IN_BUILD = os.environ.get("LESSON_PEOPLE_IN_BUILD", "1") != "0"  # else each new lesson is queued for it
REDO_PER_DAY = int(os.environ.get("LESSON_REDO_PER_DAY", "24"))
BELL_KEEP = 2000
_UUID = re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")
_STAGE = re.compile(r"^build:[a-z-]+@")
# THE STALE-ROW ALARM (DR-0771). A lesson row that waits past STALE_FIRST_HOURS
# with nobody told is alarmed by migration 0252's lesson_inbox_stale_sweep():
# the row gains `stale-alarm@<time>` (so its bell milestone becomes
# waiting#s<n> -- new news, the bell rings) and its person gets one push.
# This service is the one caller: on each of its own wakes, no sooner than
# STALE_SWEEP_SECONDS apart. No new timer: the LISTEN loop already wakes at
# least every 300 s.
_STALE = re.compile(r"^stale-alarm@")
STALE_FIRST_HOURS = int(os.environ.get("LESSON_STALE_FIRST_HOURS", "4"))
STALE_REPEAT_HOURS = int(os.environ.get("LESSON_STALE_REPEAT_HOURS", "24"))
STALE_SWEEP_SECONDS = int(os.environ.get("LESSON_STALE_SWEEP_SECONDS", "900"))
# A CLAIM THAT DIED IS RELEASED (DR-1745). 0349's lesson_inbox_release_dead_claims() frees a
# lesson-building claim held past DEAD_CLAIM_MINUTES (twice the build budget, so it can only take
# a claim nobody is holding) and gives a row up, with its reason, after DEAD_CLAIM_MAX releases.
# Asked on the same every-wake path as the alarm above. 0349 landed without this call, so the
# 27-then-32 held rows of 2026-12-01 were never freed (DR-1777's companion).
DEAD_CLAIM_MINUTES = int(os.environ.get("LESSON_DEAD_CLAIM_MINUTES", "90"))
DEAD_CLAIM_MAX = int(os.environ.get("LESSON_DEAD_CLAIM_MAX", "3"))


def bell_waits(tags):
    """The waiting rule of scripts/lesson-inbox-waiting.sql, on one row's tags."""
    tags = tags or []
    return ("lesson" in tags and "lesson-captured" not in tags and "lesson-building" not in tags
            and "awaiting-review" not in tags and "withdrawn" not in tags)


def bell_milestone(tags):
    """Where a lesson row stands, from its tags alone (never its body). The same
    rule as scripts/lesson-inbox-bell.mjs milestone(). None for a non-lesson row."""
    tags = [str(t) for t in (tags or [])]
    if "lesson" not in tags:
        return None
    times = stage_times(tags)
    if "lesson-published" in tags or "published" in times:
        return "shipped"
    if "lesson-captured" in tags:
        return "captured"
    if "awaiting-review" in tags:
        return "awaiting-review"
    if "lesson-building" in tags:
        return "gated" if times.get("gated", "") >= times.get("claimed", "~") else "building"
    n = len([t for t in tags if _STAGE.match(t)])
    alarms = len([t for t in tags if _STALE.match(t)])
    # A handed-back row and an alarmed row are each NEW news for the bell
    # (DR-0725, DR-0771): the milestone carries both counts.
    return "waiting" + ("#b{}".format(n) if n else "") + ("#s{}".format(alarms) if alarms else "")


def bell_key(row_id, tags):
    """The same key scripts/lesson-inbox-bell.mjs rowKey() makes: id|milestone."""
    return "{}|{}".format(row_id, bell_milestone(tags))


def bell_dispatch(ids, token_file=TOKEN_FILE, repo=BELL_REPO, opener=None):
    """POST one repository_dispatch naming the row ids (never a word).
    Returns (ok, http status or reason). Never raises."""
    import urllib.request  # noqa: PLC0415
    ids = [i for i in (ids or []) if isinstance(i, str) and _UUID.match(i)]
    try:
        with open(token_file) as f:
            token = f.read().strip()
    except OSError:
        return False, "no push credential at " + token_file
    body = json.dumps({"event_type": BELL_EVENT,
                       "client_payload": {"source": "nas-lesson-builder", "ids": sorted(ids)}}).encode("utf-8")
    req = urllib.request.Request("https://api.github.com/repos/{}/dispatches".format(repo), data=body, method="POST")
    req.add_header("Authorization", "Bearer " + token)
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("Content-Type", "application/json")
    try:
        with (opener or urllib.request.urlopen)(req, timeout=15) as r:
            code = getattr(r, "status", None) or r.getcode()
            return code == 204, code
    except Exception as e:  # noqa: BLE001
        return False, getattr(e, "code", None) or type(e).__name__


class Bell:
    def __init__(self, post=None, clock=time.time, spacing=BELL_SPACING, max_per_day=BELL_MAX_PER_DAY,
                 enabled=None, state_path=None, log=print):
        self.post = post or bell_dispatch
        self.clock, self.spacing, self.max_per_day = clock, spacing, max_per_day
        self.enabled = (os.environ.get("LESSON_BELL", "on") != "off") if enabled is None else enabled
        self.state_path, self.log = state_path, log
        self.pending = {}      # key -> row id, waiting to be sent
        self.rung = []         # keys already sent (oldest first, bounded)
        self.sent = []         # send times inside the last day
        self.last = {}
        self._load()

    def _load(self):
        if not self.state_path:
            return
        try:
            with open(self.state_path, encoding="utf-8") as f:
                st = json.load(f)
            self.rung = [k for k in st.get("rung", []) if isinstance(k, str)][-BELL_KEEP:]
            self.sent = [t for t in st.get("sent", []) if isinstance(t, (int, float))]
        except (OSError, ValueError, AttributeError):
            pass

    def _save(self):
        if not self.state_path:
            return
        try:
            with open(self.state_path, "w", encoding="utf-8") as f:
                json.dump(dict(self.last, rung=self.rung[-BELL_KEEP:], sent=self.sent), f)
        except OSError:
            pass

    def ring(self, row_id, tags):
        """Offer one row. Rings only for a lesson row whose milestone never rang."""
        if not isinstance(row_id, str) or not _UUID.match(row_id) or bell_milestone(tags) is None:
            return "not a lesson"
        key = bell_key(row_id, tags)
        if key in self.rung or key in self.pending:
            return "seen"
        self.pending[key] = row_id
        return self.flush()

    def wait_seconds(self):
        """How long until a pending ring may go (None when nothing is pending)."""
        if not self.pending or not self.enabled:
            return None
        now = self.clock()
        self.sent = [t for t in self.sent if now - t < 86400]
        waits = [0.0]
        if self.sent:
            waits.append(self.sent[-1] + self.spacing - now)
        if len(self.sent) >= self.max_per_day:
            waits.append(self.sent[0] + 86400 - now)
        return max(waits)

    def flush(self):
        if not self.pending:
            return "idle"
        if not self.enabled:
            self.pending = {}
            return "off"
        wait = self.wait_seconds()
        if wait > 0:
            return "cap" if len(self.sent) >= self.max_per_day else "wait"
        batch = dict(self.pending)
        self.sent.append(self.clock())     # a failed send counts too: it waits the spacing
        ok, code = self.post(sorted(set(batch.values())))
        if ok:
            self.pending = {}
            self.rung.extend(sorted(batch))
            self.rung = self.rung[-BELL_KEEP:]
        self.last = {"at": utc_now(), "ok": ok, "code": code, "rows": len(batch), "rings_today": len(self.sent)}
        self.log("lesson-bell: {} {} row(s) -> {}".format(BELL_EVENT, len(batch), code))
        self._save()
        return "sent" if ok else "failed"


class Service:
    def __init__(self, db, data_dir=DATA, parallel=PARALLEL, spawn=None, ready=readiness, kill=kill_state,
                 now=utc_now, log=print, budget=None, bell=None, clock=time.time,
                 stale_first_hours=STALE_FIRST_HOURS, stale_repeat_hours=STALE_REPEAT_HOURS,
                 stale_sweep_seconds=STALE_SWEEP_SECONDS, dead_claim_minutes=DEAD_CLAIM_MINUTES,
                 dead_claim_max=DEAD_CLAIM_MAX, seat_locked=seat_locked, house_first=None):
        self.db, self.data_dir, self.parallel = db, data_dir, parallel
        self.seat_locked = seat_locked
        self.house_first = HOUSE_FIRST_STANDING if house_first is None else house_first
        self.house_builds = set()   # the first row id of each house-first build in flight
        self.seat_freed = False     # a house build ended: the next look offers its seat
        self.bell = bell
        self.clock = clock
        self.stale_first_hours, self.stale_repeat_hours = stale_first_hours, stale_repeat_hours
        self.stale_sweep_seconds = stale_sweep_seconds
        self.shipped_at = float("-inf")  # when finished lessons were last marked (DR-2343)
        self.stale_at = 0.0       # when the stale sweep last ran (clock seconds)
        self.stale_said = False   # the "no sweep function yet" line is said once
        self.dead_claim_minutes, self.dead_claim_max = dead_claim_minutes, dead_claim_max
        self.dead_said = False    # the "no release function yet" line is said once
        self.spawn = spawn or self._spawn_child
        self.ready, self.kill, self.now, self.log = ready, kill, now, log
        self.budget = budget if budget is not None else BUILD_MAX_SECONDS
        self.sem = threading.Semaphore(parallel)
        self.lock = threading.Lock()
        self.active = set()
        self.status = {}
        self.threads = []
        # DR-1829: the newest WAKE -- a row the machine failed is offered again on
        # the first wake after its failure. Starting (a new code, a restart) is one;
        # the machine's pause ending, or a published lesson clearing it, is another.
        self.woke_at = self.clock()
        self.paused = read_model_pause(data_dir) is not None
        self.redo_starts = []       # when each redo job of the last day began (clock seconds)
        self.redo_said = False      # the "no redo tables yet" line is said once

    def wake_if_the_wait_ended(self):
        """True once when the house's pause has ended (passed, or cleared by a
        publish): the moment every row the machine failed is offered again."""
        p = read_model_pause(self.data_dir)
        active = p is not None and p["until"] > self.clock()
        ended = self.paused and not active
        self.paused = active
        if ended:
            self.woke_at = self.clock()
            self.log("lesson-builder: the machine's wait ended; every row it held is offered again (DR-1829)")
        return ended

    def seconds_to_wake(self):
        p = read_model_pause(self.data_dir)
        return None if p is None else max(1, p["until"] - self.clock())

    def write_status(self, extra):
        self.status.update(extra, at=self.now())
        os.makedirs(self.data_dir, exist_ok=True)
        tmp = os.path.join(self.data_dir, "status.json.tmp")
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(self.status, f, indent=1)
        os.replace(tmp, os.path.join(self.data_dir, "status.json"))
        publish = getattr(self.db, "publish_status", None)
        if publish:
            publish(self.status)

    def _ready_cached(self, ttl=60):
        """Probing a writer runs a command; a burst of notifications shares one
        probe a minute. A NOT-ready answer is re-probed every time, so a writer
        coming back is seen at once."""
        now = time.monotonic()
        c = getattr(self, "_ready_cache", None)
        if c and c[0] and now - c[2] < ttl:
            return c[0], c[1]
        ready, st = self.ready()
        self._ready_cache = (ready, st, now)
        return ready, st

    def house_seats_free(self, st):
        """How many house-first builds may start now: the seats nobody holds,
        less the house builds already started that hold no seat yet."""
        seats = house_seats(st)
        held = [n for n in seats if self.seat_locked(self.data_dir, n)]
        with self.lock:
            unseated = max(0, len(self.house_builds) - len(held))
        return max(0, len(seats) - len(held) - unseated)

    def _start(self, target, *args):
        t = threading.Thread(target=target, args=args, daemon=True)
        t.start()
        self.threads.append(t)

    def consider(self, payload=None):
        """One notification (or a sweep). Returns what was started. Never raises."""
        started = []
        try:
            stopped, why = self.kill()
            if stopped:
                self.write_status({"state": "stopped", "why": why})
                return started
            # The bell (DR-0725): a waiting lesson row rings once, ready writer
            # or not; the sweep re-offers every waiting row (deduped, so free).
            if self.bell is not None and job_of(payload)[0] in ("row", "sweep", "stage"):
                self._ring_bell(job_of(payload))
            ready, st = self._ready_cached()
            self.write_status(st)
            kind, ident = job_of(payload)
            if kind == "redo" and self.redo(asked=True):
                started.append("redo")
            if kind in ("sweep", "decision") and os.path.isfile(TOKEN_FILE):
                ids = [ident] if kind == "decision" else list(getattr(self.db, "pending_decisions", lambda: [])())
                for did in ids:
                    key = "decision-" + did
                    with self.lock:
                        if key in self.active or not acquire_row_lock(self.data_dir, key):
                            continue
                        self.active.add(key)
                    self._start(self._run_job, [key], {"mode": "decide", "decision_id": did})
                    started.append(key)
            if kind in ("sweep", "backfill") and ready:
                st2 = getattr(self.db, "settings", lambda: None)() or {}
                req, done = st2.get("backfill_requested_at"), st2.get("backfill_done_at")
                if req and (not done or done < req) and "backfill" not in self.active:
                    with self.lock:
                        self.active.add("backfill")
                    self._start(self._run_backfill, st2)
                    started.append("backfill")
            if kind == "sweep":
                self.release_stale(self.db.pending())
                started.extend(self._start_repairs(self.db.pending()))
            if kind not in ("sweep", "row") or not ready:
                return started
            self.wake_if_the_wait_ended()
            pause = read_model_pause(self.data_dir)
            house_through_pause = False
            if pause and pause["until"] > self.clock():
                until = datetime.datetime.fromtimestamp(pause["until"], datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
                # The pause is the VENDOR's limit. A house writer that answers
                # (a tower, the NAS's own model) is not under it, so the road
                # stays open and the house writes first (DR-1795's ladder). On
                # 2026-12-15 the vendor's limit paused every build for a day
                # while tower-left answered and was never asked.
                house_through_pause = house_writer_answers(st)
                if self.status.get("model_limited_until") != until:
                    self.log("lesson-builder: the model's limit holds until {}; {} (DR-1829)".format(
                        until, "the house's own writer answers, so it writes" if house_through_pause else "no build starts"))
                    # '' and not a new word: the census and the receipt take only '', 'hold', 'probe'.
                    self.write_status({"model_limited_until": until,
                                       "vendor_limit": "" if house_through_pause else "hold"})
                if not house_through_pause:
                    return started
            elif self.status.get("model_limited_until"):
                self.write_status({"model_limited_until": None})
            # A seat is a trigger, not a counter (DR-1829): it opens when the tower is free.
            seated = bool(house_seats(st))
            house_first = house_through_pause or (self.house_first and seated)
            seats = self.house_seats_free(st) if seated else 0
            pending = self.db.pending()
            cap, word = vendor_limit_hold(pending, st, self.clock(), self.woke_at)
            if not house_first:
                with self.lock:
                    in_flight = len([k for k in self.active if not str(k).startswith("decision-") and k != "backfill"])
                cap = vendor_start_cap(pending, st, self.clock(), in_flight, cap)
            self.write_status({"vendor_limit": word})
            seeds = [r for r in pending if (ident is None or r["id"] == ident)]
            builds = 0
            for seed in seeds:
                if cap is not None and builds >= cap:
                    break
                if house_first and seated and builds >= seats:
                    break  # no seat: the row is not started and not marked; the next look takes it
                if not eligibility(seed, woke_at=self.woke_at)[0]:
                    continue
                with self.lock:
                    if seed["id"] in self.active:
                        continue
                    group = [r for r in group_teaching(seed, pending, woke_at=self.woke_at) if r["id"] not in self.active]
                    held = [r for r in group if acquire_row_lock(self.data_dir, r["id"])]
                    ts = self.now()
                    claimed = [r for r in held if self.db.claim(r["id"], ts)]
                    for r in held:
                        if r not in claimed:
                            release_row_lock(self.data_dir, r["id"])
                    if not claimed or seed not in claimed:
                        for r in claimed:
                            self.db.remove_tags(r["id"], ["lesson-building"])
                            release_row_lock(self.data_dir, r["id"])
                        continue
                    for r in claimed:
                        self.active.add(r["id"])
                for r in claimed:  # the "building" milestone (DR-0725)
                    self._ring_bell(("stage", r["id"]))
                spec = {"mode": "build", "group": claimed}
                if house_first:
                    spec["writer_mode"] = writer.HOUSE_FIRST  # the house writes first; the others only mend
                    with self.lock:
                        self.house_builds.add(claimed[0]["id"])
                self._start(self._run_job, [r["id"] for r in claimed], spec)
                started.append([r["id"] for r in claimed])
                builds += 1
        except Exception as e:  # noqa: BLE001
            self.log("lesson-builder: consider failed: {}".format(e))
        return started

    def redo(self, asked=False):
        """Lessons redone from one word (DR-2341): one job at a time, spaced and
        capped a day. Asked on every wake; a word just said does not wait for the
        spacing. Never raises."""
        now = self.clock()
        self.redo_starts = [t for t in self.redo_starts if now - t < 86400]
        if REDO_PER_DAY <= 0 or len(self.redo_starts) >= REDO_PER_DAY or not os.path.isfile(TOKEN_FILE):
            return False
        if self.redo_starts and not asked and now - self.redo_starts[-1] < REDO_SPACING:
            return False
        try:
            if self.kill()[0]:
                return False
            with self.lock:
                if "redo" in self.active or not acquire_row_lock(self.data_dir, "redo"):
                    return False
                self.active.add("redo")
        except Exception as e:  # noqa: BLE001
            self.log("lesson-redo: not started: {}".format(e))
            return False
        self.redo_starts.append(now)
        self._start(self._run_redo)
        return True

    def _run_redo(self, git=None, db=None):
        started = False
        try:
            own = None
            if db is None:
                # A connection of its own: the listener's is busy listening.
                own = db = Db(resolve_db_params()[1])
            git = git or Git(self.data_dir)
            git.fetch()
            redo.settle(db, git)
            for order in db.redo_new():
                redo.open_order(db, git, order, log=self.log)
            redo.catch_up(db, git, log=self.log)
            redo.look_again(db, git, self.now()[:10], log=self.log)
            ready, _ = self._ready_cached()
            order, items = db.redo_take(redo.BATCH) if ready else (None, [])
            if own is not None:
                own.con.close()
            if items:
                started = True
                self._run_job(["redo"], {"mode": "redo", "order": order, "items": items})
        except Exception as e:  # noqa: BLE001
            if not (self.redo_said and "lesson_redo" in str(e)):
                self.log("lesson-redo: {}".format(str(e)[:300]))
            self.redo_said = True
        finally:
            if not started:
                release_row_lock(self.data_dir, "redo")
                with self.lock:
                    self.active.discard("redo")

    def _start_repairs(self, pending, per_sweep=None):
        """THE REPAIR PASS (DR-1824): up to REPAIR_PER_SWEEP rows a sweep, each
        once per builder code, with no writer and no attempt spent. Needs no
        writer to be ready -- only the push credential a passing lesson ships with."""
        started = []
        cap = REPAIR_PER_SWEEP if per_sweep is None else per_sweep
        if cap <= 0 or not repair_on() or not os.path.isfile(TOKEN_FILE):
            return started
        sha = code_sha()
        for seed in pending:
            if len(started) >= cap:
                break
            if not repair_candidate(seed, sha):
                continue
            with self.lock:
                if seed["id"] in self.active or not acquire_row_lock(self.data_dir, seed["id"]):
                    continue
                if not self.db.claim(seed["id"], self.now()):
                    release_row_lock(self.data_dir, seed["id"])
                    continue
                self.active.add(seed["id"])
            self._start(self._run_job, [seed["id"]], {"mode": "repair", "group": [seed]})
            started.append([seed["id"]])
        return started

    def mark_shipped(self, git=None, force=False):
        """A LESSON ALREADY BUILT LEAVES THE LINE (DR-2343). Sessions write lessons too, and
        none of them marked the note: on 2026-12-24, 92 of 115 waiting notes were lessons on
        main, and the tower was writing them again. Asked on every wake, spaced like the
        alarm. Returns the notes marked. Never raises."""
        now = self.clock()
        if not force and now - self.shipped_at < self.stale_sweep_seconds:
            return []
        self.shipped_at = now
        mark = getattr(self.db, "lesson_is_built", None)
        if mark is None:
            return []
        try:
            git = git or Git(self.data_dir)
            git.fetch()
            found = git.shipped_rows([r["id"] for r in self.db.pending()])
            done = [rid for rid, (lesson, day) in sorted(found.items()) if mark(rid, lesson, day)]
        except Exception as e:  # noqa: BLE001
            self.log("lesson-builder: finished lessons could not be marked: {}".format(str(e)[:200]))
            return []
        if done:
            self.log("lesson-builder: {} note(s) were already lessons and left the line (DR-2343)".format(len(done)))
            self.quiet_old(done, found)
        return done

    def quiet_old(self, done, found, days=QUIET_AFTER_DAYS):
        """NEWS RINGS, A BACKLOG DOES NOT (DR-2343, DR-2579). A lesson that joined main
        within `days` days is news: its 'Your lesson is published' message goes out.
        One that has been live longer is marked without a message, as 0390 marked
        the 92, so a fix that clears a backlog never rings the phone twenty times."""
        quiet = getattr(self.db, "quiet_published", None)
        if quiet is None:
            return []
        today = datetime.datetime.fromtimestamp(self.clock(), tz=datetime.timezone.utc).date()
        cutoff = (today - datetime.timedelta(days=days)).isoformat()
        old = [rid for rid in done if found.get(rid, ("", "9999-12-31"))[1] < cutoff]
        for rid in old:
            try:
                quiet(rid)
            except Exception as e:  # noqa: BLE001 -- a message that still goes out is not a failure
                self.log(f"lesson-builder: the message for {rid} could not be held: {str(e)[:120]}")
        if old:
            self.log(f"lesson-builder: {len(old)} of them had been live over {days} days; no message for those")
        return old

    def sweep_stale(self, force=False):
        """The stale-row alarm (DR-0771): ask 0252's sweep to alarm every root lesson
        row waiting past the first window, then ring the bell for each alarmed row
        (the tag change also rings through 0243; the bell dedupes). Returns the rows
        alarmed. Never raises; a database without the function says so once."""
        now = self.clock()
        if not force and now - self.stale_at < self.stale_sweep_seconds:
            return []
        self.stale_at = now
        self.release_dead()  # DR-1745: on the same spaced every-wake path, a dead claim is freed first
        sweep = getattr(self.db, "stale_sweep", None)
        if sweep is None:
            return []
        try:
            alarmed = sweep(self.stale_first_hours, self.stale_repeat_hours) or []
        except Exception as e:  # noqa: BLE001 -- the alarm never stops a build
            if not self.stale_said:
                self.stale_said = True
                self.log("lesson-stale: sweep not available ({}); waiting rows are not alarmed until 0252 is applied".format(type(e).__name__))
            return []
        for a in alarmed:
            self.log("lesson-stale: alarm #{} for {} (waited {} h)".format(a.get("alarm_no"), a.get("id"), a.get("waited_hours")))
            self._ring_bell(("row", a.get("id")))
        return alarmed

    def release_dead(self):
        """DR-1745: ask 0349 to release every claim that died (held past dead_claim_minutes,
        nobody finishing it), then ring the bell for each row it touched. Rides the alarm's
        every-wake spacing (sweep_stale), so it never runs more often than the alarm. Never
        raises; a database without the function says so once."""
        release = getattr(self.db, "release_dead_claims", None)
        if release is None:
            return []
        try:
            freed = release(self.dead_claim_minutes, self.dead_claim_max) or []
        except Exception as e:  # noqa: BLE001 -- the release never stops a build
            if not self.dead_said:
                self.dead_said = True
                self.log(f"lesson-release: not available ({type(e).__name__}); dead claims are not released until 0349 is applied")
            return []
        for d in freed:
            self.log(f"lesson-release: {d.get('id')} after {d.get('held_minutes')} min held "
                     f"(release #{d.get('release_no')}, {d.get('outcome')})")
            self._ring_bell(("row", d.get("id")))
        return freed

    def _ring_bell(self, job):
        kind, ident = job
        if self.bell is None:
            return
        try:
            if kind in ("row", "stage"):
                tags = getattr(self.db, "row_tags", lambda _i: None)(ident)
                if tags is not None:
                    self.bell.ring(ident, tags)
            else:
                for r in getattr(self.db, "waiting_tags", lambda: [])():
                    self.bell.ring(r["id"], r["tags"])
        except Exception as e:  # noqa: BLE001 -- the bell never stops a build
            self.log("lesson-bell: could not read the row: {}".format(type(e).__name__))

    def release_stale(self, pending):
        """A claim whose build is gone (the service restarted mid-build and
        systemd ended its process group) is released on the sweep, so the
        teaching is built again instead of looking busy for ever. A claim this
        process is running is never touched."""
        released = []
        for r in pending:
            if "lesson-building" not in (r.get("tags") or []) or r["id"] in self.active:
                continue
            if not acquire_row_lock(self.data_dir, r["id"]):
                continue  # a live build holds it
            try:
                self.db.add_tags(r["id"], [stage_tag("released", self.now()),
                                           reason_tag("the build that held it was gone; released for a new build")])
                self.db.remove_tags(r["id"], ["lesson-building"])
                released.append(r["id"])
            finally:
                release_row_lock(self.data_dir, r["id"])
        return released

    def _run_job(self, keys, spec):
        """Every job runs in its own process under the wall-clock budget."""
        with self.sem:
            try:
                res = self.spawn(spec)
                failed_why = ""
                if res.get("timed_out"):
                    failed_why = "budget: the build passed its wall-clock budget of {} s and was ended".format(self.budget)
                elif res.get("code") not in (0, 1):
                    failed_why = "the build process crashed (exit {}): {}".format(res.get("code"), (res.get("stderr") or "")[-160:])
                if failed_why and spec.get("mode") == "build":
                    ts = self.now()
                    # The code that failed it, exactly as fail() stamps it: a
                    # budget kill or a crash is still this code failing the row,
                    # and a row stamped on one path and not the other would read
                    # as "never failed under any code I can name".
                    stamped = [stage_tag("failed", ts), "build-failed", reason_tag(failed_why)]
                    ct = code_tag()
                    if ct:
                        stamped.append(ct)
                    for rid in keys:
                        self.db.add_tags(rid, stamped)
                        self.db.remove_tags(rid, ["lesson-building"])
                        self._ring_bell(("stage", rid))
                elif failed_why and spec.get("mode") == "repair":
                    # DR-1824: a repair spends no attempt, even when it dies.
                    # Stamped so this code does not read the same row again.
                    sha = code_sha()
                    for rid in keys:
                        self.db.add_tags(rid, [_REPAIR_LEFT + "crashed"] + ([_REPAIR_CODE + sha] if sha else []))
                        self.db.remove_tags(rid, ["lesson-building"])
                elif failed_why and spec.get("mode") == "decide":
                    self.db.update_decision(spec["decision_id"], status="failed", gate_result={"passed": False, "why": failed_why})
                self.log("lesson-builder: {} -> {}".format(keys, failed_why or (res.get("stdout") or "")[-300:]))
                return res
            finally:
                for k in keys:
                    release_row_lock(self.data_dir, k)
                with self.lock:
                    for k in keys:
                        self.active.discard(k)
                        if k in self.house_builds:
                            self.house_builds.discard(k)
                            self.seat_freed = True

    def backfill_plan(self, living_src, dr_texts, scope="all"):
        """[(lesson_id, title, source, source_ref)], [skipped {lesson_id, why}]."""
        wanted = None if scope in (None, "", "all") else set(x.strip() for x in scope.split(",") if x.strip())
        todo, skipped = [], []
        for lid, title in published_lessons(living_src):
            if wanted is not None and lid not in wanted:
                continue
            src, ref = recorded_source(lid, dr_texts)
            if src is None:
                skipped.append({"lesson_id": lid, "why": ref})
            else:
                todo.append((lid, title, src, ref))
        return todo, skipped

    def _run_backfill(self, settings, git=None):
        try:
            git = git or Git(self.data_dir)
            git.fetch()
            living = git.show("refs/remotes/origin/main", LIVING)
            names = git.g("ls-tree", "--name-only", "refs/remotes/origin/main", "docs/decisions/").splitlines()
            dr_texts = {os.path.basename(n): git.show("refs/remotes/origin/main", n) for n in names if n.endswith(".md")}
            todo, skipped = self.backfill_plan(living, dr_texts, settings.get("backfill_scope"))
            results = []

            def one(item):
                lid, title, src, ref = item
                key = "backfill-" + lid
                if not acquire_row_lock(self.data_dir, key):
                    results.append({"lesson_id": lid, "outcome": "locked"})
                    return
                res = self._run_job([key], {"mode": "backfill", "lesson_id": lid, "title": title, "source": src,
                                            "source_ref": ref, "writer_mode": settings.get("mode"),
                                            "selected": settings.get("selected") or []})
                results.append({"lesson_id": lid, "timed_out": res.get("timed_out"), "code": res.get("code")})
            threads = [threading.Thread(target=one, args=(it,), daemon=True) for it in todo]
            for t in threads:
                t.start()
            for t in threads:
                t.join()
            summary = {"at": self.now(), "planned": len(todo), "skipped": skipped, "results": results}
            with open(os.path.join(self.data_dir, "backfill-last.json"), "w", encoding="utf-8") as f:
                json.dump(summary, f, indent=1)
            done = getattr(self.db, "backfill_done", None)
            if done:
                done(summary)
        except Exception as e:  # noqa: BLE001
            self.log("lesson-builder: backfill failed: {}".format(e))
        finally:
            with self.lock:
                self.active.discard("backfill")

    def _spawn_child(self, spec):
        source, params = resolve_db_params()
        spec = dict(spec, db=params, hosted=resolve_hosted(), build_id=spec.get("build_id") or str(uuid.uuid4()))
        argv = [sys.executable, os.path.abspath(__file__), "--child"]
        if hasattr(os, "geteuid") and os.geteuid() == 0 and RUN_AS:
            # sudo resets the environment: carry the NAS config (LESSON_*) across.
            carry = ["{}={}".format(k, v) for k, v in os.environ.items() if k.startswith("LESSON_")]
            argv = ["sudo", "-n", "-u", RUN_AS, "-H", "--", "/usr/bin/env",
                    "LESSON_BUILDER_DATA=" + self.data_dir, "POETECH_REPO=" + MIRROR] + carry + argv
        return run_with_budget(argv, self.budget, json.dumps(spec).encode("utf-8"))

    def listen_forever(self, connect):
        sweep = {"now": True}
        signal.signal(signal.SIGHUP, lambda *_: sweep.update(now=True))
        backoff = 5
        while True:
            try:
                db = connect()
                self.db = db
                db.listen()
                self.log("lesson-builder: listening on {}".format(CHANNEL))
                backoff = 5
                sweep["now"] = True
                self.mark_shipped()
                sock = db.socket()
                while True:
                    if sweep["now"] or self.seat_freed:
                        sweep["now"], self.seat_freed = False, False
                        self.consider(None)
                    wait = self.bell.wait_seconds() if self.bell is not None else None
                    timeout = 300 if wait is None else min(300, max(1, wait))
                    to_wake = self.seconds_to_wake()  # DR-1829: wake AT the pause's end, not after
                    if to_wake is not None:
                        timeout = min(timeout, to_wake)
                    if self.house_builds:
                        timeout = min(timeout, SEAT_LOOK_SECONDS)  # a seat that frees is offered within seconds
                    if sock is not None:
                        select.select([sock], [], [], timeout)
                    else:
                        time.sleep(1)
                    for payload in db.drain():
                        self.consider(payload)
                    if self.wake_if_the_wait_ended():
                        sweep["now"] = True  # DR-1829: the wait ended, so the road clears now
                    self.mark_shipped()  # DR-2343: before the next look, so nothing finished is written again
                    self.redo()  # DR-2341: the lessons he asked to have redone, one job at a time
                    self.sweep_stale()  # DR-0771: a row waiting too long is alarmed, on this wake
                    if self.bell is not None:
                        self.bell.flush()  # the trailing ring of a burst
            except Exception as e:  # noqa: BLE001 -- reconnect, then sweep what was missed
                self.log("lesson-builder: connection lost ({}); reconnecting in {} s".format(e, backoff))
                time.sleep(backoff)
                backoff = min(backoff * 2, 60)


# =============================================================================
# entry points
# =============================================================================

def child(spec, env=None):
    """--child: one job, as the signed-in user, inside the budget."""
    # A hang-up is the listener's cue to sweep, never a build's to die (DR-1901).
    try:
        signal.signal(signal.SIGHUP, signal.SIG_IGN)
    except (AttributeError, ValueError, OSError):
        pass
    env = env if env is not None else os.environ
    data = env.get("LESSON_BUILDER_DATA", DATA)
    db = Db(spec["db"])
    hosted = Hosted(spec["hosted"]["url"], spec["hosted"]["key"]) if spec.get("hosted") else None
    git = Git(data)
    with clone_lock(data):  # its config writes too (DR-1710)
        git.ensure()
    corpus = gates.Corpus(git.clone)
    band = lambda m: gates.node_band_gates(m, repo=git.clone)  # noqa: E731
    if spec["mode"] == "decide":
        return Decide(spec["decision_id"], db, git, corpus, data_dir=data, hosted=hosted, band_gates=band,
                      local_tests=local_tests, previewer=node_preview).run()
    ws, _ = writer.writers_from_configs(writer.load_writer_configs(env), env=env, extra_paths=writer_paths(env))
    primary_note = writer.promoted_primary(ws, db.promotions() if hasattr(db, "promotions") else None)
    fixes = writer.load_parity_fixes()
    st = db.settings() or {}
    cfg_mode, cfg_sel = writer.config_mode(env)
    mode = spec.get("writer_mode") or st.get("mode") or cfg_mode
    selected = spec.get("selected") or st.get("selected") or cfg_sel
    if spec["mode"] == "backfill":
        return Backfill(spec["lesson_id"], spec["title"], spec["source"], spec["source_ref"], db, ws, corpus,
                        mode=mode, selected=selected, band_gates=band, build_id=spec.get("build_id"), fixes=fixes).run()
    if spec["mode"] == "redo":
        def rewrite(item, rows):
            return Rewrite(item, spec["order"]["asked"], rows, db, git, ws, corpus, data_dir=data, band_gates=band, local_tests=local_tests,
                           build_id=spec.get("build_id"), mode=mode, selected=selected, fixes=fixes).run()
        return redo.Redo(spec["order"], spec["items"], db, git, ws, corpus, spec["build_id"], datetime.date.today().isoformat(),
                         rewrite=rewrite).run()
    b = Build(spec["group"], db, git, ws, corpus, data_dir=data, hosted=hosted, band_gates=band,
              local_tests=local_tests, build_id=spec.get("build_id"), mode=mode, selected=selected, fixes=fixes,
              previewer=node_preview, repair_only=spec["mode"] == "repair")
    b.report["primary"] = primary_note
    b.report["parity_fixes"] = "installed" if fixes is not None else "not installed"
    return b.run()


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--listen", action="store_true")
    ap.add_argument("--child", action="store_true")
    ap.add_argument("--status", action="store_true")
    a = ap.parse_args(argv)
    if a.child:
        report = child(json.loads(sys.stdin.read()))
        print(json.dumps(report))
        return 0 if report.get("outcome") in ("published", "duplicate", "skipped-test", "deferred", "awaiting-review",
                                              "shipped", "gate-failed", "redo", None) else 1
    if a.status:
        stopped, why = kill_state()
        ready, st = readiness()
        st["kill"] = {"stopped": stopped, "why": why}
        print(json.dumps(st, indent=1))
        return 0
    if a.listen:
        # Every line the listener prints reaches the journal as it is printed (DR-2579):
        # under systemd stdout is block-buffered, and on 2026-12-31 the journal held not one
        # builder line, so a week of "could not be marked" was never seen.
        try:
            sys.stdout.reconfigure(line_buffering=True)
        except (AttributeError, ValueError):
            pass
        source, params = resolve_db_params()
        if not source:
            print("lesson-builder: no database door (REPOINT-ARMED + the sovereign .env) -- nothing to listen on")
            return 0
        bell = Bell(state_path=os.path.join(DATA, "bell.json"))
        Service(None, bell=bell).listen_forever(lambda: Db(params))
    ap.print_help()
    return 2


if __name__ == "__main__":
    sys.exit(main())
