#!/usr/bin/env python3
"""What the record shows about what they said, and what a believer needs before walking in.

Darrell, 2026-12-24: "we're saying literally what the people said, what we know from reality and
time and history... and what the word actually says, and the word settles everything"; "we're not
trying to make it seem like they're not telling us the truth just because we couldn't find a
source"; "We definitely want two things to settle it"; and "so they can have breadcrumbs and they
can understand what bread they're going to walk into and know what to walk into before they get
there" (DR-2346).

look -> find -> known: each major point is looked up in the libraries and records (the research
road's own finder, no model in it), and what a source says is told only from words that source
holds. A point nobody could find is OUR search coming up short, and says nothing about the person.

before(): the signs, what to do, and the choice a follower of the Word will face there.
"""

import os
import re
import sys

import lesson_staged as st

sys.path.insert(
    0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "nas-research")
)
import research_sources as rs

FIND = rs.find  # the tests put their own here; None looks nothing up
STANDS = ("bears it out", "adds to it", "tells it differently")
NOT_FOUND = "we did not find it"
PER_POINT = 4
SOURCE_CHARS = 900
LOOK_SECONDS = 420  # with less time than this left, the people's part is finished first
# Words that put a person down for what WE could not find. None may stand in this part.
SLIGHT = re.compile(
    r"\b(?:debunk\w*|unverified|unproven|unsubstantiated|unsupported|baseless|so-called|myth|conspiracy|misinformation|"
    r"disinformation|liar|lied|lying|false claims?|no evidence|lacks? evidence|cannot be verified|could not be verified|"
    r"merely claims?|alleges?|allegedly|is wrong|was wrong|are wrong|mistaken|exaggerat\w*)\b",
    re.IGNORECASE,
)
LINK = re.compile(r"https://[^\s)\"'<>\]]+")
# A shop or a social page is no record of anything (DR-2596): one point had been "borne out" by a listing for a shirt.
NO_RECORD = (
    "ebay.com",
    "etsy.com",
    "amazon.com",
    "walmart.com",
    "redbubble.com",
    "pinterest.com",
    "linkedin.com",
    "quora.com",
    "reddit.com",
    "threads.net",
)
SAYS_AGAIN = (
    0.6  # this much of what is "known" in the point's own words tells a reader nothing
)
# Where they spoke, not a source they named.
STAGES = (
    "youtube.com",
    "youtu.be",
    "instagram.com",
    "tiktok.com",
    "facebook.com",
    "fb.watch",
    "x.com",
    "twitter.com",
)


def _words(text):
    small = "that this with from they their them then than have been were what when where which would could should must only".split()
    return {
        re.sub(r"(?:ments?|ations?|ings?|ed|es|s|ly)$", "", w)
        for w in re.findall(r"[a-z]{4,}", str(text or "").lower())
        if w not in small
    }


def says_again(known, point):
    """Is what the record is said to show only the person's own sentence, said back (DR-2596)?"""
    k = _words(known)
    own = _words("{} {}".format(point.get("point"), point.get("detail")))
    return bool(k) and len(k & own) / len(k) >= SAYS_AGAIN


def is_record(source):
    host = rs.site(source.get("url"))
    return not any(host == h or host.endswith("." + h) for h in NO_RECORD + STAGES)


def they_named(source):
    """The links inside what they said, other than the place they said it."""
    return [
        u.rstrip(".,;")
        for u in dict.fromkeys(LINK.findall(source or ""))
        if not any(rs.site(u) == h or rs.site(u).endswith("." + h) for h in STAGES)
    ][:3]


def look_prompt(title, points):
    told = "\n".join(
        "{}. {}: {} {}".format(i, p["name"], p["point"], p["detail"])
        for i, p in enumerate(points, 1)
    )
    return (
        f"TASK: WHAT TO LOOK UP, for the lesson '{title}'.\n\nWHAT THEY SAID\n{told}\n\n"
        "For EACH numbered point give 3 to 7 plain words to search a library, a law book or a records office for: the trade or "
        "the subject, and the exact thing said about it. If they named a law, an agency, a study or a book, use its name. For a "
        "point that is only their own life, their own family or their own feeling, give an empty string: that is theirs, and is "
        f'not looked up.\nReturn ONE JSON object: {{"look": ["...", "..."]}} with exactly {len(points)} in the same order.'
    )


def read_look(obj, n):
    rows = obj.get("look") if isinstance(obj, dict) else None
    if not isinstance(rows, list) or len(rows) != n:
        return None, [f"return exactly {n} searches in the list named look"]
    return [" ".join(str(r or "").split()[:9]) for r in rows], []


def known_prompt(title, point, found):
    return (
        f"TASK: WHAT THE RECORD SHOWS, for the lesson '{title}'.\n\nWHAT WAS SAID\n{point['name']}: {point['point']} {point['detail']}\n\n"
        + st._studied("THE SOURCES", rs.as_read(found))
        + "\n\nTell in 25 to 80 plain words what these sources show about that point, for a reader new to the subject. Name who is "
        "speaking (the court, the agency, the study, the paper), and say so where a source is speaking for itself or stands to "
        "gain. Use only the sources, state no figure they do not give, and use no quotation mark in 'known'. The person has lived "
        "this and is believed: never say or hint that they are wrong or unproven. If the sources say otherwise, tell plainly what "
        "they say and leave both standing.\n- 'stands': 'bears it out', 'adds to it' or 'tells it differently'; 'not here' when "
        "the sources are not about this point.\n- 'from': each source you used, with 'n' its number and 'quote' 5 to 25 words "
        'copied exactly from it.\nReturn ONE JSON object: {"stands": "...", "known": "...", "from": [{"n": 1, "quote": "..."}]}.'
    )


def read_known(obj, found, figures, plain):
    """({} when the sources were not about it, else what is known; the faults worth asking again for)."""
    if not isinstance(obj, dict):
        return None, ["the reply is not an object"]
    stands = str(obj.get("stands") or "").strip().lower()
    if stands == "not here":
        return {}, []
    used = {}
    for c in obj.get("from") or []:
        n = c.get("n") if isinstance(c, dict) else None
        if (
            isinstance(n, int)
            and 1 <= n <= len(found)
            and rs.holds(found[n - 1], c.get("quote"))
        ):
            used.setdefault(n, found[n - 1])
    known, faults = plain(obj.get("known")), []
    if stands not in STANDS:
        faults.append("stands must be one of the choices given")
    if not used:
        faults.append(
            "no quote was found in its source; copy the words exactly as they are there"
        )
    if not 15 <= len(known.split()) <= 110:
        faults.append(f"known holds {len(known.split())} words; 25 to 80")
    faults += slights(known)
    held = " ".join(
        s["title"] + " " + s["words"] + " " + s["when"] for s in used.values()
    )
    faults += [
        f"a figure those sources do not give: {f}" for f in figures(known, held)[:2]
    ]
    if faults:
        return None, faults
    return {
        "stands": stands,
        "known": known,
        "settled": rs.settles(list(used.values())),
        "from": [
            {k: s[k] for k in ("title", "url", "by", "kind")} for s in used.values()
        ],
    }, []


def slights(text):
    m = SLIGHT.search(text or "")
    return ["it puts the person down: " + m.group(0)] if m else []


def look_up(run, title, points, source, figures, plain, find=None):
    """Give each point its 'real'. Returns how many were looked up, and whether the looking was done."""
    find = find or FIND
    if find is None or run.end - run.clock() < LOOK_SECONDS:
        return 0, False
    asks = run.part(
        "look",
        look_prompt(title, points),
        None,
        as_json=True,
        predict=500,
        read=lambda o: read_look(o, len(points)),
    )
    if not asks:
        return 0, False
    named, answered, n = they_named(source), False, 0
    for i, (p, ask) in enumerate(zip(points, asks), 1):
        if not ask:
            continue
        if run.end - run.clock() < LOOK_SECONDS:
            return n, False  # what is written stands; the rest is looked up next time
        got = find(ask, named=named)
        answered = answered or any(d["gave"] for d in got["doors"])
        found = [
            dict(s, words=s["words"][:SOURCE_CHARS])
            for s in got["found"]
            if s.get("kind") == "named" or is_record(s)
        ][:PER_POINT]
        n += 1
        real = (
            run.part(
                f"known-{i}",
                known_prompt(title, p, found),
                None,
                as_json=True,
                predict=500,
                read=lambda o, f=found: read_known(o, f, figures, plain),
            )
            if found
            else None
        )
        # The point said back is not a record of it: that is our search coming up short.
        if real and says_again(real["known"], p):
            real = {}
        # What could not be found is said as ours. A part that failed its checks is left out, never patched.
        if real:
            p["real"] = real
        elif real == {} or not found:
            p["real"] = {"stands": NOT_FOUND}
    if not answered:
        for p in points:
            p.pop("real", None)
    return n, answered


def told(point):
    """What the record shows, for the part that reads the Word over it."""
    r = point.get("real") or {}
    return (
        " THE RECORD ({}): {}".format(r["stands"], r["known"]) if r.get("known") else ""
    )


def before_prompt(title, points, works, rules, steer):
    said = "\n".join(
        "- {}: {} {}{}".format(p["name"], p["point"], p["detail"], told(p))
        for p in points
    )
    return (
        f"TASK: BEFORE YOU WALK IN, for the lesson '{title}'.\n\nROW RULES\n{rules}\n\nHOW IT WORKS\n{works.get('how', '')}\n"
        f"{works.get('crooked', '')}\n{works.get('straight', '')}\n\nWHAT THEY SAID\n{said}\n\n"
        "Someone who follows the Word is about to deal with this for the first time: as a worker, a customer, an owner or a "
        "neighbor. Tell them what to know before they get there:\n"
        "- 'signs': 2 to 4 things to notice early that show what they are walking into, 6 to 25 words each.\n"
        "- 'do': 2 to 4 plain steps: what to ask, what to get in writing, when to walk away, 5 to 25 words each.\n"
        "- 'choice': the choice this work will put in front of a believer, and what is at stake in it, 20 to 80 words.\n"
        "- 'word': what the Word says to do there, 25 to 110 words, with one or two verse tags written [[Book Chapter:Verse]] as "
        "their own sentences. The Word settles it.\n"
        "- 'young': the heart of it for a child of eight, 8 to 40 words, no hard words.\n"
        f"State no figure they did not give. Use no quotation mark.\n{steer}"
        'Return ONE JSON object: {"signs": [], "do": [], "choice": "...", "word": "...", "young": "..."}.'
    )


def read_before(obj, source, corpus, figures, plain):
    if not isinstance(obj, dict):
        return None, ["the reply is not an object"]
    out, faults = {}, []
    for key, hi in (("signs", 32), ("do", 32)):
        rows = [plain(r) for r in obj.get(key) or [] if str(r or "").strip()][:4]
        if len(rows) < 2 or any(not 3 <= len(r.split()) <= hi for r in rows):
            faults.append(f"{key} must hold 2 to 4 short lines")
        out[key] = rows
    for key, lo, hi in (("choice", 15, 100), ("young", 6, 45)):
        out[key] = plain(obj.get(key))
        if not lo <= len(out[key].split()) <= hi:
            faults.append(f"{key} holds {len(out[key].split())} words; {lo} to {hi}")
    word = str(obj.get("word") or "").strip()
    faults += st.text_problems(word, lo=20, hi=140, tags=1, corpus=corpus)
    out["word"] = word
    whole = " ".join(out["signs"] + out["do"] + [out["choice"], out["young"]])
    faults += [f"a figure they did not give: {f}" for f in figures(whole, source)[:2]]
    return (None if faults else out), faults


def problems(record, source, verse_problems, corpus):
    """The gate for this part: what would make it untrue, or unkind to the one who spoke."""
    p = []
    for who in record.get("people") or []:
        for s in who.get("said") or []:
            r = s.get("real")
            if r is None:
                continue
            tag = "{}: {}".format(who["name"], s["point"][:40])
            if r.get("stands") == NOT_FOUND:
                if set(r) != {"stands"}:
                    p.append("what we did not find says more than that, " + tag)
                continue
            if r.get("stands") not in STANDS or not r.get("known"):
                p.append("what the record shows is not complete, " + tag)
            if not r.get("from") or any(
                not str(f.get("url")).startswith("https://") for f in r["from"]
            ):
                p.append("what the record shows names no source, " + tag)
            if (
                r.get("settled")
                and len({rs.site(f["url"]) for f in r["from"] if f["kind"] != "named"})
                < 2
            ):
                p.append("called settled on fewer than two sources, " + tag)
            p += [x + ", " + tag for x in slights(r.get("known"))]
    b = record.get("before")
    if b:
        p += verse_problems(b.get("word", ""), corpus, "before you walk in")
    return p


def weight(record):
    """What this part adds to a reader, for choosing the better of two tellings."""
    said = [s for w in record.get("people") or [] for s in w.get("said") or []]
    real = [s["real"] for s in said if s.get("real")]
    return (
        2 * sum(1 for r in real if r.get("from"))
        + sum(1 for r in real if r.get("settled"))
        + (4 if record.get("before") else 0)
    )
