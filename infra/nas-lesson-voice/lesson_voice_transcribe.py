#!/usr/bin/env python3
"""
lesson_voice_transcribe.py -- a lesson spoken into the app becomes words,
written by Whisper on our own machines (DR-0611).

Darrell 2026-09-24: "can whisper work for us?" / "Go build the Whisper intake" /
"Can we put whisper on multiple places for easy-to-use or support a better flow
or quality?"

THE ROAD (outbound only; the DR-0132 Supabase bus -- no inbound door opens):
  1. The app uploads the recording to the PRIVATE bucket `lesson-audio`
     (migration 0229) and files an agent_inbox row tagged
     lesson + voice + audio:<path>.
  2. This loop polls agent_inbox with the service role for voice rows that
     are neither transcribed nor failed, oldest first.
  3. It downloads the audio and KEEPS it on the NAS (DATA/audio/<path>).
  4. THE WHISPER LADDER: it tries each Whisper endpoint in WHISPER_URLS in
     order (default: the 4070 tower, large-v3-turbo on the GPU) and, when
     none answers, Whisper on this machine's own CPU (faster-whisper,
     WHISPER_LOCAL_MODEL, default "small") when it is installed. The first
     rung that returns words wins, and the transcript row NAMES the rung and
     the model, so quality can be compared across places.
  5. It files the transcript as a new agent_inbox row tagged
     lesson + voice-transcript + of:<row id> (same instance, same author),
     tags the original voice-transcribed, and deletes the cloud copy.
  6. The lesson reader builds the lesson from the transcript row.

RECORDED NOTES (DR-0624, 2026-09-24: "I tried to record a conversation ... it
would not even save the note"). The same road serves a conversation recorded
on the Notes box. Its row is tagged note + voice + audio:<path> + note:<id> +
consent:all-agreed. For a note the WORDS are written to the owner's own folder
of the private bucket (<audio path>.txt, readable only by that person under
0229's policy) and the agent_inbox row tagged note + voice-transcript +
of:<row id> carries the proof only (word count, rung, model), because every
member of a household can read agent_inbox. The app fills the note from the
.txt and removes it. Note rows never carry `lesson`, so they never reach the
lesson reader or the hosted mirror.

A RECORDING THAT FAILED IS WORKED ON AGAIN (HOLD-THE-HAND, DR-0621): when a
row is voice-failed and a rung answers again, it is retried; a retry that
fails is not re-announced. A long recording on the CPU rung is carried across
passes (partial/<id>.json keeps the words so far and the second reached).

IDEMPOTENT BY THE DATABASE: before writing, it asks whether a transcript row
for this id already exists (a crash between insert and tag cannot duplicate).
A row that fails MAX_ATTEMPTS times is tagged voice-failed and a
lesson + voice-failed row states the reason, so the failure reaches Darrell
instead of looping silently (DR-0076).

BRAKES (deterministic class, DR-0248: budget + lock): at most
MAX_ITEMS_PER_RUN rows and MAX_RUN_SECONDS per run; a lockfile makes it
single-flight (a live lock skips; a stale one is broken). The runner in
infra/nas-loops adds its own daily call cap and timeout on top.

Secrets (first found wins): env SUPABASE_URL + SUPABASE_SERVICE_KEY, else
/volume1/PoeTech/secrets/supabase.json {"url", "service_key"} -- the same file
load-transcripts.py has written 872 transcripts with.

    python3 lesson_voice_transcribe.py            # one run
    python3 -m unittest test_lesson_voice -v      # the proofs (CI runs these)
"""
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
import uuid

from speaker_turns import UNMARKED_HEADER  # noqa: E402  (stdlib-only module beside this one)

# WHICH DATABASE IS LIVE (DR-0614): the app follows REPOINT-ARMED to the NAS's
# own Supabase; so must this job. One resolver, shared by every NAS writer.
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "nas-supabase"))
from sovereign_target import resolve_target  # noqa: E402
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "gpu-scheduler"))
import live_eye  # noqa: E402 -- a stream going out comes first (DR-2653)

BUCKET = "lesson-audio"
DATA = os.environ.get("LESSON_VOICE_DATA", "/volume1/PoeTech/lesson-voice")
SECRETS = os.environ.get("LESSON_VOICE_SECRETS", "/volume1/PoeTech/secrets/supabase.json")
# THE TOWER BY A NAME THE NAS CAN RESOLVE (measured 2026-09-24, failure row
# ffa896bb: "http://tlcmediadpt:8771: <urlopen error [Errno -2] Name or service
# not known>"). The bare host name does not resolve on the NAS; its tailnet
# MagicDNS name and tailnet address do (the same candidates voice-studio's
# installer uses for the 4070). NOT 127.0.0.1:8771: on the NAS that port is the
# reading-voice forwarder, not Whisper.
TOWER_KEYS = ("tlcmediadpt", "100.69.19.13")
WHISPER_URLS_DEFAULT = "http://tlcmediadpt.tail5a2f35.ts.net:8771,http://100.69.19.13:8771"
LOCAL_MODEL_DEFAULT = "small"
MAX_ITEMS_PER_RUN = int(os.environ.get("LESSON_VOICE_MAX_ITEMS", "3"))
MAX_RUN_SECONDS = int(os.environ.get("LESSON_VOICE_MAX_SECONDS", "1500"))
LOCK_MAX_AGE_SECONDS = int(os.environ.get("LESSON_VOICE_LOCK_MAX_AGE", "3600"))
MAX_ATTEMPTS = int(os.environ.get("LESSON_VOICE_MAX_ATTEMPTS", "3"))
# Seconds a pass must still have to mark speakers after the words are done; a
# pass with less keeps the words and marks the speakers on the next pass.
SPEAKERS_MIN_SECONDS = int(os.environ.get("LESSON_VOICE_SPEAKERS_MIN_SECONDS", "150"))


# --- pure helpers --------------------------------------------------------------

def whisper_urls(env=None):
    """The ladder, in order. Comma-separated; blanks dropped; trailing slash trimmed."""
    env = env if env is not None else os.environ
    raw = env.get("WHISPER_URLS", WHISPER_URLS_DEFAULT)
    return [u.strip().rstrip("/") for u in raw.split(",") if u.strip()]


def audio_path_of(tags):
    """The storage path from an audio:<path> tag, or '' (path-guarded: no traversal)."""
    for t in tags or []:
        if isinstance(t, str) and t.startswith("audio:"):
            p = t[len("audio:"):]
            if p and ".." not in p and not p.startswith("/") and "\\" not in p:
                return p
    return ""


def kind_of(tags):
    """'lesson' (a spoken lesson for the lesson intake), 'note' (a recorded
    conversation or long note that belongs back in the person's own note,
    DR-0624), or '' (not ours)."""
    tags = tags or []
    if "lesson" in tags:
        return "lesson"
    if "note" in tags:
        return "note"
    return ""


def needs_transcript(row, retry_failed=False):
    """A voice row still owed its words. A voice-failed row is owed again only
    when retry_failed is set: a rung has come back since it failed, so the
    recording is worked on instead of being left for dead (HOLD-THE-HAND)."""
    tags = row.get("tags") or []
    if not ("voice" in tags and kind_of(tags) and audio_path_of(tags)):
        return False
    if "voice-transcribed" in tags:
        return False
    if "voice-failed" in tags:
        return bool(retry_failed)
    return True


def note_id_of(tags):
    for t in tags or []:
        if isinstance(t, str) and t.startswith("note:"):
            return t[len("note:"):]
    return ""


def naming_tags_of(tags):
    """The member's naming choice on a spoken lesson (DR-0639), carried to its
    transcript row: the reader and the Governor's queue read the transcript, so
    the choice made above the one Send must travel with the words. Absent means
    anonymous, as before."""
    out = []
    for t in tags or []:
        t = str(t)
        if t in ("lesson-name-ok", "lesson-anonymous") or t.startswith("lesson-name:"):
            out.append(t)
    return out


def carried_tags_of(tags):
    """A verdict on the recording that its words must carry (DR-1142): a
    person who WITHDREW the recording from the lesson door still gets the
    words back (they are the only copy), but the transcript must not be built
    into a lesson either, so the tag travels with it."""
    return ["withdrawn"] if "withdrawn" in (tags or []) else []


def transcript_text_path(audio_path):
    """Where a note's words wait for their owner: beside the audio, in the
    owner's own folder of the private bucket (0229's owner-folder policy), so
    only that person can read them. Never in agent_inbox, which every member
    of the household can read."""
    return audio_path + ".txt"


def word_count(text):
    return len([w for w in (text or "").split() if w.strip()])


def mmss(seconds):
    if isinstance(seconds, (int, float)) and seconds > 0:
        s = int(round(seconds))
        return f"{s // 60}:{s % 60:02d}"
    return ""


def transcript_body(text, rung, model, seconds, speakers=None):
    """The transcript row's words. WHO SPOKE (DR-0712): with `speakers` (from
    speaker_turns.speaker_transcript) every line is 'LABEL: words' under a
    Speakers header; without, the header says the speakers are not marked and
    the words are exactly what Whisper heard. "the words", never "his words":
    a recorded class has more than one voice."""
    dur = mmss(seconds)
    dur = f", {dur}" if dur else ""
    head = (f"Lesson. A spoken lesson, transcribed by Whisper ({model}) on {rung}{dur}. "
            f"These are the words as Whisper heard them.")
    if speakers:
        return f"{head}\n{speakers['header']}\n\n{speakers['text'].strip()}"
    return f"{head}\n{UNMARKED_HEADER}\n\n{text.strip()}"


def speakers_why_slug(why, limit=60):
    """A short, tag-safe reason: lowercase letters, digits and hyphens only."""
    s = re.sub(r"[^a-z0-9]+", "-", str(why or "").lower()).strip("-")
    return (s[:limit].rstrip("-") or "unknown")


def speaker_tags(speakers, why=None):
    """speakers:marked + one tag per known voice heard, or speakers:unmarked
    with the reason beside it (speakers-why:<slug>). Darrell 2026-10-02, after
    a transcript came back unmarked with his own voice enrolled: "I've added
    my voice multiple times... Why don't it work" -- the reason was in a cycle
    log the next pass overwrote; now it rides the row the app reads."""
    if not speakers:
        return ["speakers:unmarked"] + ([f"speakers-why:{speakers_why_slug(why)}"] if why else [])
    return ["speakers:marked"] + [f"voice:{k}" for k in speakers.get("known") or []]


def note_transcript_body(text, rung, model, seconds):
    """The inbox row for a NOTE carries the proof, never the words."""
    dur = mmss(seconds)
    dur = f" ({dur})" if dur else ""
    return (f"Recorded note transcribed{dur}: {word_count(text)} words, by Whisper ({model}) on {rung}. "
            f"The words are in the person's own note, not here.")


def rung_name(url):
    host = urllib.parse.urlparse(url).hostname or url
    return "the 4070 tower" if rung_key(url) == "tlcmediadpt" else host


def rung_key(url):
    host = urllib.parse.urlparse(url).hostname or url
    return "tlcmediadpt" if any(host == k or host.startswith(k + ".") for k in TOWER_KEYS) else host


def multipart(field, filename, data, content_type):
    boundary = "----poetech" + uuid.uuid4().hex
    head = (f"--{boundary}\r\nContent-Disposition: form-data; name=\"{field}\"; filename=\"{filename}\"\r\n"
            f"Content-Type: {content_type}\r\n\r\n").encode("utf-8")
    body = head + data + f"\r\n--{boundary}--\r\n".encode("utf-8")
    return body, f"multipart/form-data; boundary={boundary}"


def content_type_for(path):
    ext = os.path.splitext(path)[1].lower()
    return {".m4a": "audio/mp4", ".ogg": "audio/ogg", ".wav": "audio/wav"}.get(ext, "audio/webm")


# --- the brakes ----------------------------------------------------------------

def acquire_lock(data_dir, now=None):
    now = now if now is not None else time.time()
    os.makedirs(data_dir, exist_ok=True)
    p = os.path.join(data_dir, "lesson-voice.lock")
    if os.path.isfile(p):
        try:
            age = now - os.path.getmtime(p)
        except OSError:
            age = 0
        if age <= LOCK_MAX_AGE_SECONDS:
            return False
        os.remove(p)
    with open(p, "w", encoding="utf-8") as f:
        f.write(str(os.getpid()))
    return True


def release_lock(data_dir):
    try:
        os.remove(os.path.join(data_dir, "lesson-voice.lock"))
    except OSError:
        pass


def read_attempts(data_dir):
    p = os.path.join(data_dir, "attempts.json")
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def write_attempts(data_dir, attempts):
    with open(os.path.join(data_dir, "attempts.json"), "w", encoding="utf-8") as f:
        json.dump(attempts, f, indent=2)


# --- a long recording on the CPU rung, carried across passes ------------------
# A conversation can run an hour; the NAS CPU cannot write an hour of words
# inside one 400-second pass. So the CPU rung stops at the pass's deadline,
# the words so far and the second it reached are kept here, and the next pass
# resumes from that second. Nothing is thrown away and no pass overruns.

def read_partial(data_dir, rid):
    try:
        with open(os.path.join(data_dir, "partial", f"{rid}.json"), encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return None


def write_partial(data_dir, rid, partial):
    d = os.path.join(data_dir, "partial")
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, f"{rid}.json"), "w", encoding="utf-8") as f:
        json.dump(partial, f)


def clear_partial(data_dir, rid):
    try:
        os.remove(os.path.join(data_dir, "partial", f"{rid}.json"))
    except OSError:
        pass


def merge_partial(prev, result):
    """Join the words kept so far with this pass's words (prev may be None);
    the timed segments join too, so the speakers can be marked on the whole."""
    before = (prev or {}).get("text", "").strip()
    now = (result or {}).get("text", "").strip()
    text = (before + "\n" + now).strip() if before and now else (before or now)
    segments = list((prev or {}).get("segments") or []) + list((result or {}).get("segments") or [])
    return {**(result or {}), "text": text, "segments": segments}


# --- the run -------------------------------------------------------------------

def failure_row(row, kind, n, reason):
    rid = row["id"]
    if kind == "note":
        body = (f"A recorded note could not be transcribed after {n} tries. Last reason: {reason}. "
                f"The recording is kept on our own machine and is tried again when a Whisper rung is back.")
        tags = ["note", "voice-failed", f"of:{rid}"]
    else:
        body = (f"Lesson. A spoken lesson could not be transcribed after {n} tries. "
                f"Last reason: {reason}. The recording is kept; send it again or type it.")
        tags = ["lesson", "voice-failed", f"of:{rid}"] + carried_tags_of(row.get("tags"))
    return {"instance_id": row["instance_id"], "created_by": row["created_by"],
            "body": body, "tags": tags, "source": "lesson-voice-transcribe"}


def run_once(io, data_dir=DATA, env=None, clock=time.monotonic):
    """One run. `io` carries every external call (list_rows, has_transcript,
    download, transcribe_ladder, insert_row, add_tags, delete_audio, put_text,
    rung_available), so the tests prove the whole road without a network.
    Returns an honest report."""
    report = {"ran": False, "transcribed": [], "in_progress": [], "failed": [], "skipped": [], "stopped": ""}
    if not acquire_lock(data_dir):
        report["stopped"] = "locked-skip"
        return report
    try:
        report["ran"] = True
        started = clock()
        attempts = read_attempts(data_dir)
        done = 0
        rows = list(io.list_rows())
        # A failed recording is worked on again once a rung is back, instead
        # of being left for dead (checked once per pass, only when one waits).
        retry_failed = False
        if any("voice-failed" in (r.get("tags") or []) and "voice-transcribed" not in (r.get("tags") or []) for r in rows):
            try:
                retry_failed = bool(io.rung_available())
            except Exception:
                retry_failed = False
        report["retry_failed"] = retry_failed
        for row in rows:
            if not needs_transcript(row, retry_failed=retry_failed):
                continue
            if done >= MAX_ITEMS_PER_RUN:
                report["stopped"] = "item-budget"
                break
            if clock() - started >= MAX_RUN_SECONDS:
                report["stopped"] = "time-budget"
                break
            rid = row["id"]
            kind = kind_of(row.get("tags"))
            path = audio_path_of(row.get("tags"))
            done += 1
            if io.has_transcript(rid):
                io.add_tags(row, ["voice-transcribed"])
                report["skipped"].append({"id": rid, "why": "transcript-already-filed"})
                continue
            try:
                local = io.download(path)
                prev = read_partial(data_dir, rid)
                deadline = started + MAX_RUN_SECONDS - 20
                if (prev or {}).get("awaiting_speakers"):
                    # The words were finished on an earlier pass; only the speakers are owed.
                    result = {**prev, "done": True}
                else:
                    result = io.transcribe_ladder(local, resume_at=float((prev or {}).get("resume_at", 0.0)), deadline=deadline) or {}
                    if (result.get("resumed_from") or 0) > 0:
                        result = merge_partial(prev, result)
                if result.get("done") is False:
                    # The CPU rung reached the pass's deadline mid-recording:
                    # keep the words so far and the second reached.
                    write_partial(data_dir, rid, {"text": result.get("text", ""), "resume_at": result.get("resume_at", 0.0),
                                                  "model": result.get("model"), "rung": result.get("rung"),
                                                  "segments": result.get("segments") or []})
                    report["in_progress"].append({"id": rid, "resume_at": result.get("resume_at"), "rung": result.get("rung")})
                    report["stopped"] = "time-budget"
                    break
                text = result.get("text", "").strip()
                if not text:
                    raise RuntimeError("empty-transcript: every Whisper rung returned no words")
                rung, model, secs = result.get("rung", "?"), result.get("model", "?"), result.get("duration_sec")
                rung_tag = f"whisper:{result.get('rung_key', 'unknown')}"
                # WHO SPOKE (DR-0712): marked on our own machine when armed.
                speakers = None
                speakers_why = "not-armed"
                mark = getattr(io, "speaker_turns", None)
                if mark is not None and getattr(io, "speakers_armed", lambda: False)():
                    if clock() - started > MAX_RUN_SECONDS - SPEAKERS_MIN_SECONDS:
                        write_partial(data_dir, rid, {**{k: result.get(k) for k in ("text", "model", "rung", "rung_key", "duration_sec")},
                                                      "segments": result.get("segments") or [], "awaiting_speakers": True})
                        report["in_progress"].append({"id": rid, "awaiting": "speakers", "rung": rung})
                        report["stopped"] = "time-budget"
                        break
                    try:
                        speakers = mark(local, result.get("segments") or [], rid)
                        speakers_why = None if speakers else "nothing-to-label"
                    except Exception as e:  # the words are safe; unmarked is said, never hidden
                        report["skipped"].append({"id": rid, "why": f"speakers-not-marked: {e}"})
                        speakers = None
                        speakers_why = str(e)
                if kind == "note":
                    # The words go to the owner's own folder; the inbox row is the proof.
                    nid = note_id_of(row.get("tags"))
                    io.put_text(transcript_text_path(path), text)
                    io.insert_row({
                        "instance_id": row["instance_id"],
                        "created_by": row["created_by"],
                        "body": note_transcript_body(text, rung, model, secs),
                        "tags": ["note", "voice-transcript", f"of:{rid}", rung_tag] + ([f"note:{nid}"] if nid else []),
                        "source": "lesson-voice-transcribe",
                    })
                else:
                    io.insert_row({
                        "instance_id": row["instance_id"],
                        "created_by": row["created_by"],
                        "body": transcript_body(text, rung, model, secs, speakers),
                        "tags": ["lesson", "voice-transcript", f"of:{rid}", rung_tag] + speaker_tags(speakers, speakers_why) + naming_tags_of(row.get("tags")) + carried_tags_of(row.get("tags")),
                        "source": "lesson-voice-transcribe",
                    })
                io.add_tags(row, ["voice-transcribed"])
                clear_partial(data_dir, rid)
                try:
                    io.delete_audio(path)  # the NAS keeps its copy; the cloud one was only a waiting room
                except Exception as e:  # the transcript is safe; a leftover cloud copy is reported, not fatal
                    report["skipped"].append({"id": rid, "why": f"cloud-copy-kept: {e}"})
                attempts.pop(rid, None)
                report["transcribed"].append({"id": rid, "kind": kind, "rung": rung, "model": model})
            except Exception as e:  # every external call is caught; the failure is counted and said
                n = int(attempts.get(rid, 0)) + 1
                attempts[rid] = n
                report["failed"].append({"id": rid, "attempt": n, "error": str(e)})
                if n >= MAX_ATTEMPTS:
                    attempts.pop(rid, None)
                    if "voice-failed" in (row.get("tags") or []):
                        continue  # said once already; it waits for the next rung, never re-announced
                    try:
                        io.insert_row(failure_row(row, kind, n, e))
                        io.add_tags(row, ["voice-failed"])
                    except Exception as e2:
                        report["failed"].append({"id": rid, "error": f"could-not-report: {e2}"})
        write_attempts(data_dir, attempts)
        if not report["stopped"]:
            report["stopped"] = "queue-drained"
        return report
    finally:
        release_lock(data_dir)


# --- the real I/O (stdlib only) ------------------------------------------------

def load_live(path=SECRETS, resolver=resolve_target):
    """(source, url, key) of the database the APP reads (sovereign when armed)."""
    return resolver(path)


def load_hosted(path=SECRETS):
    """(url, key) of the hosted project named in the secrets file, or ('', '')."""
    try:
        with open(path, encoding="utf-8") as f:
            s = json.load(f)
        return (s.get("url") or "").rstrip("/"), s.get("service_key") or s.get("service_role_key") or ""
    except (OSError, ValueError):
        return "", ""


# THE MIRROR (DR-0614). The app writes to the NAS's own database, but the lesson
# reader runs in the cloud and can reach only the hosted project. So every
# lesson row the reader must see (a typed lesson, a transcript, a failure) is
# copied to the hosted agent_inbox under the SAME id (a repeat is a harmless
# duplicate refusal), and the original is tagged `mirrored`. A raw `voice` row
# is not copied: its words arrive as the transcript row.
MAX_MIRROR_PER_RUN = int(os.environ.get("LESSON_MIRROR_MAX", "20"))
# One read's page, and how many pages one run may read (its budget).
MIRROR_PAGE = 100
MIRROR_MAX_PAGES = 10


def rows_to_mirror(rows):
    out = []
    for r in rows or []:
        tags = r.get("tags") or []
        if "lesson" not in tags or "mirrored" in tags:
            continue
        if "voice" in tags and "voice-transcript" not in tags and "voice-failed" not in tags:
            continue
        out.append(r)
    return out[:MAX_MIRROR_PER_RUN]


def mirror_once(list_live, insert_hosted, tag_live):
    """Copy what the cloud reader must see; returns {mirrored, failed}. Never raises."""
    report = {"mirrored": [], "failed": []}
    try:
        rows = rows_to_mirror(list_live())
    except Exception as e:
        report["failed"].append({"id": None, "error": f"list: {e}"})
        return report
    for r in rows:
        try:
            insert_hosted({k: r[k] for k in ("id", "instance_id", "created_by", "body", "tags", "source", "created_at") if k in r})
            tag_live(r, ["mirrored"])
            report["mirrored"].append(r["id"])
        except Exception as e:
            report["failed"].append({"id": r.get("id"), "error": str(e)})
    return report


# THE GOVERNOR'S WORD CARRIED OVER (DR-0635). A member's lesson is captured
# only when it carries `lesson-approved`, written in the app by the Governor's
# review (migration 0237). The reader sees only the hosted copy, which was made
# before the review, so each decided row's decision tag is merged onto its
# hosted copy (same id) and the live row is marked `review-mirrored`. A row not
# yet mirrored carries its decision over with the ordinary mirror.
REVIEW_TAGS = ("lesson-approved", "lesson-declined")
LOCAL_ONLY_TAGS = ("mirrored", "review-mirrored")


def rows_to_sync_review(rows):
    out = []
    for r in rows or []:
        tags = r.get("tags") or []
        if "lesson" not in tags or "review-mirrored" in tags or "mirrored" not in tags:
            continue
        if not any(t in tags for t in REVIEW_TAGS):
            continue
        out.append(r)
    return out[:MAX_MIRROR_PER_RUN]


def sync_reviews_once(list_live, merge_hosted_tags, tag_live):
    """Carry each decision to the hosted copy; returns {synced, failed}. Never raises."""
    report = {"synced": [], "failed": []}
    try:
        rows = rows_to_sync_review(list_live())
    except Exception as e:
        report["failed"].append({"id": None, "error": f"list: {e}"})
        return report
    for r in rows:
        try:
            merge_hosted_tags(r["id"], [t for t in r.get("tags") or [] if t not in LOCAL_ONLY_TAGS])
            tag_live(r, ["review-mirrored"])
            report["synced"].append(r["id"])
        except Exception as e:
            report["failed"].append({"id": r.get("id"), "error": str(e)})
    return report


# PUBLISHED, CARRIED BACK (DR-0639). The reader writes on the hosted copy: when
# a member's lesson is published it tags that copy `lesson-published` +
# `lesson-id:<id>`. The member and the Governor's queue read the app's own
# database, so those two tags are merged back onto the live row (same id) and
# the hosted copy is marked `published-returned`, carried once.
PUBLISH_TAGS_PREFIX = ("lesson-published", "lesson-id:")


def rows_to_return_published(rows):
    out = []
    for r in rows or []:
        tags = r.get("tags") or []
        if "lesson-published" not in tags or "published-returned" in tags:
            continue
        out.append(r)
    return out[:MAX_MIRROR_PER_RUN]


def return_published_once(list_hosted, merge_live_tags, tag_hosted):
    """Carry each published tag back to the live row; returns {returned, failed}. Never raises."""
    report = {"returned": [], "failed": []}
    try:
        rows = rows_to_return_published(list_hosted())
    except Exception as e:
        report["failed"].append({"id": None, "error": f"list: {e}"})
        return report
    for r in rows:
        try:
            merge_live_tags(r["id"], [t for t in r.get("tags") or [] if t.startswith(PUBLISH_TAGS_PREFIX)])
            tag_hosted(r, ["published-returned"])
            report["returned"].append(r["id"])
        except Exception as e:
            report["failed"].append({"id": r.get("id"), "error": str(e)})
    return report


# THE BUILD'S PROGRESS, CARRIED BACK (DR-0672). "Your lessons" shows each
# lesson from arrival to live, read from the app's own database. The builder
# writes its progress on the hosted copy: `lesson-captured` after the push,
# `parallel-compared` when the teaching was already a lesson, `lesson-pr:<n>`
# naming the pull request, `lesson-id:<id>` naming the lesson, `captured-at:
# <iso>` and `lesson-building` when it says so. Before this pass only the two
# publish tags came back, so the app could never see a lesson being captured or
# its PR. Each tag is carried once: the hosted copy is marked `returned:<tag>`,
# and a tag written later (the PR after the capture) is carried on a later run.
PROGRESS_TAG_PREFIXES = ("lesson-captured", "parallel-compared", "lesson-pr:", "lesson-id:",
                         "lesson-published", "captured-at:", "lesson-building")
RETURNED_PREFIX = "returned:"


def progress_owed(row):
    """The progress tags on a hosted row that the live row has not been given yet."""
    tags = [str(t) for t in (row.get("tags") or [])]
    done = {t[len(RETURNED_PREFIX):] for t in tags if t.startswith(RETURNED_PREFIX)}
    return [t for t in tags if t.startswith(PROGRESS_TAG_PREFIXES) and t not in done]


def rows_to_return_progress(rows):
    out = []
    for r in rows or []:
        if "lesson" not in (r.get("tags") or []):
            continue
        if progress_owed(r):
            out.append(r)
    return out[:MAX_MIRROR_PER_RUN]


def return_progress_once(list_hosted, merge_live_tags, tag_hosted):
    """Carry the builder's progress back to the live row; returns {returned, failed}. Never raises."""
    report = {"returned": [], "failed": []}
    try:
        rows = rows_to_return_progress(list_hosted())
    except Exception as e:
        report["failed"].append({"id": None, "error": f"list: {e}"})
        return report
    for r in rows:
        owed = progress_owed(r)
        try:
            merge_live_tags(r["id"], owed)
            tag_hosted(r, [RETURNED_PREFIX + t for t in owed])
            report["returned"].append(r["id"])
        except Exception as e:
            report["failed"].append({"id": r.get("id"), "error": str(e)})
    return report


class SupabaseIO:
    def __init__(self, url, key, data_dir=DATA, env=None):
        self.url, self.key, self.data_dir = url, key, data_dir
        self.env = env if env is not None else os.environ

    def _req(self, method, path, body=None, headers=None, timeout=60):
        h = {"apikey": self.key, "Authorization": "Bearer " + self.key}
        h.update(headers or {})
        req = urllib.request.Request(self.url + path, data=body, method=method, headers=h)
        with urllib.request.urlopen(req, timeout=timeout) as res:
            return res.read()

    def list_rows(self):
        q = "select=id,instance_id,created_by,tags,created_at&tags=cs." + urllib.parse.quote('["voice"]') + "&order=created_at.asc&limit=50"
        return json.loads(self._req("GET", "/rest/v1/agent_inbox?" + q).decode("utf-8"))

    def _not_tagged(self, tag):
        return "&tags=not.cs." + urllib.parse.quote(json.dumps([tag]))

    def list_lesson_rows(self):
        # ONLY THE ROWS NOT YET CARRIED (DR-1818). This used to read the 100
        # OLDEST lesson rows and drop the carried ones afterwards, so once the
        # house held more than 100 lesson rows every newer one sat past the
        # window and was never copied: measured 2026-12-08, the hosted copy's
        # newest lesson row was four days old and 64 waiting teachings had no
        # copy. The database now leaves the carried rows out, and the read
        # pages on while a page is full of rows that cannot go yet (a raw voice
        # row waiting for its words), so those can never fill the window either.
        base = ("select=id,instance_id,created_by,body,tags,source,created_at&tags=cs."
                + urllib.parse.quote('["lesson"]') + self._not_tagged("mirrored") + "&order=created_at.asc&limit="
                + str(MIRROR_PAGE))
        out = []
        for page in range(MIRROR_MAX_PAGES):
            rows = json.loads(self._req("GET", "/rest/v1/agent_inbox?" + base + "&offset=" + str(page * MIRROR_PAGE)).decode("utf-8"))
            out.extend(rows)
            if len(rows) < MIRROR_PAGE or len(rows_to_mirror(out)) >= MAX_MIRROR_PER_RUN:
                break
        return out

    def insert_mirror(self, row):
        # Same id on the hosted side: a second copy is refused as a duplicate,
        # which ignore-duplicates turns into a quiet no-op.
        self._req("POST", "/rest/v1/agent_inbox?on_conflict=id", json.dumps(row).encode("utf-8"),
                  {"Content-Type": "application/json", "Prefer": "resolution=ignore-duplicates,return=minimal"})

    def list_reviewed_rows(self):
        out = []
        for tag in REVIEW_TAGS:
            q = ("select=id,tags&tags=cs." + urllib.parse.quote(json.dumps(["lesson", tag]))
                 + self._not_tagged("review-mirrored") + "&order=created_at.asc&limit=100")
            out.extend(json.loads(self._req("GET", "/rest/v1/agent_inbox?" + q).decode("utf-8")))
        return out

    def list_published_rows(self):
        q = ("select=id,tags&tags=cs." + urllib.parse.quote(json.dumps(["lesson", "lesson-published"]))
             + self._not_tagged("published-returned") + "&order=created_at.asc&limit=100")
        return json.loads(self._req("GET", "/rest/v1/agent_inbox?" + q).decode("utf-8"))

    def list_progress_rows(self):
        # Newest first, so rows already carried never crowd out a fresh capture.
        out, seen = [], set()
        for tag in ("lesson-captured", "lesson-building"):
            q = "select=id,tags&tags=cs." + urllib.parse.quote(json.dumps(["lesson", tag])) + "&order=created_at.desc&limit=200"
            for r in json.loads(self._req("GET", "/rest/v1/agent_inbox?" + q).decode("utf-8")):
                if r.get("id") not in seen:
                    seen.add(r.get("id"))
                    out.append(r)
        return out

    def merge_tags(self, rid, extra):
        """Union `extra` into the row's tags on THIS project (the hosted copy)."""
        q = "select=id,tags&id=eq." + urllib.parse.quote(rid)
        rows = json.loads(self._req("GET", "/rest/v1/agent_inbox?" + q).decode("utf-8"))
        if not rows:
            raise RuntimeError("no hosted copy of " + rid)
        self.add_tags(rows[0], extra)

    def has_transcript(self, rid):
        q = "select=id&tags=cs." + urllib.parse.quote(json.dumps(["voice-transcript", f"of:{rid}"])) + "&limit=1"
        return bool(json.loads(self._req("GET", "/rest/v1/agent_inbox?" + q).decode("utf-8")))

    def download(self, path):
        raw = self._req("GET", f"/storage/v1/object/{BUCKET}/" + urllib.parse.quote(path), timeout=300)
        local = os.path.join(self.data_dir, "audio", path)
        os.makedirs(os.path.dirname(local), exist_ok=True)
        with open(local, "wb") as f:
            f.write(raw)
        return local

    def transcribe_ladder(self, local, resume_at=0.0, deadline=None):
        return transcribe_ladder(local, env=self.env, resume_at=resume_at, deadline=deadline)

    def rung_available(self):
        return rung_available(env=self.env)

    def put_text(self, path, text):
        # Service role; x-upsert so a retried pass overwrites, never duplicates.
        self._req("POST", f"/storage/v1/object/{BUCKET}/" + urllib.parse.quote(path), text.encode("utf-8"),
                  {"Content-Type": "text/plain; charset=utf-8", "x-upsert": "true"})

    def insert_row(self, row):
        self._req("POST", "/rest/v1/agent_inbox", json.dumps(row).encode("utf-8"),
                  {"Content-Type": "application/json", "Prefer": "return=minimal"})

    def add_tags(self, row, extra):
        tags = list(row.get("tags") or [])
        for t in extra:
            if t not in tags:
                tags.append(t)
        self._req("PATCH", "/rest/v1/agent_inbox?id=eq." + urllib.parse.quote(row["id"]),
                  json.dumps({"tags": tags}).encode("utf-8"),
                  {"Content-Type": "application/json", "Prefer": "return=minimal"})
        row["tags"] = tags

    def delete_audio(self, path):
        self._req("DELETE", f"/storage/v1/object/{BUCKET}/" + urllib.parse.quote(path))

    def speakers_armed(self):
        import diarize_local
        return diarize_local.speakers_enabled(self.data_dir, self.env)

    def speaker_turns(self, local, segments, rid):
        """Mark who spoke (DR-0712). The timed segments are kept on the NAS
        (DATA/segments/<id>.json) so name_voice.py can show a voice's words."""
        import diarize_local
        import speaker_turns as st
        d = os.path.join(self.data_dir, "segments")
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, f"{rid}.json"), "w", encoding="utf-8") as f:
            json.dump(segments, f)
        diarized = diarize_local.diarize(local, self.data_dir)
        prints, names = self.consented_voiceprints()
        return st.speaker_transcript(segments, diarized, prints, names)

    def consented_voiceprints(self):
        """Only the prints whose owner's consent stands at this moment (DR-0720),
        read live from voice_enrollments. A failed read keeps only the two
        word-attributed voices (BG, DP): it fails closed, never open."""
        import speaker_turns as st
        import voice_enroll as ve
        try:
            rows = json.loads(self._req("GET", "/rest/v1/voice_enrollments?select=user_id,label,display_name,enrolled_at&limit=500").decode("utf-8"))
        except Exception:
            rows = []
        return ve.consented_prints(st.load_voiceprint_records(self.data_dir), rows)


def post_whisper(url, local, timeout=900):
    with open(local, "rb") as f:
        data = f.read()
    body, ctype = multipart("file", os.path.basename(local), data, content_type_for(local))
    req = urllib.request.Request(url + "/transcribe", data=body, method="POST", headers={"Content-Type": ctype})
    with live_eye.urlopen(req, timeout=timeout) as res:
        return json.loads(res.read().decode("utf-8"))


def local_whisper(local, model_size, resume_at=0.0, deadline=None, now=time.monotonic):
    """faster-whisper on this machine's CPU. Segments arrive lazily, so the
    pass stops cleanly at `deadline` and says where it reached (done=False,
    resume_at); the next pass starts there with clip_timestamps."""
    from faster_whisper import WhisperModel  # installed by install.sh when the NAS can take it
    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    kw = {"beam_size": 5, "vad_filter": True}
    if resume_at and resume_at > 0:
        kw["clip_timestamps"] = [float(resume_at)]
    segments, info = model.transcribe(local, **kw)
    return consume_segments(segments, info, model_size, resume_at, deadline, now)


def consume_segments(segments, info, model_size, resume_at=0.0, deadline=None, now=time.monotonic):
    """Pure over the segment iterator (the tests feed it fakes)."""
    words, timed, reached = [], [], float(resume_at or 0.0)
    for s in segments:
        t = (getattr(s, "text", "") or "").strip()
        if t:
            words.append(t)
            timed.append({"start": round(float(getattr(s, "start", 0) or 0), 2),
                          "end": round(float(getattr(s, "end", 0) or 0), 2), "text": t})
        reached = float(getattr(s, "end", reached) or reached)
        if deadline is not None and now() >= deadline:
            return {"text": "\n".join(words), "model": model_size, "duration_sec": round(getattr(info, "duration", 0) or 0, 2),
                    "done": False, "resume_at": reached, "resumed_from": float(resume_at or 0.0), "segments": timed}
    return {"text": "\n".join(words), "model": model_size, "duration_sec": round(getattr(info, "duration", 0) or 0, 2),
            "done": True, "resume_at": reached, "resumed_from": float(resume_at or 0.0), "segments": timed}


def health_ok(url, timeout=6):
    try:
        with live_eye.urlopen(url + "/health", timeout=timeout) as res:
            return 200 <= res.status < 300
    except Exception:
        return False


def cpu_rung_installed():
    try:
        import importlib.util
        return importlib.util.find_spec("faster_whisper") is not None
    except Exception:
        return False


def rung_available(env=None, health=health_ok, cpu=cpu_rung_installed):
    """Is any Whisper rung able to answer right now? (Gates the retry of a
    recording that failed while every rung was dark.)"""
    env = env if env is not None else os.environ
    if any(health(u) for u in whisper_urls(env)):
        return True
    return env.get("WHISPER_LOCAL", "1") != "0" and bool(cpu())


def transcribe_ladder(local, env=None, post=post_whisper, local_fn=local_whisper, resume_at=0.0, deadline=None, health=None):
    """Each network rung in order, then this machine's CPU. First words win.
    A network rung transcribes the whole recording in one call; the CPU rung
    may stop at the pass's deadline and return done=False with the second it
    reached, which run_once keeps and resumes from."""
    env = env if env is not None else os.environ
    errors = []
    # A dark rung is skipped after a 6-second /health, never waited on for the
    # 900-second transcription timeout (that would spend the whole pass).
    if health is None:
        health = health_ok if post is post_whisper else (lambda u: True)
    for url in whisper_urls(env):
        if not health(url):
            errors.append(f"{url}: no answer on /health")
            continue
        try:
            out = post(url, local)
            if (out or {}).get("text", "").strip():
                return {**out, "done": True, "resumed_from": 0.0, "rung": rung_name(url),
                        "rung_key": rung_key(url)}
            errors.append(f"{url}: no words")
        except Exception as e:
            errors.append(f"{url}: {e}")
    if env.get("WHISPER_LOCAL", "1") != "0":
        try:
            model = env.get("WHISPER_LOCAL_MODEL", LOCAL_MODEL_DEFAULT)
            try:
                out = local_fn(local, model, resume_at=resume_at, deadline=deadline)
            except TypeError:  # an older local_fn that takes (local, model) only
                out = local_fn(local, model)
            out = out or {}
            if out.get("text", "").strip() or out.get("done") is False or (resume_at or 0) > 0:
                return {**out, "rung": "the NAS CPU", "rung_key": "nas-cpu"}
            errors.append("nas-cpu: no words")
        except Exception as e:
            errors.append(f"nas-cpu: {e}")
    raise RuntimeError("no Whisper rung answered -- " + "; ".join(errors))


if __name__ == "__main__":
    source, url, key = load_live()
    if not (url and key):
        print(json.dumps({"ran": False, "stopped": "no Supabase credential on this NAS"}))
        sys.exit(0)
    live = SupabaseIO(url, key)
    out = {"target": source, "transcribe": run_once(live)}
    if source == "sovereign":
        hurl, hkey = load_hosted()
        if hurl and hkey and hurl != url:
            hosted = SupabaseIO(hurl, hkey)
            out["mirror"] = mirror_once(live.list_lesson_rows, hosted.insert_mirror, live.add_tags)
            out["review"] = sync_reviews_once(live.list_reviewed_rows, hosted.merge_tags, live.add_tags)
            out["published"] = return_published_once(hosted.list_published_rows, live.merge_tags, hosted.add_tags)
            out["progress"] = return_progress_once(hosted.list_progress_rows, live.merge_tags, hosted.add_tags)
        else:
            out["mirror"] = {"skipped": "no hosted credential to mirror to"}
    print(json.dumps(out, indent=2))
