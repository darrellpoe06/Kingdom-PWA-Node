#!/usr/bin/env python3
"""The house picks up the family's twelve voices from its own private shelf (DR-2624).

What a voice IS never goes in the public repository (DR-2539). The files wait in house_files, which only this
house's own key can read, and each is checked before it is kept: a name we know, the right size, its own
fingerprint. Anything wrong is named and left alone; a voice already here and right is not fetched again.

    python3 get_voices.py            # one pass
    python3 get_voices.py --selftest # no network
"""

import base64
import hashlib
import json
import os
import sys
import tempfile
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "nas-supabase"))
VOICES = (
    "michael",
    "james",
    "joseph",
    "bo",
    "isaac",
    "nancy",
    "elaine",
    "sharon",
    "cheryl",
    "jeanette",
    "lynette",
    "anice",
)
FOLDER = os.environ.get("VOICE_FAMILY_VOICES", "/volume1/PoeTech/voice-maker/voices")
SECRETS = os.environ.get(
    "BRIDGE_PUBLISH_SECRETS", "/volume1/PoeTech/secrets/supabase.json"
)
MAGIC = b"\x93NUMPY"
MOST = 8192


def shelf(url, key, timeout=30):
    req = urllib.request.Request(
        url + "/rest/v1/house_files?select=name,sha256,body&name=like.voice/*",
        headers={"apikey": key, "Authorization": "Bearer " + key},
    )
    with urllib.request.urlopen(req, timeout=timeout) as res:
        return json.loads(res.read().decode("utf-8") or "[]")


def good(row):
    """(voice, bytes) of a row that is what it says it is; (None, why) otherwise. Pure."""
    name = str(row.get("name") or "")
    voice = (
        name[len("voice/") : -len(".npy")]
        if name.startswith("voice/") and name.endswith(".npy")
        else ""
    )
    if voice not in VOICES:
        return None, "a name that is not one of the twelve"
    try:
        body = base64.b64decode(row.get("body") or "", validate=True)
    except (ValueError, TypeError):
        return None, voice + " did not read"
    if not body.startswith(MAGIC) or len(body) > MOST:
        return None, voice + " is not a voice file"
    if hashlib.sha256(body).hexdigest() != row.get("sha256"):
        return None, voice + " does not match its fingerprint"
    return voice, body


def keep(rows, folder):
    """Write each good voice that is not already here. Returns (new, here, problems)."""
    new, problems = 0, []
    os.makedirs(folder, exist_ok=True)
    for row in rows:
        voice, body = good(row)
        if voice is None:
            problems.append(body)
            continue
        path = os.path.join(folder, voice + ".npy")
        if os.path.isfile(path):
            with open(path, "rb") as fh:
                if fh.read() == body:
                    continue
        with open(path + ".part", "wb") as fh:
            fh.write(body)
        os.replace(path + ".part", path)
        new += 1
    here = sum(os.path.isfile(os.path.join(folder, v + ".npy")) for v in VOICES)
    return new, here, problems


def selftest():
    body = MAGIC + b"x" * 800
    row = {
        "name": "voice/nancy.npy",
        "sha256": hashlib.sha256(body).hexdigest(),
        "body": base64.b64encode(body).decode(),
    }
    with tempfile.TemporaryDirectory() as d:
        assert keep([row], d) == (1, 1, []), "a good voice is kept"
        assert keep([row], d) == (0, 1, []), "and not written twice"
        for wrong in (
            {"name": "voice/../x.npy"},
            {"name": "voice/stranger.npy"},
            {"sha256": "0" * 64},
            {"body": "!!"},
            {"body": base64.b64encode(b"hello").decode()},
        ):
            new, here, problems = keep([dict(row, **wrong)], d)
            assert (new, here, len(problems)) == (0, 1, 1), wrong
        assert sorted(os.listdir(d)) == ["nancy.npy"], "nothing else is left behind"
    print("get_voices selftest: PASS")


def main():
    if "--selftest" in sys.argv:
        selftest()
        return
    from sovereign_target import resolve_target

    # The shelf is looked for in the house's own database first, then in the private online one this box already has a key to.
    shelves = [
        resolve_target(SECRETS),
        resolve_target(SECRETS, armed_path="/nonexistent"),
    ]
    asked = []
    for _source, url, key in shelves:
        if not (url and key) or url in asked:
            continue
        asked.append(url)
        try:
            new, here, problems = keep(shelf(url, key), FOLDER)
        except (
            OSError,
            ValueError,
            KeyError,
        ) as e:  # tried again next cycle; the reason is said, never the key
            print(f"  voices: shelf {len(asked)} did not answer ({type(e).__name__})")
            continue
        wrong = "; " + "; ".join(problems) if problems else ""
        print(f"  voices: shelf {len(asked)}: {new} new, {here} of 12 here{wrong}")
        if here == len(VOICES):
            return
    if not asked:
        print("  voices: no database key on this box; nothing fetched")


if __name__ == "__main__":
    main()
