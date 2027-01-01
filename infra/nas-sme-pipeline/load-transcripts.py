#!/usr/bin/env python3
# =============================================================================
# load-transcripts.py -- climb the Harvest % past 22%, deterministically.
# =============================================================================
# SOURCE-ADAPTER DECLARATION (scripts/source-adapter-guard.mjs checks this):
PLATFORM = "youtube"

# Darrell 2026-06-30: the Harvest % was stuck at 22% because the transcript-gated
# harvests (lessons / discernment / testimony / trivia / full Scripture sweep)
# had no transcript to derive from. The prior "fix" (#399) shipped the extractors
# but left the transcript source as a 3-step MANUAL dance nobody ran (captions ->
# a Node SQL generator -> hand-applied SQL). This script IS the source, made a
# single deterministic step: fetch YouTube's OWN auto-captions and write them
# STRAIGHT into the cloud `video_transcripts` table (migration 0058). The served
# app (harvest-ledger.js) then derives the transcript harvests LIVE off that row,
# and the % climbs. No GPU, no Whisper, no n8n, no login, no browser.
#
# THE DIRECTION (DR-0083, "n8n -> plain Python on the NAS"): this mirrors
# infra/nas-finance-ingest/imported_snapshot.py -- stdlib + one pip dep, reads a
# service-role key from a NAS secrets file, writes over the Supabase REST API.
#
# CONSISTENCY / NEVER-SILENTLY-STALLS (the other half of the complaint):
#   * INCREMENTAL  -- a video already carrying text (or a recorded no-caption
#                     verdict) is skipped, so every run ADVANCES.
#   * RESUMABLE    -- each video is upserted immediately; a crash keeps all prior
#                     work; re-running picks up where it left off.
#   * IDEMPOTENT   -- upsert on (instance_id, video_id); re-running is a no-op.
#   * BOUNDED      -- --max caps videos per run (the budget brake).
#   * STALL-GUARD  -- prints the stage per video and a final coverage line
#                     (transcribed / total); exits non-zero if a run advanced 0
#                     videos while gaps remain, so a scheduler surfaces the stall
#                     instead of it hanging silently.
#
# BRAKES (CLAUDE.md autonomous-automation rule, as amended by DR-0248 for the
# deterministic class): (1) --max budget; (2) a single-instance lock file (a
# second run SKIPS); plus (3) a TIME-DECAYED BACKOFF -- after 3 consecutive
# all-blocked runs the loader pauses, then resumes ITSELF after
# PAUSE_DECAY_SECONDS, so a scheduled task never grinds against a blocked IP AND
# never stops forever waiting on a hand. This is deliberately not a kill-switch:
# DR-0248 removed the manual override from this class, and the 2026-08-05 ways
# review proved the old human-cleared pause had no reachable clear path at all.
# ARMED BY RECORD (DR-0247): the trickle rides the services-sync clock via
# transcript_trickle_install.sh; merging its manifest entry IS its start.
#
# TRICKLE MODE (Darrell 2026-07-03, after YouTube IP-blocked the NAS at ~50
# fetches in one burst): a small daily budget at randomized times, sized to
# finish the backfill in days-to-weeks and then keep pace with the channel's
# ~2-3 uploads/week forever. Recommended DSM Task Scheduler daily command:
#   python3 /volume1/PoeTech/load-transcripts-fixed.py --slug colg \
#     --max 10 --sleep-min 20 --sleep-max 60 --start-jitter 900
# --max is the pace knob: 10/day clears 89 gaps in ~9 days; 3/day in ~a month.
#
# Requires: pip install youtube-transcript-api   (stdlib for everything else)
#
# Secrets (first found wins): env SUPABASE_URL + SUPABASE_SERVICE_KEY, else a JSON
# file at --secrets (default /volume1/PoeTech/secrets/supabase.json) shaped:
#     { "url": "https://xxxx.supabase.co", "service_key": "eyJ..." }
#
# Usage (from anywhere):
#   python load-transcripts.py --slug colg --max 25          # pull ids from cloud choir_sermons
#   python load-transcripts.py --slug colg --ids BQC4nYa33vo,xsjO93qBw5I
#   python load-transcripts.py --slug colg --channel UC821pJh7YR5llBNnWUJj-ZA --max 25
#   python load-transcripts.py --slug colg --dry-run         # fetch, print coverage, write nothing
# =============================================================================
import argparse
import calendar
import json
import os
import random
import re
import sys
import time
import urllib.error
import urllib.request
import urllib.parse

CHANNEL_RSS = "https://www.youtube.com/feeds/videos.xml?channel_id={}"
_OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
LOCK_PATH = os.path.join(_OUT_DIR, ".load-transcripts.lock")
PAUSE_FLAG = os.path.join(_OUT_DIR, ".transcripts-paused")
BLOCKED_RUNS = os.path.join(_OUT_DIR, ".transcripts-blocked-runs")
DEFAULT_SECRETS = "/volume1/PoeTech/secrets/supabase.json"

# YouTube can take a couple of days (longer for long services) to finish
# generating a video's auto-captions. A "no captions" result on a video newer
# than this window is TRANSIENT -- the track is still processing -- so we retry it
# later instead of burning a durable no-caption verdict on a fresh upload
# (Darrell 2026-07-06: "there's not closed captions for that video yet... takes a
# couple days for YouTube to process them"). Older than this, a no-caption result
# is a real verdict about the video -> Whisper-on-NAS fallback.
CAPTION_GRACE_DAYS = 4

# A NO-CAPTION VERDICT IS RE-ASKED, NEVER FINAL, FOR A MONTH (DR-1045). Darrell
# 2026-10-15: "YouTube doesn't caption until a day or few later and then there
# is always captions." Measured the same morning: the 10-11-2026 Sunday
# (skY8rJWxoZ4) was asked at 2026-10-15 01:45 UTC -- 1.7 hours past the 4-day
# grace -- answered TranscriptsDisabled, and the verdict was then permanent: it
# was never asked again, so the service had no words and no timings. Now a
# verdict on a video up to RECHECK_DAYS old is asked again once its last ask is
# RECHECK_HOURS old, so a late caption track is picked up the day it lands.
RECHECK_DAYS = 30
RECHECK_HOURS = 20
# AND AFTER THAT MONTH, ONCE A MONTH FOR GOOD (DR-2650). 122 services still had no
# words on 2027-01-01, most last asked weeks before. One ask a month costs four
# requests a day, and a track YouTube adds later is never missed.
LATE_RECHECK_HOURS = 30 * 24

# Exception class names that are durable verdicts about the video itself
# (mirrors transcript-backfill-ci.py; verified against youtube-transcript-api's
# _errors module). Everything else -- RequestBlocked, IpBlocked, network
# failures -- is environmental: write NOTHING, retry next run (DR-0076: a
# blocked request is a fact about the runner, not the video).
VERDICT_ERRORS = (
    "TranscriptsDisabled", "NoTranscriptFound", "VideoUnavailable",
    "InvalidVideoId", "AgeRestricted", "VideoUnplayable",
    "NotTranslatable", "TranslationLanguageNotAvailable",
)


def is_verdict(err):
    """True when a stored/new error string is a durable no-caption verdict."""
    return bool(err) and err.split(":", 1)[0].strip() in VERDICT_ERRORS


def coverage(state, worklist):
    """(with_text, verdicts, owed) over the worklist, from an existing_state map.

    OWED means no text AND no durable no-caption verdict: the only videos a
    caption fetch can still advance. A verdict is ANSWERED (the video has no
    captions; it is Whisper's queue, not the trickle's), so it is never owed.
    Counting verdicts as owed is the 2026-10-01 defect (DR-0723): 756/876 with
    all 120 remaining being verdicts read as "120 still owe a transcript" and
    "STALL: 0 videos advanced", every fire, while the drain was finished. It
    matches harvest-health.yml's own owed = total - transcribed - verdicts.
    """
    with_text = verdicts = owed = 0
    for vid in worklist:
        st = state.get(vid) or {}
        if st.get("has_text"):
            with_text += 1
        elif st.get("has_verdict"):
            verdicts += 1
        else:
            owed += 1
    return with_text, verdicts, owed


def run_outcome(fetched, no_caption, blocked, pending, owed, refetch=False):
    """What a finished run means, as one word the exit code follows.

    'blocked' -- every attempt was refused (an IP block): exit 3, backoff.
    'stall'   -- nothing attempted while videos are still OWED: exit 3. This is
                 a real fault (the worklist and the state disagree).
    'drained' -- nothing attempted and nothing owed: the caption drain is done;
                 the rest are answered verdicts. Healthy, exit 0.
    'ok'      -- the run did work. Exit 0.
    """
    attempted = fetched + no_caption + blocked + pending
    if blocked > 0 and (fetched + no_caption + pending) == 0:
        return "blocked"
    if attempted == 0:
        if owed > 0 and not refetch:
            return "stall"
        return "drained"
    return "ok"


def within_caption_grace(service_date, now_ms=None, grace_days=CAPTION_GRACE_DAYS):
    """True when a video is new enough that a missing caption track most likely
    just means YouTube has not finished processing it yet (retry later) rather
    than a durable no-caption verdict. `service_date` is 'YYYY-MM-DD' (from
    choir_sermons) or None. An unknown/unparseable date returns False -- treat it
    as old, i.e. let the verdict stand -- the conservative default that never
    leaves a genuinely caption-less old video looping forever. `now_ms` is epoch
    SECONDS (injected in tests; defaults to time.time())."""
    if not service_date:
        return False
    try:
        vid_epoch = calendar.timegm(time.strptime(str(service_date)[:10], "%Y-%m-%d"))
    except (ValueError, TypeError):
        return False
    now = now_ms if now_ms is not None else time.time()
    return (now - vid_epoch) < grace_days * 86400


def recheck_due(service_date, fetched_at, now_s=None, days=RECHECK_DAYS, hours=RECHECK_HOURS):
    """True when a recorded no-caption verdict should be asked again: the video
    is at most `days` old and the last ask is at least `hours` old, or it is
    older and was last asked a month ago (an unknown
    last ask counts as old). An unknown or unparseable service date is False --
    an undated video never loops. `now_s` is epoch seconds (tests inject it)."""
    if not service_date:
        return False
    try:
        vid_epoch = calendar.timegm(time.strptime(str(service_date)[:10], "%Y-%m-%d"))
    except (ValueError, TypeError):
        return False
    now = now_s if now_s is not None else time.time()
    if now - vid_epoch > days * 86400:
        hours = max(hours, LATE_RECHECK_HOURS)
    if not fetched_at:
        return True
    try:
        last = calendar.timegm(time.strptime(str(fetched_at)[:19].replace(" ", "T"), "%Y-%m-%dT%H:%M:%S"))
    except (ValueError, TypeError):
        return True
    return now - last >= hours * 3600


def caption_segments(segs):
    """The caption track with its timings -> [[start_seconds, text], ...] in
    order, empty lines dropped, the second rounded to a tenth (DR-1045)."""
    out = []
    for s in segs or []:
        text = (getattr(s, "text", "") or "").replace("\n", " ").strip()
        start = getattr(s, "start", None)
        if not text or start is None:
            continue
        try:
            out.append([round(float(start), 1), text])
        except (TypeError, ValueError):
            continue
    return out


def build_api(YouTubeTranscriptApi):
    """YouTubeTranscriptApi, routed through a residential proxy when configured.

    2026-07-03 reality check: YouTube IP-blocked the NAS's own residential IP
    after ~180 requests in a day (IpBlocked on every fetch), so even the NAS
    route needs either patience (rate-limit cool-off + small --max) or a proxy.
    Set WEBSHARE_PROXY_USERNAME + WEBSHARE_PROXY_PASSWORD (rotating residential)
    or YT_PROXY_URL (any http(s) proxy URL) in the environment.
    """
    ws_user = (os.environ.get("WEBSHARE_PROXY_USERNAME") or "").strip()
    ws_pass = (os.environ.get("WEBSHARE_PROXY_PASSWORD") or "").strip()
    proxy_url = (os.environ.get("YT_PROXY_URL") or "").strip()
    if ws_user and ws_pass:
        from youtube_transcript_api.proxies import WebshareProxyConfig
        log("Proxy: Webshare rotating residential")
        return YouTubeTranscriptApi(proxy_config=WebshareProxyConfig(
            proxy_username=ws_user, proxy_password=ws_pass))
    if proxy_url:
        from youtube_transcript_api.proxies import GenericProxyConfig
        log("Proxy: generic (YT_PROXY_URL)")
        return YouTubeTranscriptApi(proxy_config=GenericProxyConfig(
            http_url=proxy_url, https_url=proxy_url))
    return YouTubeTranscriptApi()


def log(msg):
    print(msg, file=sys.stderr, flush=True)


# --- secrets ----------------------------------------------------------------

def load_secrets(path):
    # DR-0442: the writers follow the repoint record. The shared resolver picks
    # env -> the sovereign door (REPOINT-ARMED + this box's own supabase .env)
    # -> the secrets file, and says which one to stderr. Same (url, key) shape.
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "nas-supabase"))
    from sovereign_target import load_target
    return load_target(path)


# --- REST helpers (service role, RLS-exempt) --------------------------------

def rest(url, key, method, path, body=None, extra_headers=None):
    headers = {
        "apikey": key,
        "Authorization": "Bearer " + key,
        "Content-Type": "application/json",
    }
    if extra_headers:
        headers.update(extra_headers)
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(url + "/rest/v1/" + path, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=45) as resp:
        raw = resp.read().decode("utf-8", "ignore")
    return json.loads(raw) if raw.strip() else None


# PostgREST caps an unbounded GET at its server default (1000 rows) and returns
# the truncation SILENTLY -- no error, just a short list. The corpus passed 858
# videos on 2026-08-03 and grows every service, so an unpaged read was days away
# from a permanent phantom gap: a truncated existing_state makes already-loaded
# videos look unloaded, so every run would re-fetch the same head of the list and
# burn its whole --max budget without ever reaching the real gaps. Page until a
# short page proves the end (DR-0076: measure, never assume the read was whole).
# Callers MUST pass a stable total order or paging can drop/duplicate rows.
PAGE = 500


def rest_all(url, key, path):
    out = []
    offset = 0
    while True:
        sep = "&" if "?" in path else "?"
        page = rest(url, key, "GET", f"{path}{sep}limit={PAGE}&offset={offset}") or []
        out.extend(page)
        if len(page) < PAGE:
            return out
        offset += PAGE


def resolve_instance(url, key, slug):
    rows = rest(url, key, "GET", "instances?select=id&slug=eq." + urllib.parse.quote(slug))
    if not rows:
        log(f"ERROR: no instance with slug '{slug}'.")
        sys.exit(2)
    return rows[0]["id"]


def existing_state(url, key, instance_id):
    """video_id -> {'has_text': bool, 'has_verdict': bool} for what's already loaded.

    has_verdict is True only for durable no-caption verdicts (VERDICT_ERRORS).
    A row holding a transient error (RequestBlocked etc., recorded before the
    verdict/transient split) reads as neither -> it gets retried this run.
    """
    base = "video_transcripts?select=video_id,words,error,fetched_at"
    tail = "&instance_id=eq." + instance_id + "&order=video_id.asc"
    # has_timeline: the first timed caption line, read by JSON path so the whole
    # timeline never crosses the wire just to ask "is it there?" (DR-1712). A
    # database without the timings column (before 0295) answers the plain select,
    # and every row reads as timed: nothing can be refilled there, so nothing is owed.
    try:
        rows = rest_all(url, key, base + ",first_timed:segments->0" + tail)
        timed_known = True
    except urllib.error.HTTPError:
        rows = rest_all(url, key, base + tail)
        timed_known = False
    out = {}
    for r in rows:
        out[r["video_id"]] = {"has_text": (r.get("words") or 0) > 0,
                              "has_verdict": is_verdict(r.get("error")),
                              "has_timeline": (r.get("first_timed") is not None) if timed_known else True,
                              "fetched_at": r.get("fetched_at")}
    return out


def fetch_reason(prior, recent, recheck):
    """Why this video is fetched this run, or None when it is resolved. Pure.

    'new'      -- no row yet
    'retry'    -- a transient error, or a verdict still inside the caption window / due its daily re-ask
    'timeline' -- the words are here but their timings are not (DR-1712, Darrell 2026-11-30:
                  "Keep all timelines so we can always sync up"). A transcript without its
                  timeline cannot cite a quote to the moment it was said, and cannot follow
                  the recording; it is owed a fetch until the timings land.
    """
    if not prior:
        return "new"
    if prior.get("has_text"):
        return None if prior.get("has_timeline", True) else "timeline"
    if prior.get("has_verdict") and not recent and not recheck:
        return None
    return "retry"


def upsert_transcript(url, key, instance_id, vid, record, dry_run):
    row = {"instance_id": instance_id, "video_id": vid, "fetched_at": _isonow(), **record}
    if dry_run:
        return
    path = "video_transcripts?on_conflict=instance_id,video_id"
    hdr = {"Prefer": "resolution=merge-duplicates,return=minimal"}
    try:
        rest(url, key, "POST", path, body=[row], extra_headers=hdr)
    except urllib.error.HTTPError:
        # The timings column lands with migration 0295; a box whose schema has
        # not caught up yet still gets the words, never a lost write.
        if "segments" not in row:
            raise
        row.pop("segments", None)
        rest(url, key, "POST", path, body=[row], extra_headers=hdr)


def video_ids_from_cloud(url, key, instance_id):
    """Return [(video_id, service_date)] newest-first. service_date drives the
    caption-grace check -- a brand-new upload's missing captions are transient."""
    # video_id is the tiebreaker so the total order is STABLE across pages --
    # service_date alone ties (several services share a date, ~700 shared NULL
    # before the 2026-08-04 drain), and an unstable sort silently drops or
    # duplicates rows at every page boundary.
    rows = rest_all(url, key,
                    "choir_sermons?select=video_id,service_date&instance_id=eq." + instance_id
                    + "&video_id=not.is.null&order=service_date.desc,video_id.asc")
    return [(r["video_id"], r.get("service_date")) for r in rows if r.get("video_id")]


# --- id sources -------------------------------------------------------------

# A LINK DARRELL SENDS IS A SOURCE, ON THIS NAS, WITH NO RUNNER IN THE ROAD
# (2026-11-06, DR-1353). Darrell: "I don't want to need anything... they should
# be supporting, not necessary." The Research tab writes an agent_inbox row
# tagged `research` whose body holds the link; until now the only road from
# that row to a transcript ran through a GitHub runner joining the tailnet, and
# the day its key died five links sat. The trickle already fetches captions
# from this NAS's own residential IP on its own clock, so the Research tab's
# links join its worklist FIRST (newest first), ahead of the sermon backlog.
# Read-only on agent_inbox; the transcript lands in video_transcripts exactly
# as a sermon's does, where the app and the builder already read.
YT_ID_RE = re.compile(
    r"(?:youtu\.be/|youtube\.com/(?:watch\?(?:[^\s&]*&)*v=|shorts/|live/|embed/))([A-Za-z0-9_-]{11})")


def youtube_ids_in(text):
    """Every YouTube video id a block of text names, in order, without repeats."""
    out = []
    for vid in YT_ID_RE.findall(str(text or "")):
        if vid not in out:
            out.append(vid)
    return out


def research_video_ids(url, key, instance_id):
    """Video ids from the Research tab's rows (agent_inbox tagged `research`),
    newest first, so a link Darrell sends is fetched before the sermon backlog."""
    rows = rest_all(url, key,
                    "agent_inbox?select=id,body,tags,created_at&instance_id=eq." + instance_id
                    + "&tags=cs." + urllib.parse.quote('["research"]')
                    + "&order=created_at.desc,id.asc")
    ids = []
    for r in rows:
        for vid in youtube_ids_in(r.get("body")):
            if vid not in ids:
                ids.append(vid)
    return ids


def channel_video_ids(channel_id):
    req = urllib.request.Request(CHANNEL_RSS.format(channel_id), headers={"User-Agent": "Mozilla/5.0"})
    data = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "ignore")
    return re.findall(r"<yt:videoId>([^<]+)</yt:videoId>", data)


def ids_from_file(path):
    with open(path, "r", encoding="utf-8") as fh:
        raw = fh.read()
    try:
        arr = json.loads(raw)
        out = []
        for r in arr:
            vid = (r.get("videoId") or r.get("video_id")) if isinstance(r, dict) else r
            if vid:
                out.append(vid)
        return out
    except json.JSONDecodeError:
        return [ln.strip() for ln in raw.splitlines() if ln.strip()]


# --- caption fetch (YouTube auto-captions; no GPU) --------------------------

def fetch_caption(api, vid):
    """Return (text, words, error, segments). text='' when captions are
    unavailable; segments are the timed captions (caption_segments)."""
    try:
        segs = list(api.fetch(vid, languages=["en"]))
        text = " ".join(s.text.replace("\n", " ").strip() for s in segs if s.text.strip())
        if not text:  # fetch succeeded but the track is empty: a durable verdict
            return "", 0, "NoTranscriptFound: empty caption track", []
        return text, len(text.split()), None, caption_segments(segs)
    except Exception as e:  # noqa: BLE001 -- classified verdict-vs-transient by caller
        return "", 0, f"{type(e).__name__}: {str(e)[:180]}", []


def _isonow():
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())


# --- brakes -----------------------------------------------------------------

def acquire_lock():
    os.makedirs(os.path.dirname(LOCK_PATH), exist_ok=True)
    if os.path.exists(LOCK_PATH):
        try:
            age = time.time() - os.path.getmtime(LOCK_PATH)
        except OSError:
            age = 0
        if age < 3600:  # a fresh lock => a prior run is live; SKIP (concurrency brake)
            log(f"Another run holds the lock ({int(age)}s old). Skipping.")
            sys.exit(0)
        log("Stale lock (>1h); taking over.")
    with open(LOCK_PATH, "w", encoding="utf-8") as fh:
        fh.write(str(os.getpid()))


def release_lock():
    try:
        os.remove(LOCK_PATH)
    except OSError:
        pass


# BACKOFF (not a kill-switch): 3 consecutive all-blocked runs -> pause, so a
# scheduled task never grinds against a blocked IP. The pause is TIME-DECAYED and
# clears ITSELF after PAUSE_DECAY_SECONDS -- deliberately NOT a human-cleared
# switch (DR-0248 removed the manual override from the deterministic class; the
# 2026-08-05 ways review found the documented clear path, the app's
# resume-transcripts ops job, routed through ops-runner.py, which is installed by
# NOTHING -- so a pause would have stopped the drain permanently and silently,
# re-creating the very stall this lane exists to end). A human CAN still delete
# the flag early; nothing REQUIRES them to.
PAUSE_DECAY_SECONDS = 24 * 3600


def pause_active():
    """True only while a recorded pause is still inside its decay window.

    An expired pause is REMOVED here, so the very next fire runs -- the drain
    resumes on its own clock with no hand and no queue.
    """
    if not os.path.exists(PAUSE_FLAG):
        return False
    try:
        age = time.time() - os.path.getmtime(PAUSE_FLAG)
    except OSError:
        return False
    if age < PAUSE_DECAY_SECONDS:
        return True
    try:
        os.remove(PAUSE_FLAG)
        log(f"Backoff expired after {int(age) // 3600}h -- resuming on this fire.")
    except OSError:
        return True
    clear_blocked_runs()
    return False


def _consecutive_blocked():
    try:
        with open(BLOCKED_RUNS, "r", encoding="utf-8") as fh:
            return int(fh.read().strip() or 0)
    except (OSError, ValueError):
        return 0


def record_blocked_run():
    n = _consecutive_blocked() + 1
    os.makedirs(_OUT_DIR, exist_ok=True)
    with open(BLOCKED_RUNS, "w", encoding="utf-8") as fh:
        fh.write(str(n))
    log(f"All-blocked run #{n} in a row.")
    if n >= 3:
        with open(PAUSE_FLAG, "w", encoding="utf-8") as fh:
            fh.write(f"auto-paused after {n} consecutive all-blocked runs\n")
        log(f"BACKOFF: {n} consecutive all-blocked runs -> pausing for "
            f"{PAUSE_DECAY_SECONDS // 3600}h, then resuming automatically.")


def clear_blocked_runs():
    try:
        os.remove(BLOCKED_RUNS)
    except OSError:
        pass


# --- main -------------------------------------------------------------------

def main():
    ap = argparse.ArgumentParser(description="Load YouTube auto-caption transcripts into video_transcripts (climb the Harvest %).")
    ap.add_argument("--slug", default="colg", help="instance slug (default colg)")
    ap.add_argument("--ids", help="comma-separated video ids")
    ap.add_argument("--ids-file", help="JSON array (videoId/video_id) or id-per-line file")
    ap.add_argument("--channel", help="YouTube channel_id (UC...) -- recent uploads via RSS")
    ap.add_argument("--max", type=int, default=25, help="cap videos fetched THIS run (budget brake; 0 = no cap)")
    ap.add_argument("--refetch", action="store_true", help="re-fetch ids already loaded")
    ap.add_argument("--caption-grace-days", type=int, default=CAPTION_GRACE_DAYS,
                    help="a no-caption result on a video newer than this many days is treated "
                         "as transient (YouTube still processing the captions), not a durable "
                         f"verdict; such a video is retried on a later run (default {CAPTION_GRACE_DAYS})")
    ap.add_argument("--dry-run", action="store_true", help="fetch + report, write nothing")
    ap.add_argument("--secrets", default=DEFAULT_SECRETS, help="path to Supabase secrets JSON")
    ap.add_argument("--sleep-min", type=float, default=1.0,
                    help="min seconds between fetches (trickle pacing; default 1)")
    ap.add_argument("--sleep-max", type=float, default=4.0,
                    help="max seconds between fetches (trickle pacing; default 4)")
    ap.add_argument("--start-jitter", type=int, default=0,
                    help="sleep a random 0..N seconds before starting, so a fixed "
                         "daily schedule fires at a different time each day "
                         "(recommend 900; capped at 1800 to stay under the lock's "
                         "stale threshold)")
    args = ap.parse_args()

    # Backoff gate (see record_blocked_run). SELF-CLEARING by design: the pause
    # decays after PAUSE_DECAY_SECONDS and the next fire proceeds on its own.
    if pause_active():
        left = int(PAUSE_DECAY_SECONDS - (time.time() - os.path.getmtime(PAUSE_FLAG)))
        log(f"BACKOFF: paused after repeated all-blocked runs; auto-resumes in ~{max(left, 0) // 3600}h "
            f"({PAUSE_FLAG}). Nothing to clear by hand.")
        sys.exit(4)

    try:
        from youtube_transcript_api import YouTubeTranscriptApi
    except ImportError:
        log("ERROR: pip install youtube-transcript-api")
        sys.exit(2)

    url, key = load_secrets(args.secrets)
    instance_id = resolve_instance(url, key, args.slug)

    # Assemble the id worklist (explicit sources first, else the cloud corpus).
    svc_date = {}  # video_id -> service_date (cloud), drives the caption-grace check
    ids = []
    if args.ids:
        ids += [s.strip() for s in args.ids.split(",") if s.strip()]
    if args.ids_file:
        ids += ids_from_file(args.ids_file)
    if args.channel:
        ids += channel_video_ids(args.channel)
    if not ids:
        # Research-tab links first (DR-1353), then the sermon corpus. A link's
        # upload date is unknown here, so a no-caption result is a durable
        # verdict for it, as for any sermon with no service_date.
        try:
            ids += research_video_ids(url, key, instance_id)
        except Exception as e:  # the sermon drain must not die for a research read
            log(f"research links: not read this run ({e.__class__.__name__}: {e})")
        for _vid, _sd in video_ids_from_cloud(url, key, instance_id):
            ids.append(_vid)
            svc_date[_vid] = _sd
    seen, ordered = set(), []
    for v in ids:
        if v not in seen:
            seen.add(v)
            ordered.append(v)
    if not ordered:
        log("No video ids (no --ids/--ids-file/--channel and choir_sermons is empty).")
        sys.exit(1)

    acquire_lock()
    try:
        if args.start_jitter > 0:
            wait = random.uniform(0, min(args.start_jitter, 1800))
            log(f"Start jitter: sleeping {int(wait)}s (of --start-jitter {args.start_jitter}).")
            time.sleep(wait)

        state = existing_state(url, key, instance_id)
        api = build_api(YouTubeTranscriptApi)
        fetched = no_caption = blocked = pending = skipped = 0
        total = len(ordered)
        # PLAN, then fetch. Every video owed its words goes first; the transcripts
        # owed only their timings (DR-1712) follow, newest first, inside the same
        # --max budget, so a refill can never starve a new Sunday of its words.
        words_owed, timeline_owed = [], []
        for i, vid in enumerate(ordered, 1):
            prior = state.get(vid)
            recent = within_caption_grace(svc_date.get(vid), grace_days=args.caption_grace_days)
            # A recorded no-caption VERDICT counts as resolved -- UNLESS the video
            # is still inside the caption-processing window, where that verdict may
            # be premature (YouTube had not generated captions yet). Re-fetching a
            # recent, verdict-marked video is how a mistaken early verdict SELF-HEALS
            # once the captions land (no manual cleanup needed).
            # A verdict up to RECHECK_DAYS old is asked again once a day (DR-1045):
            # captions often land days after a service, and an early "none" must
            # never become the last word on a Sunday.
            recheck = bool(prior) and prior["has_verdict"] and recheck_due(svc_date.get(vid), prior.get("fetched_at"))
            reason = "refetch" if args.refetch else fetch_reason(prior, recent, recheck)
            if reason is None:
                skipped += 1
            elif reason == "timeline":
                timeline_owed.append((i, vid, recent))
            else:
                words_owed.append((i, vid, recent))
        if timeline_owed:
            log(f"{len(timeline_owed)} transcript(s) have their words but not their timings; refilled after any new words.")
        refills = {vid for _, vid, _ in timeline_owed}
        timelines = kept = 0
        for i, vid, recent in words_owed + timeline_owed:
            if args.max and (fetched + no_caption + blocked + pending + timelines + kept) >= args.max:
                log(f"--max {args.max} reached; stopping (re-run to continue).")
                break
            log(f"[{i}/{total}] fetching captions for {vid}{' (its timeline)' if vid in refills else ''} ...")
            text, words, err, segments = fetch_caption(api, vid)
            if vid in refills:
                # A refill only ever ADDS the timeline. Any answer without one (an IP
                # block, a withdrawn track, an empty fetch) writes NOTHING: the words
                # already stored are never traded for an empty or error row.
                if text and segments:
                    upsert_transcript(url, key, instance_id, vid,
                                      {"text": text, "words": words, "source": "youtube-asr",
                                       "lang": "en", "error": None, "segments": segments}, args.dry_run)
                    timelines += 1
                    log(f"    ok  timeline of {len(segments)} lines -> video_transcripts")
                elif not text and err and not is_verdict(err):
                    # An IP block / network failure is a fact about THIS MACHINE, so it
                    # counts toward the all-blocked backoff exactly as a words fetch would.
                    blocked += 1
                    log(f"    BLOCKED ({err}) -> nothing written; the stored words stay; will retry next run")
                else:
                    kept += 1
                    log(f"    KEPT ({err or 'no timings returned'}) -> the stored words stay as they are; asked again next run")
            elif text:
                upsert_transcript(url, key, instance_id, vid,
                                  {"text": text, "words": words, "source": "youtube-asr",
                                   "lang": "en", "error": None, "segments": segments}, args.dry_run)
                fetched += 1
                log(f"    ok  {words} words -> video_transcripts")
            elif is_verdict(err) and recent:
                # No caption track YET, but the upload is new enough that YouTube is
                # very likely still processing it (Darrell 2026-07-06). Treat like a
                # transient miss: write NOTHING so a later run retries once captions
                # land -- never burn a durable verdict on a fresh upload.
                pending += 1
                log(f"    PENDING ({err}) -> uploaded < {args.caption_grace_days}d ago; captions still processing, will retry")
            elif is_verdict(err):
                upsert_transcript(url, key, instance_id, vid,
                                  {"text": "", "words": 0, "source": "youtube-asr",
                                   "error": err}, args.dry_run)
                no_caption += 1
                log(f"    MISS ({err}) -> verdict recorded; asked again daily for {RECHECK_DAYS}d from the service date, then Whisper-on-NAS")
            else:
                # Environmental failure (IP block, network). NOT a fact about
                # the video: write nothing so the next run retries it.
                blocked += 1
                log(f"    BLOCKED ({err}) -> not recorded; will retry next run")

            # Trickle pacing: a slow, jittered gap between fetches keeps the
            # request pattern under the burst threshold that got the IP blocked.
            if args.sleep_max > 0:
                time.sleep(random.uniform(max(args.sleep_min, 0), max(args.sleep_max, args.sleep_min)))

        # STALL-GUARD: coverage after this run. Non-zero exit only for a REAL
        # stall (videos still owed and nothing attempted) or an all-blocked run.
        after = existing_state(url, key, instance_id) if not args.dry_run else state
        with_text, verdicts, owed = coverage(after, ordered)
        log("")
        log(f"This run: {fetched} fetched, {no_caption} no-caption verdicts, "
            f"{pending} pending (too new; will retry), {blocked} blocked (will retry), "
            f"{skipped} already resolved.")
        log(f"Coverage: {with_text}/{total} videos transcribed; {verdicts} have no captions "
            f"(answered, Whisper's queue); {owed} still owe a caption fetch.")
        if timeline_owed:
            log(f"Timelines: {timelines} refilled this run, {kept} kept as they were, "
                f"{max(len(timeline_owed) - timelines, 0)} transcript(s) still owe their timings.")
        if fetched > 0 or timelines > 0:
            clear_blocked_runs()  # real progress resets the backoff counter
        # A refilled timeline is real work done; a refill YouTube answered without
        # timings is an answer (the IP reached it). Neither is a stall.
        outcome = run_outcome(fetched + timelines, no_caption + kept, blocked, pending, owed, args.refetch)
        # Only trip the IP-block backoff when EVERY attempt was refused -- a run
        # that got any real answer (a fetch, a verdict, or a still-processing
        # pending) proves the IP is reaching YouTube.
        if outcome == "blocked":
            log(f"BLOCKED: all {blocked} attempts were rejected (YouTube is blocking this IP). Nothing advanced.")
            if not args.dry_run:
                record_blocked_run()
            sys.exit(3)
        if outcome == "stall":
            log(f"STALL: 0 videos attempted while {owed} still owe a caption fetch. "
                "Check credentials / caption availability.")
            sys.exit(3)
        if outcome == "drained":
            log(f"DRAINED: every video is transcribed or answered; nothing owes a caption fetch. "
                f"The {verdicts} without captions wait on Whisper, not on this trickle.")
        if fetched > 0:
            log("Done. The served Harvest ledger derives these transcripts live -- the % climbs.")
    finally:
        release_lock()


if __name__ == "__main__":
    main()
