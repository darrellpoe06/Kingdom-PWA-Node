#!/usr/bin/env python3
"""service_views_sync -- every service shows how many people watched it (DR-2446).

WHY (2026-12-27). Darrell asked for the YouTube views on our own messages. The app
has shown them, and sorted by them, since 0063, but the only thing that filled them
was the channel's public feed (video-stats.yml), which carries the newest few videos
and answers 503 about half the time. 39 of 939 services had a number.

THE ROAD is stream_length_sync.py's: the NAS's own yt-dlp reads each video's page
from the house's address, and the row lands in sermon_video_stats on the database
the app reads. The feed keeps running beside it; whichever read last is the number.

HOW OFTEN. New services move, old ones hardly do: under two weeks old, twice a day;
under three months, weekly; older, monthly. A service never read comes first, newest
first. BUDGET (DR-0248): --chunk videos and --time-budget seconds a cycle, a second
between requests; the services-sync runner owns the lock and the outer timeout.

TRUTHFUL-OR-ABSENT (DR-0076): a count YouTube does not give is not written, and never
as zero. Hidden likes leave the last known likes alone. A video YouTube no longer
serves keeps its last count and is named in --unreadable.

  python3 service_views_sync.py [--commit] [--selftest]
"""

import argparse
import json
import subprocess
import sys
import time
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

RUN_EVENTS = HERE / "events" / "events.jsonl"
STAMP = "%Y-%m-%dT%H:%M:%SZ"


# --- pure logic (gated by --selftest) -----------------------------------------


def parse_view_lines(stdout):
    """'id<TAB>views<TAB>likes' lines -> {id: {views, likes|None}}. No views, no row."""
    out = {}
    for line in (stdout or "").splitlines():
        parts = line.strip().split("\t")
        if len(parts) != 3 or not parts[0] or not parts[1].isdigit():
            continue
        out[parts[0]] = {
            "views": int(parts[1]),
            "likes": int(parts[2]) if parts[2].isdigit() else None,
        }
    return out


def every(service_date, now):
    """How long a count stands before it is read again."""
    try:
        age = now - datetime.strptime(str(service_date)[:10], "%Y-%m-%d").replace(
            tzinfo=timezone.utc
        )
    except (TypeError, ValueError):
        return timedelta(days=30)
    if age < timedelta(days=14):
        return timedelta(hours=12)
    return timedelta(days=7) if age < timedelta(days=90) else timedelta(days=30)


def parse_at(text):
    """The database answers in UTC. Read to the second: the house's older Python refuses its trimmed fractions."""
    try:
        return datetime.strptime(str(text)[:19], "%Y-%m-%dT%H:%M:%S").replace(
            tzinfo=timezone.utc
        )
    except (TypeError, ValueError):
        return None


def plan(services, read_at, unreadable, chunk, now, missed=None):
    """(ids to read this cycle, how many are due). Never read first, newest service first; then the most overdue.
    A video that did not answer waits a day, so a few silent ones cannot hold the front of the line."""
    waiting = {
        v
        for v, at in (missed or {}).items()
        if (parse_at(at) or now - timedelta(days=9)) > now - timedelta(days=1)
    }
    never, stale, seen = [], [], set()
    for s in sorted(
        services, key=lambda r: str(r.get("service_date") or ""), reverse=True
    ):
        vid = s.get("video_id")
        if not vid or vid in seen or vid in unreadable or vid in waiting:
            continue
        seen.add(vid)
        last = parse_at(read_at.get(vid))
        if last is None:
            never.append(vid)
        else:
            over = now - last - every(s.get("service_date"), now)
            if over >= timedelta(0):
                stale.append((over, vid))
    due = never + [v for _, v in sorted(stale, key=lambda x: x[0], reverse=True)]
    return due[:chunk], len(due)


def row_for(inst, vid, reading, at):
    row = {
        "instance_id": inst,
        "video_id": vid,
        "yt_views": reading["views"],
        "source": "youtube",
        "fetched_at": at,
    }
    if reading.get("likes") is not None:
        row["yt_likes"] = reading["likes"]
    return row


def ytdlp_args(video_ids):
    return [
        "--skip-download",
        "--no-warnings",
        "--ignore-errors",
        "--ignore-no-formats-error",
        "--sleep-requests",
        "1",
        "--print",
        "%(id)s\t%(view_count)s\t%(like_count)s",
    ] + [f"https://www.youtube.com/watch?v={v}" for v in video_ids]


# --- the read and the write ----------------------------------------------------


def fetch_views(video_ids, budget_s, commands=None):
    """One yt-dlp call over the chunk -> (readings, gone). A run cut off by the budget keeps what it had read."""
    from choir_dates_sync import gone_from_stderr, ytdlp_commands

    text = lambda b: b.decode("utf-8", "replace") if isinstance(b, bytes) else (b or "")
    said = []
    for cmd in commands or ytdlp_commands():
        try:
            r = subprocess.run(
                cmd + ytdlp_args(video_ids),
                check=False,
                capture_output=True,
                text=True,
                timeout=budget_s,
            )
            out, err, rc = r.stdout or "", r.stderr or "", r.returncode
        except FileNotFoundError:
            continue
        except subprocess.TimeoutExpired as e:
            return parse_view_lines(text(e.stdout)), gone_from_stderr(text(e.stderr))
        got, gone = parse_view_lines(out), gone_from_stderr(err)
        if got or gone or rc == 0:
            return got, gone
        said.append(
            f"{cmd[0]} exit {rc}: "
            + (" | ".join(err.strip().splitlines()[-2:])[:200] or "(no stderr)")
        )
    raise RuntimeError(
        "yt-dlp ran but printed nothing -- " + "; ".join(said)
        if said
        else "yt-dlp not available"
    )


def upsert(url, key, rows):
    """Rows of one shape at a time: PostgREST fills a column missing from one row of a batch with its default."""
    for shape in ({"yt_likes"}, set()):
        batch = [r for r in rows if ({"yt_likes"} & set(r)) == shape]
        if not batch:
            continue
        req = urllib.request.Request(
            url + "/rest/v1/sermon_video_stats?on_conflict=instance_id,video_id",
            data=json.dumps(batch).encode(),
            method="POST",
            headers={
                "apikey": key,
                "Authorization": f"Bearer {key}",
                "Content-Type": "application/json",
                "Prefer": "resolution=merge-duplicates,return=minimal",
            },
        )
        with urllib.request.urlopen(req, timeout=30) as r:
            r.read()


def emit(ok, processed, note):
    RUN_EVENTS.parent.mkdir(parents=True, exist_ok=True)
    with RUN_EVENTS.open("a") as ev:
        ev.write(
            json.dumps(
                {
                    "at": datetime.now(timezone.utc).isoformat(),
                    "script": "service_views_sync",
                    "ok": ok,
                    "processed": processed,
                    "note": note,
                }
            )
            + "\n"
        )


def selftest():
    import os
    import tempfile
    from http.server import BaseHTTPRequestHandler, HTTPServer
    from threading import Thread

    checks = []
    got = parse_view_lines("a1\t1204\t37\nb2\t88\tNA\nc3\tNA\t5\nd4\t0\t0\nnoise\n")
    checks.append(
        (
            "a count is read, with likes only when YouTube gives them",
            got.get("a1") == {"views": 1204, "likes": 37}
            and got.get("b2") == {"views": 88, "likes": None},
        )
    )
    checks.append(
        (
            "no count is no row, and a real zero is kept",
            "c3" not in got and got.get("d4") == {"views": 0, "likes": 0},
        )
    )
    now = datetime(2026, 12, 27, 12, tzinfo=timezone.utc)
    ago = lambda **k: (now - timedelta(**k)).strftime(STAMP)
    rows = [
        {"video_id": "old", "service_date": "2024-01-07"},
        {"video_id": "wed", "service_date": "2026-12-23"},
        {"video_id": "fall", "service_date": "2026-11-01"},
        {"video_id": "new", "service_date": "2026-12-20"},
        {"video_id": "gone", "service_date": "2026-12-20"},
        {"video_id": None, "service_date": "2026-12-20"},
        {"video_id": "never", "service_date": "2023-05-07"},
        {"video_id": "wed", "service_date": "2026-12-23"},
    ]
    seen = {
        "old": ago(days=29),
        "wed": ago(hours=13),
        "fall": ago(days=8),
        "new": ago(hours=2),
    }
    checks.append(
        (
            "never read first, then the most overdue; a fresh count and a gone video wait",
            plan(rows, seen, {"gone": "x"}, 10, now) == (["never", "fall", "wed"], 3),
        )
    )
    checks.append(
        (
            "a stamp with a trimmed fraction is still read, never taken for never",
            parse_at("2026-12-27T14:01:02.12345+00:00")
            == datetime(2026, 12, 27, 14, 1, 2, tzinfo=timezone.utc)
            and parse_at(None) is None,
        )
    )
    checks.append(
        ("a cycle keeps its budget", plan(rows, seen, {}, 1, now)[0] == ["gone"])
    )
    checks.append(
        (
            "a video that did not answer waits a day, then is asked again",
            plan(rows, seen, {"gone": "x"}, 1, now, {"never": ago(hours=3)})[0]
            == ["fall"]
            and plan(rows, seen, {"gone": "x"}, 1, now, {"never": ago(hours=25)})[0]
            == ["never"],
        )
    )
    checks.append(
        (
            "an unreadable date is monthly, not constant",
            every(None, now) == timedelta(days=30),
        )
    )
    checks.append(
        (
            "hidden likes are left out, never written as zero",
            "yt_likes" not in row_for("i", "b2", got["b2"], "T"),
        )
    )
    sent = []

    class H(BaseHTTPRequestHandler):
        def do_POST(self):
            sent.append(
                (
                    self.path,
                    self.headers["Prefer"],
                    json.loads(self.rfile.read(int(self.headers["Content-Length"]))),
                )
            )
            self.send_response(201)
            self.end_headers()

        def log_message(self, *a):
            pass

    srv = HTTPServer(("127.0.0.1", 0), H)
    Thread(target=srv.serve_forever, daemon=True).start()
    upsert(
        f"http://127.0.0.1:{srv.server_port}",
        "k",
        [row_for("i", v, got[v], "T") for v in ("a1", "b2", "d4")],
    )
    srv.shutdown()
    checks.append(
        (
            "rows with and without likes go separately, merged on the video",
            [[r["video_id"] for r in b] for _, _, b in sent] == [["a1", "d4"], ["b2"]]
            and all(
                "on_conflict=instance_id,video_id" in p and "merge-duplicates" in h
                for p, h, _ in sent
            ),
        )
    )
    with tempfile.TemporaryDirectory() as td:

        def fake(name, body):
            p = os.path.join(td, name)
            with open(p, "w") as fh:
                fh.write("#!/bin/sh\n" + body)
            os.chmod(p, 0o755)
            return [[p]]

        checks.append(
            (
                "an answering yt-dlp gives the count",
                fetch_views(["a1"], 30, fake("ok", "printf 'a1\\t12\\t3\\n'\n"))
                == ({"a1": {"views": 12, "likes": 3}}, {}),
            )
        )
        checks.append(
            (
                "a gone video is an answer, not a failure",
                fetch_views(
                    ["g1"],
                    30,
                    fake(
                        "gone",
                        "echo 'ERROR: [youtube] g1: Video unavailable' >&2\nexit 1\n",
                    ),
                )
                == ({}, {"g1": "Video unavailable"}),
            )
        )
        try:
            fetch_views(
                ["a1"],
                30,
                fake(
                    "no",
                    "echo 'ERROR: [youtube] a1: Sign in to confirm you are not a bot' >&2\nexit 1\n",
                ),
            )
            msg = ""
        except RuntimeError as e:
            msg = str(e)
        checks.append(("a refusal is named in YouTube's own words", "not a bot" in msg))
    for name, passed in checks:
        print(("PASS" if passed else "FAIL"), "-", name)
    return 0 if all(p for _, p in checks) else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--slug", default="colg")
    ap.add_argument("--secrets", default="/volume1/PoeTech/secrets/supabase.json")
    ap.add_argument("--chunk", type=int, default=20)
    ap.add_argument("--time-budget", type=int, default=150)
    ap.add_argument("--commit", action="store_true")
    ap.add_argument(
        "--unreadable", default=str(HERE / "state" / "views-unreadable.json")
    )
    ap.add_argument("--missed", default=str(HERE / "state" / "views-missed.json"))
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        return selftest()

    from stream_length_sync import load_json, save_json
    from youtube_load import _req, load_secrets, resolve_instance

    url, key = load_secrets(a.secrets)
    inst = resolve_instance(url, key, a.slug) if url and key else None
    if not inst:
        why = f"no instance {a.slug}" if url and key else "no credentials"
        print(f"service-views: {why}", file=sys.stderr)
        emit(False, 0, why)
        return 1

    def every_row(table, select):
        out = []
        while True:  # PostgREST answers at most 1000 at a time
            page = (
                _req(
                    url,
                    key,
                    "GET",
                    table,
                    params={
                        "instance_id": f"eq.{inst}",
                        "video_id": "not.is.null",
                        "select": select,
                        "order": "id",
                        "limit": "1000",
                        "offset": str(len(out)),
                    },
                )
                or []
            )
            out += page
            if len(page) < 1000:
                return out

    services = every_row("choir_sermons", "id,video_id,service_date")
    read_at = {
        r["video_id"]: r.get("fetched_at")
        for r in every_row("sermon_video_stats", "id,video_id,fetched_at")
    }
    unreadable = load_json(a.unreadable)
    missed = load_json(a.missed)
    now = datetime.now(timezone.utc)
    ids, due = plan(services, read_at, unreadable, a.chunk, now, missed)
    if not ids:
        print(
            f"service-views: every count is current ({len(read_at)} services counted, {len(unreadable)} gone from YouTube)."
        )
        emit(True, 0, "current")
        return 0
    t0 = time.monotonic()
    try:
        got, gone = fetch_views(ids, a.time_budget)
    except RuntimeError as e:
        print(f"service-views: {e}", file=sys.stderr)
        emit(False, 0, str(e)[:200])
        return 1
    if a.commit:
        upsert(
            url,
            key,
            [row_for(inst, v, got[v], now.strftime(STAMP)) for v in ids if v in got],
        )
        if gone:
            unreadable.update(gone)
            save_json(a.unreadable, unreadable)
        silent = {v: now.strftime(STAMP) for v in ids if v not in got and v not in gone}
        kept = {
            v: at
            for v, at in missed.items()
            if v not in got and v not in gone and v not in silent
        }
        if silent or kept != missed:
            save_json(a.missed, {**kept, **silent})
    note = (
        f"{len(got)} read{'' if a.commit else ' (dry run)'}, {len(gone)} gone, {len(ids) - len(got) - len(gone)} unanswered, "
        f"{due - len(got) - len(gone)} still due, {time.monotonic() - t0:.0f}s"
    )
    print("service-views: " + note)
    ok = bool(got) or bool(gone)
    emit(ok, len(got), note)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
