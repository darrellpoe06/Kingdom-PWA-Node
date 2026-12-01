#!/usr/bin/env python3
"""recording-witness: a second, independent transcript of a public recording.

Darrell 2026-12-01, over Dr. Munroe's sermons: "We want verified info." A
recording's captions are one machine's hearing. Before a lesson quotes a
speaker from a recording, a second hearing is made here, on a GitHub runner,
from the audio itself, and each quoted line is checked against both (DR-1712:
a span the machine misheard is told as summary, never quoted).

  python3 scripts/recording-witness.py --item <archive.org id> [--file <name>] \
      [--model small.en] --out out/
  python3 scripts/recording-witness.py --selftest

Writes out/<item>.json ({item, file, model, segments: [[start_seconds, text], ...]})
and out/<item>.txt (one line per segment, prefixed with its m:ss). Reads only
archive.org; writes only its own output folder.
"""

import argparse
import json
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request

AUDIO_EXT = (".mp3", ".mp4", ".m4a", ".ogg", ".wav", ".flac")


def pick_file(files, wanted=None):
    """The file to hear: the one named, else the first original audio/video file."""
    names = [f.get("name", "") for f in files]
    if wanted:
        if wanted not in names:
            raise SystemExit(f"file not in item: {wanted}")
        return wanted
    originals = [
        f["name"]
        for f in files
        if f.get("source") == "original" and f["name"].lower().endswith(AUDIO_EXT)
    ]
    anyaudio = [n for n in names if n.lower().endswith(AUDIO_EXT)]
    pool = originals or anyaudio
    if not pool:
        raise SystemExit("no audio or video file in item")
    return min(pool, key=lambda n: (n.lower().endswith(".ia.mp4"), n))


def clock(sec):
    s = int(max(0, sec))
    h, m, r = s // 3600, (s % 3600) // 60, s % 60
    return f"{h}:{m:02d}:{r:02d}" if h else f"{m}:{r:02d}"


def as_text(segments):
    return "\n".join(f"[{clock(t)}] {x.strip()}" for t, x in segments)


def safe_item(item):
    if not re.match(r"^[A-Za-z0-9._-]{1,120}$", item or ""):
        raise SystemExit(f"not an archive.org identifier: {item!r}")
    return item


def selftest():
    files = [
        {"name": "a.ia.mp4", "source": "derivative"},
        {"name": "Talk (360p).mp4", "source": "original"},
        {"name": "Talk (English_ASR).srt", "source": "original"},
    ]
    assert pick_file(files) == "Talk (360p).mp4"
    assert pick_file(files, "a.ia.mp4") == "a.ia.mp4"
    try:
        pick_file([{"name": "x.srt"}])
        raise AssertionError("a file list with no audio must be refused")
    except SystemExit:
        pass
    assert clock(65) == "1:05" and clock(3725) == "1:02:05"
    assert as_text([[0, " Hi "], [61.4, "there"]]) == "[0:00] Hi\n[1:01] there"
    for bad in ("../etc", "a b", "", "x;rm"):
        try:
            safe_item(bad)
            raise AssertionError(f"identifier accepted: {bad!r}")
        except SystemExit:
            pass
    print("recording-witness selftest: OK")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--item")
    ap.add_argument("--file")
    ap.add_argument("--model", default="small.en")
    ap.add_argument("--out", default="out")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        return selftest()
    item = safe_item(a.item)
    os.makedirs(a.out, exist_ok=True)
    meta = json.load(
        urllib.request.urlopen(f"https://archive.org/metadata/{item}", timeout=60)
    )
    name = pick_file(meta.get("files", []), a.file)
    url = f"https://archive.org/download/{item}/{urllib.parse.quote(name)}"
    media = os.path.join(a.out, "media")
    wav = os.path.join(a.out, "audio.wav")
    subprocess.run(
        ["curl", "-sSfL", "--max-time", "1200", "-o", media, url], check=True
    )
    subprocess.run(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-i",
            media,
            "-ac",
            "1",
            "-ar",
            "16000",
            wav,
        ],
        check=True,
    )
    os.remove(media)
    from faster_whisper import WhisperModel  # installed by the workflow

    model = WhisperModel(a.model, device="cpu", compute_type="int8")
    segs, info = model.transcribe(wav, language="en", beam_size=5, vad_filter=True)
    segments = [[round(s.start, 2), s.text.strip()] for s in segs]
    os.remove(wav)
    rec = {
        "item": item,
        "file": name,
        "url": url,
        "model": a.model,
        "duration": round(info.duration, 1),
        "segments": segments,
    }
    with open(os.path.join(a.out, item + ".json"), "w") as f:
        json.dump(rec, f, ensure_ascii=False, indent=1)
    with open(os.path.join(a.out, item + ".txt"), "w") as f:
        f.write(as_text(segments) + "\n")
    print(f"heard {name}: {len(segments)} segments, {info.duration:.0f} s of audio")


if __name__ == "__main__":
    sys.exit(main())
