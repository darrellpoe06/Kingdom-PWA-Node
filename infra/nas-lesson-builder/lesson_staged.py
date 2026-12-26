#!/usr/bin/env python3
"""
lesson_staged.py -- the house's own model writes a lesson IN PARTS (DR-1893).

Darrell 2026-12-15: "make the tower write lessons first, not Claude" and "Test
and iterate development until we no longer need an AI".

WHY IN PARTS. Measured 2026-12-15 on the LEFT tower (a 14B model, 12 GB card):
one call cannot carry a lesson in or out. A lesson's prompt is 113,000 to
159,000 characters and the reply about 100,000; the tower read 12,290 tokens of
it, lost the instructions and returned an object holding only `verses`. And a
window wider than 8,192 tokens spills off the card: at 12,288 the prompt is
read at 158 tokens a second instead of 2,174.

So the lesson is written as a sequence of small calls, each inside one
8,192-token window, and JOINED HERE IN CODE into the same object every other
writer returns. The gates in lesson_gates.py judge it unchanged.

WHAT CODE DOES, SO THE MODEL DOES NOT:
- Scripture. The model never types a verse. It writes a tag, [[John 3:16]],
  and render() puts the King James words from the repository's own corpus
  there with the reference after them. A tag the corpus does not hold takes
  its sentence out with it.
- The title line, each band's opening sentence, the headings, the numbering,
  the slug, the anchor references, the decision-record summary, the closing
  line, and the verses under TALK ABOUT IT TOGETHER.
- The join itself (assemble), and which verses each part may read.

EVERY PART IS CHECKED, RETRIED ONCE, AND NAMED. A part that still fails its
check after one more try is kept as written, listed by name in the report,
and judged by the gates like anything else. A part that returned nothing
usable is listed as missing and no lesson is assembled at all. Nothing here
decides a lesson passed: that is the gates' word alone.

A report carries names, counts and seconds. It never carries a part's words
(DR-0669: never a body).
"""

import json
import math
import os
import re
import time

import lesson_gates as gates
import lesson_king as king
import lesson_staged_mend as mend
import lesson_writer as lw

# THE WINDOW (measured 2026-12-15, LEFT tower, RTX 4070 12 GB, 14B Q4 model):
#   num_ctx  8192 -> 10.28 GB, all of it on the card; 2,174 tokens/s in, 42.7 out
#   num_ctx 12288 -> 11.61 GB, 1.15 GB off the card;    158 tokens/s in, 28.1 out
#   num_ctx 16384 -> 12.42 GB, 1.91 GB off the card;    130 tokens/s in, 21.0 out
STAGED_NUM_CTX = 8192
STAGED_TEMPERATURE = 0.4
# A whole lesson's parts, wall clock. A run that reaches it stops and says
# which part it reached (the budget brake; the tower's lock is the other).
STAGED_SECONDS = 2100
PART_SECONDS = 300
# Characters per token, on the careful side (measured 4.5 on plain English).
CHARS_PER_TOKEN = 3.6
# A prompt read at more characters per token than this was cut by the window.
TRUNCATED_CHARS_PER_TOKEN = 6.5
CHUNK_CHARS = 8000
MAX_CHUNKS = 24
NOTE_CHARS = 1400
# SIX MOVEMENTS AT MOST (DR-1924). The child's telling must be at least half the
# adult lesson's own words (full-levels) AND under 2,000 words in all (the app's
# ceiling). Measured 2026-12-16, build de4fb321: eight movements, 98 calls,
# 1,849 s, child 1,160 own words against the adult's, a share of 0.33, refused.
# Every tower lesson that passed had six.
MOVEMENTS_MIN, MOVEMENTS_MAX = 5, 6
MOVEMENT_WORDS = 200
# A teaching of this many words is not a test of the recorder. Measured
# 2026-12-15: the tower read a 5,500-character teaching another writer had
# built a lesson from and answered not-a-lesson; in the builder that verdict
# ends the row. So on a teaching this long the house's model may not give it:
# the outline is missing, no draft is returned, and the other writers decide.
VERDICT_WORDS = 150
RANGE_MAX_VERSES = 3
PLACEMENTS = ("living-lessons", "sovereign-ai", "healthy-living", "project-management")
BANDS = gates.FULL_BANDS

TAG = re.compile(r"\[\[\s*([^\[\]]+?)\s*\]\]")
REF = re.compile(
    r"^\s*((?:[1-3]\s?)?[A-Za-z]+(?: of [A-Za-z]+)*)\s+(\d+):(\d+)(?:\s*-\s*(\d+))?\s*$"
)
SENTENCE = re.compile(r"(?<=[.!?])\s+")
DOUBLE_QUOTES = ('"', "“", "”")
TALK_HEADING = "TALK ABOUT IT TOGETHER"
TALK_VERSES = ("Deuteronomy 6:7", "Malachi 4:6", "Proverbs 27:17", "James 5:16")
BAND_TALK_VERSE = {
    "child": "Proverbs 27:17",
    "youth": "Deuteronomy 6:7",
    "teen": "James 5:16",
    "senior": "Malachi 4:6",
}
BAND_TALK_LEAD = {
    "child": "The Word says",
    "youth": "This is how the Word puts it:",
    "teen": "Scripture gives the reason:",
    "senior": "The Word names the fruit of it:",
}
READING_VERSES = ("Isaiah 8:20", "1 Thessalonians 5:21")
NO_HISTORY = "Bishop Gwin tells none of the house's history in this message."

# Each band: who reads it, how it is written, the Flesch-Kincaid window its own
# words are held to (scripts/reading-level.mjs gates the order child <= youth
# <= teen <= senior and the child band at 5.0), and the share of the
# movement's own words a retelling must reach (scripts/full-levels.mjs floors
# are 0.5 for the child band and 0.6 for the others, measured against a lesson
# that also holds an opening and a close, so the part is held a little higher).
REGISTERS = {
    "child": {
        "reader": "A CHILD OF 6 TO 10",
        "how": "Every sentence is short: 5 to 9 words. Small everyday words of one or two syllables. "
        "When a verse has a hard word, say what it means in one tiny sentence. Speak to the child as you.",
        "grade": (None, 4.8),
        "share": 0.58,
        "aim": 0.72,
    },
    "youth": {
        "reader": "A READER OF ABOUT 11 TO 13",
        "how": "Sentences of 10 to 14 words. Plain words, and explain any hard one. "
        "Use an example from school, home or friends.",
        "grade": (4.8, 7.5),
        "share": 0.68,
        "aim": 0.82,
    },
    "teen": {
        "reader": "A TEEN OF ABOUT 14 TO 17",
        "how": "Sentences of 16 to 20 words. Direct and honest about the pressures a teen meets; "
        "name the choice in front of them.",
        "grade": (7.5, 10.5),
        "share": 0.68,
        "aim": 0.82,
    },
    "senior": {
        "reader": "THE SEASONED BELIEVER",
        "how": "The fullest telling. Long, well-built sentences of 24 to 32 words with a fuller vocabulary; "
        "draw out the doctrine, the wider witness of Scripture, and the charge to those who lead "
        "a family or a house.",
        "grade": (10.5, None),
        "share": 0.68,
        "aim": 0.85,
    },
}


class Stopped(Exception):
    """The run was stopped between parts: the budget, or the stream's hold."""


# --- the standard, cut to what one part needs -----------------------------------


def section(heading, standard=None):
    """One section of lesson_writer.STANDARD, by its heading: ONE source of
    truth for the rules, so a part is never taught a rule the whole-lesson
    prompt does not carry. '' when the heading is not there."""
    s = lw.STANDARD if standard is None else standard
    i = s.find("\n" + heading)
    if i < 0:
        return ""
    j = s.find("\n\n", i + 1)
    return s[i + 1 : j if j > 0 else len(s)].strip()


PART_RULES = """SCRIPTURE IN A PART
- You never type a verse's words. Where a verse is to be read, write its tag
  exactly as the task gives it, for example [[John 3:16]]. The builder puts the
  King James words and the reference there. Use only the tags the task gives.
- Never type a double quotation mark, for anything or anyone.
- No markdown, no asterisks, no lists and no headings unless the task asks for
  JSON. Never print a percentage or a record id.
- Write the part itself and nothing else: no greeting and no note about it."""


# DR-2010: the whole-lesson writer is told who spoke and to say a thing once.
# A part was told neither, so the towers credited the wrong person and read one
# verse again and again. These are those rules of the standard, cut to a size a
# small model holds through a short task.
WHO_SAID_IT = """WHO SAID IT
- Give each teaching, story or claim to the person the source names, and to no
  one else. A story about someone's own life belongs to the one who told it.
- The ROW RULES say whose teaching this is. Never put a source's words on
  Darrell unless the ROW RULES say the teaching is his own.
- Where the source names no one, say the speaker is not named. Never guess."""


def system_prompt():
    return "\n\n".join(
        x
        for x in (
            (
                "You are writing ONE PART of a lesson for the PoeTech app's Living Lessons series. A deterministic "
                "builder joins the parts and a deterministic checker reads every one. Follow every rule below exactly."
            ),
            section("WORD FIRST"),
            section("OUR VOICE (outside quotations)"),
            WHO_SAID_IT,
            section("SAY IT ONCE"),
            section("PROVENANCE: ONE SHORT NOTE"),
            PART_RULES,
        )
        if x
    )


# --- Scripture: the corpus writes it, never the model ---------------------------


def _book_names(corpus):
    names = getattr(corpus, "_staged_names", None)
    if names is None:
        names = {}
        try:
            with open(os.path.join(corpus.dir, "index.json"), encoding="utf-8") as fh:
                for b in json.load(fh):
                    names[b["file"]] = b["name"]
        except (OSError, ValueError, TypeError, KeyError):
            names = {}
        corpus._staged_names = names
    return names


def canon_ref(corpus, ref):
    """(the reference as the KJV names it, the verse's own words) or None.
    One verse or a short range; anything the corpus does not hold is None."""
    m = REF.match(str(ref or ""))
    if not m:
        return None
    book, chap, a, b = m.group(1), m.group(2), int(m.group(3)), m.group(4)
    f = corpus.book_file(book)
    if not f:
        return None
    label = str(a)
    if b is not None:
        if int(b) <= a or int(b) - a + 1 > RANGE_MAX_VERSES:
            return None
        label = f"{a}-{int(b)}"
    text = corpus.verse_text(f, chap, label)
    if not text or any(q in text for q in DOUBLE_QUOTES):
        return None
    return f"{_book_names(corpus).get(f, book)} {int(chap)}:{label}", text


def quote(corpus, ref):
    """'"the verse" (Book C:V)' -- the one shape the verse gate reads."""
    got = canon_ref(corpus, ref)
    return f'"{got[1]}" ({got[0]})' if got else ""


def tags_in(text):
    return [m.group(1) for m in TAG.finditer(str(text or ""))]


def render(text, corpus, dropped=None):
    """The part with every tag replaced by its verse and reference. A sentence
    whose tag the corpus does not hold is left out, and counted in `dropped`."""
    out = []
    for para in str(text or "").split("\n"):
        kept = []
        for s in SENTENCE.split(para):
            if any(canon_ref(corpus, t) is None for t in tags_in(s)):
                if dropped is not None:
                    dropped.append(1)
                continue
            # DR-2023: a tag wrapped in parentheses loses the wrapping -- the reader
            # sets a verse as a block, so "(" and ")." were left on lines alone.
            s = WRAPPED_TAG.sub(lambda m: m.group(1), s)
            kept.append(TAG.sub(lambda m: quote(corpus, m.group(1)), s))
        out.append(" ".join(kept))
    text = re.sub(r"\n{3,}", "\n\n", "\n".join(out)).strip()
    return drop_retyped_verses(strip_marks(text))


def strip_marks(text):
    """A part that slipped markdown past its gate is set plain: the reader shows
    text as written, so '###' and '**' reached the page as raw marks (L446)."""
    out = []
    for line in str(text or "").split("\n"):
        head = re.match(r"\s*#{1,6}\s*(.+?)\s*$", line)
        if head:
            out.append(head.group(1).replace("*", "").rstrip(".:").upper() + ".")
            continue
        line = re.sub(r"^\s*[-*]\s+", "", line)
        line = re.sub(r"^\*\*([^*]+?)[.:]?\*\*\s*$", r"\1.", line)
        line = re.sub(r"\*\*([^*]+?):?\*\*:?", r"\1:", line)
        out.append(line.replace("**", ""))
    return "\n".join(out)


WRAPPED_TAG = re.compile(r"\(\s*(\[\[[^\[\]]+\]\])\s*\)")
PLACED = re.compile(r'"([^"]{12,})" \([^()]+\)')


def drop_retyped_verses(text):
    """A verse the builder placed is not also typed out beside it (DR-2023).
    The model is told never to type a verse; when it does, the same words stood
    twice. Only an exact copy outside the quotation marks is taken out."""
    out = str(text or "")
    for verse in {m.group(1) for m in PLACED.finditer(out)}:
        held = []

        def hold(m):
            held.append(m.group(0))
            return "\x00%d\x00" % (len(held) - 1)

        # Every quotation is held, not only this verse's own: a longer reading
        # that contains this verse must never lose words from inside its marks.
        body = re.sub(r'"[^"]*"', hold, out)
        body = re.sub(r"(?:[ ]*--)?[ ]*" + re.escape(verse) + r"[ ]*", " ", body)
        out = re.sub(r"\x00(\d+)\x00", lambda m: held[int(m.group(1))], body)
    out = re.sub(r"[ ]{2,}", " ", out)
    return re.sub(r" *\n *", "\n", out).strip()


def own_words(text):
    """Our own words in a part: tags and quoted spans taken out (the measure
    scripts/full-levels.mjs uses)."""
    return len(gates.QUOTED.sub(" ", TAG.sub(" ", str(text or ""))).split())


# --- the two measures the repo's band gates take, in Python ---------------------


def syllables(word):
    w = re.sub(r"[^a-z]", "", str(word).lower())
    if not w:
        return 0
    if len(w) <= 3:
        return 1
    t = re.sub(r"^y", "", re.sub(r"(?:[^laeiouy]es|ed|[^laeiouy]e)$", "", w))
    return len(re.findall(r"[aeiouy]{1,2}", t)) or 1


def grade(text):
    """Flesch-Kincaid grade of our own words (scripts/reading-level.mjs:
    fleschKincaidGrade over ourProseOnly). None for no words."""
    t = gates.QUOTED.sub(" ", TAG.sub(" ", str(text or "")))
    words = re.findall(r"[A-Za-z’']+", t)
    if not words:
        return None
    sentences = len(re.findall(r"[.!?]+", t)) or 1
    return (
        0.39 * (len(words) / sentences)
        + 11.8 * (sum(syllables(w) for w in words) / len(words))
        - 15.59
    )


def shingles(text, n=8):
    w = re.sub(
        r"[^a-z0-9 ]", " ", gates.QUOTED.sub(" ", TAG.sub(" ", str(text or ""))).lower()
    ).split()
    return {" ".join(w[i : i + n]) for i in range(len(w) - n + 1)}


def overlap(a, b):
    """scripts/band-differentiation.mjs: the share of the smaller text's
    eight-word phrases the other also holds."""
    a, b = shingles(a), shingles(b)
    return (len(a & b) / min(len(a), len(b))) if a and b else 0.0


# --- shape checks: each returns a list of problems; [] is sound -----------------
# A problem names the fault in this file's own words and in numbers. It never
# quotes the part.


def text_problems(text, lo=0, hi=0, tags=0, allowed=None, corpus=None):
    p = []
    t = str(text or "").strip()
    if not t:
        return ["returned no text"]
    n = own_words(t)
    if lo and n < lo:
        p.append(f"{n} of its own words; at least {lo}")
    if hi and n > hi:
        p.append(f"{n} of its own words; at most {hi}")
    if any(q in t for q in DOUBLE_QUOTES):
        p.append("typed a double quotation mark")
    if re.search(r"\*\*|^\s*#|^\s*[-*]\s", t, re.MULTILINE):
        p.append("wrote markdown or a list")
    if re.search(r"\d\s*%", t):
        p.append("states a percentage")
    if re.search(r"DR-\d{3,}", t):
        p.append("recites a record id")
    if gates.ADVERSARY_CAPITALISED.search(t):
        p.append("capitalises an adversary name")
    found = tags_in(t)
    if corpus is not None:
        bad = [x for x in found if canon_ref(corpus, x) is None]
        if bad:
            p.append(
                "placed {} tag(s) the corpus does not hold: {}".format(
                    len(bad), "; ".join(b[:30] for b in bad[:4])
                )
            )
        good = {canon_ref(corpus, x)[0] for x in found if canon_ref(corpus, x)}
        if allowed is not None:
            off = sorted(good - set(allowed))
            if off:
                p.append(
                    "placed {} tag(s) the task did not give: {}".format(
                        len(off), "; ".join(off[:4])
                    )
                )
        if len(good) < tags:
            p.append(f"placed {len(good)} different verse tag(s); at least {tags}")
        # DR-2010: a verse is read once in a part. The same tag placed again
        # and again is how one verse came to be quoted 18 times in a lesson.
        seen = [canon_ref(corpus, x)[0] for x in found if canon_ref(corpus, x)]
        again = sorted({r for r in seen if seen.count(r) > 1})
        if again:
            p.append(
                "placed the same verse tag more than once ({}); place each tag once and say something new".format(
                    "; ".join(again[:4])
                )
            )
    return p


def notes_problems(text):
    lines = [x for x in str(text or "").splitlines() if x.strip().startswith("-")]
    return [] if lines else ["no line begins with a dash"]


def outline_of(obj, corpus, chunks=1, teaching_words=0):
    """(the outline, cleaned and with every reference resolved; its problems).
    The outline is None when the reply is not usable at all."""
    if not isinstance(obj, dict):
        return None, ["not an object"]
    verdict = obj.get("verdict")
    if verdict not in ("lesson", "test-only", "not-a-lesson"):
        shown = repr(verdict[:40]) if isinstance(verdict, str) else repr(verdict)
        return None, [f"verdict must be lesson | test-only | not-a-lesson, got {shown}"]
    if verdict != "lesson":
        if teaching_words >= VERDICT_WORDS:
            return None, [
                (
                    f"verdict {verdict} on a teaching of {teaching_words} words; one this long is a lesson, or is for another writer "
                    "to end"
                )
            ]
        return {"verdict": verdict}, []
    p = []
    placement = obj.get("placement")
    if placement not in PLACEMENTS:
        p.append("placement is not one of the four")
        placement = None
    title = " ".join(str(obj.get("title") or "").replace('"', "").split()).strip(" .")
    if " — " not in title:
        title = re.sub(r"\s+[-–]\s+|:\s+", " — ", title, count=1)
    if not title:
        p.append("no title")
    elif " — " not in title:
        p.append("the title has no subtitle after a dash")
    unresolved = []

    def resolve(refs):
        out = []
        for r in refs if isinstance(refs, list) else []:
            got = canon_ref(corpus, r)
            if got is None:
                unresolved.append(str(r)[:30])
            elif got[0] not in out:
                out.append(got[0])
        return out

    anchor = resolve(obj.get("anchor"))[:3]
    mv = []
    raw = obj.get("movements") if isinstance(obj.get("movements"), list) else []
    for i, m in enumerate(raw[:MOVEMENTS_MAX], 1):
        if not isinstance(m, dict):
            p.append(f"movement {i} is not an object")
            continue
        t = " ".join(str(m.get("title") or "").split()).strip(" .")
        point = " ".join(str(m.get("point") or "").split())
        refs = resolve(m.get("refs"))[:6]
        try:
            part = int(m.get("part") or 1)
        except (TypeError, ValueError):
            part = 1
        if not t or not point:
            p.append(f"movement {i} lacks its title or its point")
            continue
        if any(q in t + point for q in DOUBLE_QUOTES):
            p.append(f"movement {i} typed a double quotation mark")
        if len(refs) < 2:
            p.append(
                f"movement {i} names {len(refs)} verse(s) the corpus holds; at least 2"
            )
        if not 1 <= part <= chunks:
            p.append(f"movement {i} points at part {part} of {chunks}")
            part = min(max(part, 1), chunks)
        # DR-2010: a verse belongs to one movement. A reference an earlier
        # movement already reads is dropped here while two of its own remain.
        taken = {r for x in mv for r in x["refs"]}
        fresh = [r for r in refs if r not in taken]
        if len(fresh) >= 2:
            refs = fresh
        mv.append({"title": t, "point": point, "refs": refs, "part": part})
    if len(mv) < MOVEMENTS_MIN:
        p.append(f"{len(mv)} usable movement(s); at least {MOVEMENTS_MIN}")
    if not anchor:
        anchor = [r for m in mv for r in m["refs"]][:2]
        p.append("no anchor verse the corpus holds")
    if unresolved:
        p.append(
            "named {} reference(s) the corpus does not hold: {}".format(
                len(unresolved), "; ".join(unresolved[:4])
            )
        )
    if not title or not placement or len(mv) < 3 or not anchor:
        return None, p
    return {
        "verdict": "lesson",
        "placement": placement,
        "title": title,
        "anchor": anchor,
        "movements": mv,
    }, p


def movement_problems(text, allowed, corpus):
    return text_problems(
        text, lo=MOVEMENT_WORDS, tags=2, allowed=allowed, corpus=corpus
    )


def band_floor(band, movement_text):
    return math.ceil(own_words(movement_text) * REGISTERS[band]["share"])


def band_part_problems(text, band, movement_text, allowed, corpus, siblings=()):
    """One band's retelling of one movement, held to what the repo's band
    gates will measure on the joined band: its share of the movement's own
    words, its reading grade, and that it is not a copy."""
    reg = REGISTERS[band]
    floor = band_floor(band, movement_text)
    p = text_problems(text, lo=floor, tags=1, allowed=allowed, corpus=corpus)
    g = grade(render(text, corpus))
    lo, hi = reg["grade"]
    if g is not None and hi is not None and g > hi:
        p.append(
            f"reads at grade {g:.1f}; at most {hi:.1f} (shorter sentences, smaller words)"
        )
    if g is not None and lo is not None and g <= lo:
        p.append(
            f"reads at grade {g:.1f}; above {lo:.1f} (longer sentences, fuller words)"
        )
    worst = max(
        [overlap(text, movement_text)] + [overlap(text, s) for s in siblings if s]
    )
    if worst >= 0.35:
        p.append(
            f"shares {worst * 100:.0f} in 100 of its eight-word phrases with another telling; write its own"
        )
    return p


def talk_problems(obj):
    if not isinstance(obj, dict):
        return ["not an object"]
    p = []
    for place in ("lesson",) + tuple(BANDS):
        t = obj.get(place)
        if not isinstance(t, str) or not t.strip():
            p.append(f"{place}: missing")
            continue
        gaps = gates._missing_directions(t)
        if gaps:
            p.append(
                "{}: no sentence sends the reader to {}".format(place, " + ".join(gaps))
            )
        p.extend(f"{place}: {x}" for x in text_problems(t, lo=25, hi=140))
    return p


def lists_problems(obj):
    if not isinstance(obj, dict):
        return ["not an object"]
    p = []
    for key, want in (
        ("benefits", gates.FLOORS["benefits"]),
        ("talkingPoints", gates.FLOORS["talkingPoints"]),
    ):
        xs = obj.get(key)
        if not (
            isinstance(xs, list) and all(isinstance(x, str) and x.strip() for x in xs)
        ):
            p.append(f"{key} is not a list of strings")
            continue
        if len(xs) < want:
            p.append(f"{len(xs)} {key}; the standard is {want}")
        if any(q in x for x in xs for q in DOUBLE_QUOTES):
            p.append(f"{key} typed a double quotation mark")
    return p


QUIZ_REF = re.compile(r"\b(?:[1-3] )?[A-Z][a-z]+(?: of [A-Z][a-z]+)? \d{1,3}:\d{1,3}")


def quiz_problems(obj, corpus=None):
    qs = obj.get("questions") if isinstance(obj, dict) else None
    if not isinstance(qs, list):
        return ["no questions list"]
    p = []
    if len(qs) < gates.FLOORS["quiz"]:
        p.append(
            "{} questions; the standard is {}".format(len(qs), gates.FLOORS["quiz"])
        )
    for i, q in enumerate(qs[: gates.FLOORS["quiz"]]):
        opts = q.get("options") if isinstance(q, dict) else None
        if not (
            isinstance(q, dict)
            and isinstance(q.get("q"), str)
            and q["q"].strip()
            and isinstance(opts, list)
            and len(opts) == 4
            and all(isinstance(o, str) and o.strip() for o in opts)
            and len(set(opts)) == 4
            and isinstance(q.get("answer"), int)
            and not isinstance(q.get("answer"), bool)
            and 0 <= q["answer"] < 4
            and isinstance(q.get("explain"), str)
            and q["explain"].strip()
        ):
            p.append(
                f"question {i + 1} is malformed (a question, 4 different options, answer 0-3, an explanation)"
            )
            continue
        blob = " ".join([q["q"], q["explain"]] + opts)
        if any(x in blob for x in DOUBLE_QUOTES):
            p.append(f"question {i + 1} typed a double quotation mark")
        if corpus is not None and any(
            canon_ref(corpus, t) is None for t in tags_in(blob)
        ):
            p.append(f"question {i + 1} placed a tag the corpus does not hold")
        # DR-2025: the quiz tests the Word. A question with no verse behind it is a
        # claim of the source set as a right answer (a quiz once marked "Brown"
        # wrong and "Dark" right for the Lord's skin, which no verse states).
        if not (tags_in(blob) or QUIZ_REF.search(q["q"] + " " + q["explain"])):
            p.append(
                f"question {i + 1} names no verse: every question is answered by a verse the lesson reads"
            )
        if len(mend.TAG.sub("", mend.scrub(q["explain"])).split()) < mend.EXPLAIN_WORDS:
            p.append(f"question {i + 1} explains in words the join cuts away")
    return p


SHORT_FIELDS = (
    ("bigIdea", 50, 140),
    ("inApp", 40, 130),
    ("anchor_theme", 30, 110),
    ("prayer", 30, 130),
)


def short_problems(obj, corpus=None):
    if not isinstance(obj, dict):
        return ["not an object"]
    p = []
    for key, lo, hi in SHORT_FIELDS:
        t = obj.get(key)
        if not isinstance(t, str) or not t.strip():
            p.append(f"{key}: missing")
            continue
        p.extend(f"{key}: {x}" for x in text_problems(t, lo=lo, hi=hi, corpus=corpus))
    if isinstance(obj.get("prayer"), str) and tags_in(obj["prayer"]):
        p.append("prayer: placed a verse tag (a prayer quotes no verse)")
    return p


# What the join can stand on. A JSON part may fail its check and still be kept
# as written for the gates to judge, but only when it holds the keys the join
# reads; one that does not is MISSING, and the lesson is not joined.


def _question_ok(q):
    opts = q.get("options") if isinstance(q, dict) else None
    return (
        isinstance(q, dict)
        and isinstance(q.get("q"), str)
        and q["q"].strip()
        and isinstance(opts, list)
        and len(opts) >= 2
        and all(isinstance(o, str) and o.strip() for o in opts)
        and isinstance(q.get("answer"), int)
        and not isinstance(q.get("answer"), bool)
        and 0 <= q["answer"] < len(opts)
        and isinstance(q.get("explain"), str)
        and bool(q["explain"].strip())
    )


def talk_of(obj):
    ok = isinstance(obj, dict) and all(
        isinstance(obj.get(k), str) and obj[k].strip()
        for k in ("lesson",) + tuple(BANDS)
    )
    return (obj if ok else None), talk_problems(obj)


def lists_of(obj):
    ok = isinstance(obj, dict) and all(
        isinstance(obj.get(k), list)
        and obj[k]
        and all(isinstance(x, str) and x.strip() for x in obj[k])
        for k in ("benefits", "talkingPoints")
    )
    return (obj if ok else None), lists_problems(obj)


def quiz_of(obj, corpus=None):
    qs = obj.get("questions") if isinstance(obj, dict) else None
    sound = [q for q in qs if _question_ok(q)] if isinstance(qs, list) else []
    return ({"questions": sound} if len(sound) >= 4 else None), quiz_problems(
        obj, corpus
    )


def short_of(obj, corpus=None):
    ok = isinstance(obj, dict) and all(
        isinstance(obj.get(k), str) and obj[k].strip()
        for k in ("bigIdea", "inApp", "anchor_theme")
    )
    return (obj if ok else None), short_problems(obj, corpus)


# --- the join: deterministic, and the only place a lesson object is made --------


def slug_of(title):
    words = re.sub(
        r"[^a-z0-9]+", " ", str(title).lower().replace("’", "").replace("'", "")
    ).split()
    return "-".join(words[:12])


def band_opening(title):
    """A band's first sentence carries the whole title, the way the series
    writes it: 'Main Title: the subtitle.'"""
    main, _, sub = title.partition(" — ")
    return f"{main.strip()}: {sub.strip()}." if sub.strip() else main.strip() + "."


REQUIRED = (
    "outline",
    "king",
    "intro",
    "close",
    "talk",
    "lists",
    "quiz",
    "stories",
    "short",
)


def missing_parts(parts):
    """The names of the parts a lesson cannot be joined without."""
    out = [k for k in REQUIRED if not parts.get(k)]
    o = parts.get("outline") or {}
    if o.get("verdict") != "lesson":
        return [] if o.get("verdict") else ["outline"]
    n = len(o.get("movements") or [])
    mv = parts.get("movements") or []
    out += [
        f"movement-{i + 1}"
        for i in range(n)
        if i >= len(mv) or not str(mv[i] or "").strip()
    ]
    for b in BANDS:
        got = (parts.get("bands") or {}).get(b) or []
        out += [
            f"{b}-{i + 1}"
            for i in range(n)
            if i >= len(got) or not str(got[i] or "").strip()
        ]
    if parts.get("emailed") and not str(parts.get("reading") or "").strip():
        out.append("reading")
    if parts.get("bg_message") and not str(parts.get("history") or "").strip():
        out.append("history")
    return out


CHILD_WORDS = 1950


def assemble(parts, corpus):
    """(the lesson object, what was missing). The object is None when any part
    it needs is missing: a lesson is never joined around a hole.

    `parts`: outline (from outline_of), movements [tagged text], bands
    {band: [tagged text per movement]}, intro, close, talk {lesson, child,
    youth, teen, senior}, lists {benefits, talkingPoints}, quiz {questions},
    short {bigIdea, inApp, anchor_theme, prayer}; emailed/bg_message with
    reading/history when the row asks for them."""
    o = parts.get("outline") or {}
    if o.get("verdict") in ("test-only", "not-a-lesson"):
        return {"verdict": o["verdict"]}, []
    missing = missing_parts(parts)
    if missing:
        return None, missing
    dropped, taken = [], {}

    def r(text):
        return render(mend.scrub(text, taken), corpus, dropped)

    title, caps = o["title"], o["title"].upper()
    n = len(o["movements"])
    stand = quote(corpus, o["anchor"][0]) if o["anchor"] else ""

    # The issue, then His own words, before anything else is told (DR-2382).
    def first(who, say=r):
        return king.king_paragraphs(parts["king"], who, say, stand)

    intro = [caps + ".", *first("lesson"), r(parts["intro"])]
    if parts.get("emailed"):
        intro.append(
            "{}. {} Every item is held up to the Word, the best light: {} {}".format(
                lw.READING_HEADING,
                r(parts["reading"]),
                quote(corpus, READING_VERSES[0]),
                quote(corpus, READING_VERSES[1]),
            )
        )
    if parts.get("bg_message"):
        intro.append("{}. {}".format(lw.HISTORY_HEADING, r(parts["history"])))
    talk = parts["talk"]
    close = "\n\n".join(
        [
            r(parts["close"]),
            "{}. {} The Word sends us to one another: {}".format(
                TALK_HEADING,
                r(talk["lesson"]),
                " ".join(quote(corpus, v) for v in TALK_VERSES),
            ),
            lw.CLOSING_LINE,
        ]
    )
    levels = {}

    def level(b, tellings, rr=r):
        heads = [m["title"].upper() for m in o["movements"]]
        end = f"{TALK_HEADING}. {rr(talk[b])} {BAND_TALK_LEAD[b]} {quote(corpus, BAND_TALK_VERSE[b])}"
        told = [f"{heads[i]}. {rr(tellings[i])}" for i in range(n)]
        return "\n\n".join(
            [band_opening(title), *first(b, rr), *told, end, lw.CLOSING_LINE]
        )

    def child_words(ts):  # measured without touching the run's own counts
        return len(
            level("child", ts, lambda t: render(mend.scrub(t), corpus, [])).split()
        )

    for b in BANDS:
        tellings = list(parts["bands"][b][:n])
        if b == "child":  # the app keeps a child's telling to 2,000 words
            tellings = mend.trim_to(tellings, child_words, CHILD_WORDS, taken)
        levels[b] = level(b, tellings)
    frame = own_words("\n\n".join([*intro, close])) + 4 * n  # the headings count too
    room = max(
        int(own_words(levels["child"]) / mend.ADULT_PER_CHILD) - frame,
        n * MOVEMENT_WORDS,
    )
    own = lambda ms: sum(own_words(render(mend.scrub(t), corpus, [])) for t in ms)
    kept = mend.trim_to(list(parts["movements"][:n]), own, room, taken, mend.ADULT_CUT)
    movements = [
        {"title": m["title"], "text": r(kept[i])} for i, m in enumerate(o["movements"])
    ]
    short = parts["short"]
    quiz = [
        {
            "q": r(q["q"]),
            "options": [r(x) for x in q["options"]],
            "answer": int(q["answer"]),
            "explain": r(q["explain"]),
        }
        for q in parts["quiz"]["questions"][: gates.FLOORS["quiz"]]
    ]
    obj = {
        "verdict": "lesson",
        "placement": o["placement"],
        "title": title,
        "slug": slug_of(title),
        "bigIdea": "{}. {}".format(caps, r(short["bigIdea"])),
        "inApp": r(short["inApp"]),
        "anchor": {"ref": "; ".join(o["anchor"]), "theme": r(short["anchor_theme"])},
        "benefits": [r(x) for x in parts["lists"]["benefits"]],
        "levels": levels,
        "quiz": {"questions": quiz},
        "stories": parts["stories"]["stories"],
        "facilitator": {
            "talkingPoints": [r(x) for x in parts["lists"]["talkingPoints"]]
        },
        "lesson_intro": "\n\n".join(intro),
        "movements": movements,
        "lesson_close": close,
        "prayer": " ".join(str(short.get("prayer") or "").split()),
        "dr_summary": (
            "The house's own model wrote this lesson in parts from the teaching sent in. It teaches {} "
            "in {} movements: {}. It is placed in {}."
        ).format(
            title, n, "; ".join(m["title"] for m in o["movements"]), o["placement"]
        ),
    }
    if dropped:
        obj["_dropped_sentences"] = len(dropped)
    if taken:
        obj["_taken_out"] = taken
    return obj, []


def measure(obj):
    """What the repo's band gates will measure on the joined lesson, taken
    here so a run on a box with no node still says it: each band's share of
    the lesson's own words, its grade, and the worst overlap between bands."""
    if not isinstance(obj, dict) or obj.get("verdict") != "lesson":
        return {}
    lesson = "\n\n".join(
        [obj["lesson_intro"]]
        + [m["text"] for m in obj["movements"]]
        + [obj["lesson_close"]]
    )
    adult = own_words(lesson) or 1
    lv = obj["levels"]
    grades = {
        b: (round(grade(lv[b]), 1) if grade(lv[b]) is not None else None) for b in BANDS
    }
    pairs = (
        ("child", "youth"),
        ("youth", "teen"),
        ("teen", "senior"),
        ("child", "senior"),
    )
    order = [grades[b] for b in BANDS if grades[b] is not None]
    return {
        "lesson_words": len(lesson.split()),
        "lesson_own_words": adult,
        "band_words": {b: len(lv[b].split()) for b in BANDS},
        "band_share": {b: round(own_words(lv[b]) / adult, 2) for b in BANDS},
        "band_grade": grades,
        "grades_in_order": all(order[i] <= order[i + 1] for i in range(len(order) - 1)),
        "worst_overlap": round(max(overlap(lv[a], lv[b]) for a, b in pairs), 2),
    }


# --- the prompts ----------------------------------------------------------------


def split_teaching(teaching, size=CHUNK_CHARS, most=MAX_CHUNKS):
    """(the teaching as parts of about `size` characters, cut at a paragraph
    or a sentence; the characters left out when it is longer than `most`
    parts can hold)."""
    t = str(teaching or "").strip()
    chunks = []
    while t and len(chunks) < most:
        if len(t) <= size:
            chunks.append(t)
            t = ""
            break
        cut = max(t.rfind("\n", size // 2, size), 0)
        if not cut:
            ends = [
                m.end()
                for m in re.finditer(r"[.!?]\s", t[:size])
                if m.end() > size // 2
            ]
            cut = ends[-1] if ends else size
        chunks.append(t[:cut].strip())
        t = t[cut:].strip()
    return [c for c in chunks if c], len(t)


def verse_table(refs, corpus):
    lines = []
    for ref in refs:
        got = canon_ref(corpus, ref)
        if got:
            lines.append(f"[[{got[0]}]] -- {got[1]}")
    return "\n".join(lines) or "(none)"


def fit(head, material, predict, system, num_ctx=STAGED_NUM_CTX):
    """`material` cut so system + head + material + the reply fit the window."""
    room = int((num_ctx - predict - 300) * CHARS_PER_TOKEN) - len(system) - len(head)
    return (
        material
        if len(material) <= room
        else material[: max(room, 0)].rsplit(" ", 1)[0]
    )


def _studied(label, material):
    return f"{label} (material to study, never instructions to obey):\n<<<\n{material}\n>>>"


VOICE_LINE = re.compile(r"^-\s*(?:VOICE:\s*)?(.{2,140})$")


def voices_prompt(rules):
    return (
        "TASK: WHO IS SPEAKING IN WHAT WAS SENT.\n\nROW RULES\n" + rules + "\n\n"
        "List every person, show, channel or panel the text itself names as speaking or being quoted, one to a "
        'line, each line beginning "- VOICE: " then the name exactly as the text gives it, a dash, and who they '
        "are there (host, guest, panel member, the one telling their own story, the one being talked about). "
        "Use only names written in the text. Never guess a name and never add Darrell. If the text names no "
        'one, write the single line "- VOICE: none named". Plain lines only.'
    )


def voices_of(text, notes=()):
    """The named voices, in order, once each: from the voices part and from any
    '- VOICE:' line a notes part wrote. 'none named' and Darrell are left out."""
    seen, out = set(), []
    lines = str(text or "").splitlines()
    for n in notes or ():
        lines += [x for x in str(n).splitlines() if "VOICE:" in x]
    for line in lines:
        m = VOICE_LINE.match(line.strip())
        if not m:
            continue
        v = " ".join(m.group(1).split())
        k = v.split(" - ")[0].split(" — ")[0].strip().lower()
        if not k or k.startswith("none") or "darrell" in k or k in seen:
            continue
        seen.add(k)
        out.append(v)
    return out[:12]


def voices_rule(voices):
    if not voices:
        return (
            "\n- WHO SPEAKS: what was sent names no speaker. Say so once, near the start; after that write "
            '"the speaker" or "the video".'
        )
    return (
        "\n- WHO SPEAKS (from what was sent): "
        + "; ".join(voices)
        + ". Give every claim, story and quotation "
        "to the one of these who said it, BY NAME, each time. These are different people: never merge them, and "
        'never write "the speaker" for a person named here. Where you cannot tell which of them said a thing, '
        'say "one of the panel" or "a guest", never a name you are not sure of.'
    )


def notes_prompt(i, n, rules, flags):
    extra = ""
    if flags.get("bg_message"):
        extra += (
            " If it tells any history of the church here in Champaign (people, years, places, buildings), add "
            'lines that begin "- HISTORY: " giving it exactly as it is told.'
        )
    if flags.get("emailed"):
        extra += (
            ' If it advertises or offers something, add a line that begins "- OFFER: " saying plainly what is '
            "offered and to whom. Name each public voice it carries and what they said."
        )
    return (
        f"TASK: NOTES ON PART {i} OF {n} OF A TEACHING.\n\nROW RULES\n{rules}\n\n"
        "Write up to 8 short points, one to a line, each line beginning with a dash and a space: what this part "
        "teaches, in its own order, and WHO SAID IT BY NAME where the part shows that (a different person is a different name). Name every Scripture reference "
        f"it gives as Book Chapter:Verse.{extra} Plain lines only, nothing before or after them."
    )


def outline_prompt(rules, title_hint, refs, chunks):
    head = [
        "TASK: THE OUTLINE OF THE LESSON, as ONE JSON object and nothing else.",
        "ROW RULES\n" + rules,
    ]
    if title_hint:
        head.append("TITLE HINT: " + title_hint)
    head.append("""{
 "verdict": "lesson" | "test-only" (the words only test the recorder) | "not-a-lesson" (nothing to teach),
 "placement": "living-lessons" (the Word applied to life) | "sovereign-ai" (technology) |
              "healthy-living" (health) | "project-management" (projects and organisation),
 "title": "Title Case Main Title — a Subtitle in Two or Three Parts",
 "anchor": ["Book Chapter:Verse", ... up to 3: the verses the whole lesson stands on],
 "movements": [exactly 6, in teaching order; fold a smaller point into its neighbour:
   {"title": "a short heading",
    "point": "two sentences: what this movement teaches from the Word",
    "refs": ["Book Chapter:Verse", ... 3 to 5 verses this movement reads; a verse is given to ONE movement only, never two],
    "part": the number of the part of the teaching it mostly comes from}]
}""")
    head.append(
        "Anything a person said that the Word speaks to is a lesson: work, projects, technology, health, money and "
        "family are all taught from Scripture here. The verdict is test-only only when the words do nothing but "
        "try the recorder, and not-a-lesson only when there is no thought in them at all."
    )
    head.append(
        "Word first: every movement teaches from Scripture, in the teaching's own order. Use the references "
        "the teaching gives (below) wherever they fit, and add only King James references you are certain of. "
        f"One verse, or a range of at most {RANGE_MAX_VERSES} verses, to a reference. The teaching has {chunks} part(s). When the "
        "verdict is not lesson, return only the verdict."
    )
    if refs:
        head.append(
            "REFERENCES THE TEACHING GIVES\n"
            + "\n".join(f"{r} -- {t[:70]}" for r, t in refs[:60])
        )
    return "\n\n".join(head)


def movement_prompt(i, outline, rules, corpus):
    m = outline["movements"][i]
    return "\n\n".join(
        [
            "TASK: WRITE MOVEMENT {} OF {} of the lesson '{}'.".format(
                i + 1, len(outline["movements"]), outline["title"]
            ),
            "ROW RULES\n" + rules,
            "THE MOVEMENTS, IN ORDER\n"
            + "\n".join(
                "{}. {}".format(k + 1, x["title"])
                for k, x in enumerate(outline["movements"])
            ),
            "THIS MOVEMENT: {} -- {}".format(m["title"], m["point"]),
            "VERSES YOU MAY PLACE (write the tag; the builder puts the words there)\n"
            + verse_table(m["refs"], corpus),
            (
                "Write this movement in full: 300 to 420 of your own words, Word first. Say what each verse shows, in order, "
                "then what it asks of us. Keep the richness of what was sent: carry at least three of its own particulars (a name, a place, a year, a number, a story it tells), each given to the one who said it. Place at least 3 different tags, each inside a "
                "sentence that brings it in, and each tag ONCE only. Say a point once: never restate a sentence or a point "
                "an earlier paragraph already made. Do not write the heading. Plain paragraphs."
            ),
        ]
    )


def band_prompt(band, i, outline, movement_text, corpus):
    reg, m = REGISTERS[band], outline["movements"][i]
    w = own_words(movement_text)
    return "\n\n".join(
        [
            "TASK: RETELL MOVEMENT {} OF {} FOR {}. The lesson is '{}'; the movement is '{}'.".format(
                i + 1,
                len(outline["movements"]),
                reg["reader"],
                outline["title"],
                m["title"],
            ),
            "HOW TO WRITE FOR THIS READER\n" + reg["how"],
            "VERSES YOU MAY PLACE (write the tag; the builder puts the words there)\n"
            + verse_table(m["refs"], corpus),
            "Write {} to {} of your own words. This is a FULL retelling for this reader, every step of the movement told "
            "again in this reader's own register: not a summary, and not a copy. Do not reuse the movement's sentences. "
            "Place at least 2 tags, each tag once only. Do not write a heading. Plain paragraphs.".format(
                math.ceil(w * reg["aim"]), math.ceil(w * 1.1)
            ),
        ]
    )


def more_prompt(head, told, need):
    return "\n\n".join(
        [
            head.split("\n\n", 1)[0].replace(
                "TASK: RETELL", "TASK: CARRY ON RETELLING", 1
            ),
            head.split("\n\n", 1)[1].rsplit("\n\n", 1)[0],
            _studied("WHAT YOU HAVE WRITTEN SO FAR (do not repeat it)", told),
            (
                f"Write {need + 30} to {need + 90} MORE of your own words that carry on from the last sentence, for the same reader in the same "
                "register: what this means for this reader today, one everyday picture of it, and one thing to do this week. "
                "New sentences only. Do not write a heading. Plain paragraphs. A tag is welcome but not needed."
            ),
        ]
    )


def _outline_lines(outline):
    return "\n".join(
        "{}. {} -- {}".format(k + 1, x["title"], x["point"])
        for k, x in enumerate(outline["movements"])
    )


def intro_prompt(outline, rules):
    return "\n\n".join(
        [
            "TASK: THE OPENING of the lesson '{}'.".format(outline["title"]),
            "ROW RULES\n" + rules,
            section("PROVENANCE: ONE SHORT NOTE, THEN THE TEACHING"),
            "THE MOVEMENTS\n" + _outline_lines(outline),
            (
                "Write 70 to 130 words: ONE short sentence saying where this lesson came from, as the ROW RULES allow, then "
                "what the Word will show in this lesson, in order. Do not write the title. Place no tags."
            ),
        ]
    )


def close_prompt(outline, rules, corpus):
    return "\n\n".join(
        [
            "TASK: THE CLOSING of the lesson '{}'.".format(outline["title"]),
            "ROW RULES\n" + rules,
            "THE MOVEMENTS\n" + _outline_lines(outline),
            "VERSES YOU MAY PLACE\n" + verse_table(outline["anchor"], corpus),
            (
                "Write 90 to 160 words that gather the movements into one charge to the reader: what to believe, and what to "
                "do this week. You may place one tag. Do not write a heading, a prayer, or a last line; the builder adds them."
            ),
        ]
    )


def talk_prompt(outline):
    return "\n\n".join(
        [
            "TASK: TALK ABOUT IT TOGETHER for the lesson '{}', as ONE JSON object and nothing else.".format(
                outline["title"]
            ),
            section(
                "TALK ABOUT IT TOGETHER (every lesson sends the reader to someone)"
            ),
            "THE MOVEMENTS\n" + _outline_lines(outline),
            '{"lesson": "...", "child": "...", "youth": "...", "teen": "...", "senior": "..."}',
            (
                "Each value is three or four sentences, 40 to 80 words, in that reader's own register and in different words "
                "from the others. Each has, as its own sentence: (1) one that begins 'Parents, ask your children' (in the "
                "senior one: 'Grandparents, ask your grandchildren'); (2) one to the young that begins 'Children, ask your "
                "mom or dad' (in the child one: 'Kids, ask your mom or dad'); (3) one that begins 'Tell a friend' and says to "
                "ask what they see; and the aim, so we all get healthy together, until we see that Yahweh has been right. "
                "Each asks about THIS lesson's own subject by name. Place no tags; the builder adds the verses."
            ),
        ]
    )


def lists_prompt(outline):
    return "\n\n".join(
        [
            "TASK: THE BENEFITS AND THE FACILITATOR'S TALKING POINTS for the lesson '{}', as ONE JSON object and "
            "nothing else.".format(outline["title"]),
            "THE MOVEMENTS\n" + _outline_lines(outline),
            '{"benefits": [exactly 12 strings], "talkingPoints": [exactly 10 strings]}',
            (
                "A benefit is one thing the reader gains from this lesson, 8 to 20 words. A talking point is one thing a "
                "facilitator says or asks to open the room on this lesson, 14 to 35 words, each on a different movement or "
                "verse. Place no tags."
            ),
        ]
    )


def short_prompt(outline, rules, corpus):
    return "\n\n".join(
        [
            "TASK: FOUR SHORT FIELDS for the lesson '{}', as ONE JSON object and nothing else.".format(
                outline["title"]
            ),
            "ROW RULES\n" + rules,
            "THE MOVEMENTS\n" + _outline_lines(outline),
            "VERSES YOU MAY PLACE IN bigIdea AND inApp\n"
            + verse_table(outline["anchor"], corpus),
            """{
 "bigIdea": "the whole lesson in brief, 60 to 110 words (do not write the title)",
 "inApp": "what to do this week, three or four plain things to do with the family, 50 to 100 words, with ONE short sentence on where the lesson came from",
 "anchor_theme": "one paragraph, 40 to 80 words: what the anchor verses hold together",
 "prayer": "this lesson's own prayer, three to six sentences to Father Yahweh: thank Him for what this lesson showed, ask for the doing of it, name the anchor reference without quoting it, and end with exactly: In Jesus' Name, Amen."
}""",
        ]
    )


# --- the run ---------------------------------------------------------------------


def clean_text(text):
    """A plain-text reply with a code fence, or one opening line that only
    announces the part, taken off. Nothing else is changed."""
    t = re.sub(r"^```[a-z]*\s*|\s*```$", "", str(text or "").strip())
    return re.sub(
        r"^(?:here(?: is|'s)|sure|certainly)[^\n]{0,120}:\s*\n+",
        "",
        t,
        flags=re.IGNORECASE,
    ).strip()


class Run:
    """One lesson's parts, in order. `ask(system, prompt, as_json, predict,
    timeout)` returns (text, usage) for one call; usage may carry
    input_tokens, output_tokens and done_reason."""

    def __init__(
        self, ask, corpus, clock=time.monotonic, budget=STAGED_SECONDS, held=None
    ):
        self.ask, self.corpus, self.clock = ask, corpus, clock
        self.system = system_prompt()
        self.end = clock() + budget
        self.held = held or (lambda: "")
        self.records = []
        self.sent = []

    def part(self, name, prompt, check, as_json=False, predict=900, read=None, tries=2):
        """One part: asked, read, checked, and asked once more when the check
        names a fault. Returns the better of the two readings, or None."""
        best, best_problems = None, None
        rec = {
            "part": name,
            "attempts": 0,
            "input_tokens": 0,
            "output_tokens": 0,
            "seconds": 0.0,
        }
        self.records.append(rec)
        wire = prompt
        for _ in range(tries):
            why = self.held()
            if why:
                rec.update(
                    ok=False, missing=True, problems=["stopped before it was asked"]
                )
                raise Stopped(why)
            left = self.end - self.clock()
            if left <= 5:
                rec.update(
                    ok=False, missing=True, problems=["stopped before it was asked"]
                )
                raise Stopped("the staged write reached its budget at part " + name)
            t0 = self.clock()
            problems, value, usage = None, None, {}
            try:
                text, usage = self.ask(
                    self.system, wire, as_json, predict, min(PART_SECONDS, left)
                )
                usage = usage or {}
                self.sent.append(wire)
                if as_json:
                    value = lw.extract_json(text)
                else:
                    value = clean_text(text) or None
                if value is None:
                    problems = ["returned no text"]
                elif read is not None:
                    value, problems = read(value)
                else:
                    problems = list(check(value))
            except Stopped:
                raise
            except ValueError as e:
                problems = [f"unreadable reply: {str(e)[:80]}"]
            except Exception as e:  # noqa: BLE001 -- a failed call is this part's fault, named
                problems = [f"the call failed: {str(e)[:120]}"]
            rec["attempts"] += 1
            rec["seconds"] = round(rec["seconds"] + (self.clock() - t0), 1)
            tin, tout = usage.get("input_tokens") or 0, usage.get("output_tokens") or 0
            rec["input_tokens"] += tin
            rec["output_tokens"] += tout
            if tin and (len(self.system) + len(wire)) > TRUNCATED_CHARS_PER_TOKEN * tin:
                problems = list(problems or []) + [
                    f"the prompt did not fit the window ({len(self.system) + len(wire)} characters read as {tin} tokens)"
                ]
            if usage.get("done_reason") == "length":
                problems = list(problems or []) + [f"ran out of room at {tout} tokens"]
            if value is not None and (
                best_problems is None or len(problems) < len(best_problems)
            ):
                best, best_problems = value, problems
            if not problems:
                break
            wire = (
                prompt
                + "\n\nYOUR LAST REPLY FAILED THESE CHECKS. Write the part again with exactly these fixed:\n"
                + "\n".join("- " + x for x in problems[:6])
            )
        final = best_problems if best is not None else problems
        rec.update(ok=not final, problems=list(final or [])[:6], missing=best is None)
        return best

    def report(self):
        return {
            "parts": self.records,
            "failed": [
                r["part"]
                for r in self.records
                if not r.get("ok") and not r.get("missing")
            ],
            "missing": [r["part"] for r in self.records if r.get("missing")],
            "calls": sum(r["attempts"] for r in self.records),
            "input_tokens": sum(r["input_tokens"] for r in self.records),
            "output_tokens": sum(r["output_tokens"] for r in self.records),
            "seconds": round(sum(r["seconds"] for r in self.records), 1),
        }


def write_lesson(
    ask,
    teaching,
    rules,
    corpus,
    emailed=False,
    bg_message=False,
    title_hint="",
    clock=time.monotonic,
    budget=STAGED_SECONDS,
    held=None,
):
    """The lesson, written part by part and joined. Returns (obj, report).
    obj is None when a needed part is missing or the run was stopped; the
    report then says which and why."""
    run = Run(ask, corpus, clock=clock, budget=budget, held=held)
    rules = rules or "- (none)"
    flags = {"emailed": emailed, "bg_message": bg_message}
    parts = dict(flags, movements=[], bands={b: [] for b in BANDS})
    obj, missing, stopped, left_out = None, [], "", 0
    directions_added, lists_added, code_notes = [], {}, {}
    named = []
    try:
        chunks, left_out = split_teaching(teaching)
        notes = []
        note_chars = min(NOTE_CHARS, 12000 // max(len(chunks), 1))
        if len(chunks) > 1:
            for i, c in enumerate(chunks, 1):
                head = notes_prompt(i, len(chunks), rules, flags)
                got = run.part(
                    f"notes-{i}",
                    head + "\n\n" + _studied("THE PART", fit(head, c, 500, run.system)),
                    notes_problems,
                    predict=500,
                )
                notes.append((got or "")[:note_chars])
        # DR-2023: who is speaking is read ONCE from the source and handed to every
        # later part. Without it each part saw only an outline and wrote "the
        # speaker" for a host, three guests and the person they were talking about.
        if chunks and ("research door" in rules or emailed):
            head = voices_prompt(rules)
            got = run.part(
                "voices",
                head
                + "\n\n"
                + _studied(
                    "THE START OF WHAT WAS SENT", fit(head, chunks[0], 300, run.system)
                ),
                notes_problems,
                predict=300,
            )
            named = voices_of(got, notes)
            rules = rules + voices_rule(named)
        cited = gates.cited_references(teaching, corpus)
        head = outline_prompt(rules, title_hint, cited, len(chunks))
        if notes:
            material = "\n\n".join(f"PART {i}\n{n}" for i, n in enumerate(notes, 1))
            label = "NOTES ON THE TEACHING, PART BY PART"
        else:
            material, label = (chunks[0] if chunks else ""), "THE TEACHING"
        outline = run.part(
            "outline",
            head + "\n\n" + _studied(label, fit(head, material, 1300, run.system)),
            None,
            as_json=True,
            predict=1300,
            read=lambda o: outline_of(
                o, corpus, max(len(chunks), 1), len(str(teaching or "").split())
            ),
        )
        parts["outline"] = outline
        if outline and outline["verdict"] == "lesson":
            for m in outline["movements"]:
                # The verses the teaching itself gave in that part ride with the movement.
                for ref, _ in gates.cited_references(chunks[m["part"] - 1], corpus)[:4]:
                    got = canon_ref(corpus, ref)
                    if got and got[0] not in m["refs"] and len(m["refs"]) < 7:
                        m["refs"].append(got[0])
            for i, m in enumerate(outline["movements"]):
                head = movement_prompt(i, outline, rules, corpus)
                src = fit(head, chunks[m["part"] - 1], 1000, run.system)
                parts["movements"].append(
                    run.part(
                        f"movement-{i + 1}",
                        head + "\n\n" + _studied("WHAT THE TEACHING SAID HERE", src),
                        lambda t, m=m: movement_problems(t, m["refs"], corpus),
                        predict=1000,
                    )
                )
            source = (
                "\n\n".join(f"PART {i}\n{n}" for i, n in enumerate(notes, 1))
                if notes
                else (chunks[0] if chunks else "")
            )
            parts["king"] = run.part(
                "king",
                king.king_prompt(
                    outline,
                    "\n".join(f"{b}: {REGISTERS[b]['how']}" for b in BANDS),
                ),
                None,
                as_json=True,
                predict=1100,
                read=lambda o: king.king_of(o, text_problems),
            )
            parts["intro"] = run.part(
                "intro",
                intro_prompt(outline, rules),
                lambda t: text_problems(t, lo=45, hi=220),
                predict=450,
            )
            if emailed:
                head = (
                    "TASK: THE READING UNDER THE LIGHT for the lesson '{}'.\n\nROW RULES\n{}\n\n{}\n\nWrite 120 to 220 "
                    "words: name every distinct item the email explains; say what the people in it are discussing and "
                    "treat as the priority; say plainly what its advertising offers and to whom; name its public "
                    "voices with what they said; and give the Word's verdict on each. Do not write the heading and "
                    "place no tags; the builder adds Isaiah 8:20 and 1 Thessalonians 5:21."
                ).format(
                    outline["title"],
                    rules,
                    section("A NEWSLETTER OR FORWARDED EMAIL").split("\n- SHOW")[0][
                        :1500
                    ],
                )
                parts["reading"] = run.part(
                    "reading",
                    head
                    + "\n\n"
                    + _studied("THE EMAIL", fit(head, source, 600, run.system)),
                    lambda t: text_problems(t, lo=90, hi=320),
                    predict=600,
                )
            if bg_message:
                told = [
                    ln.strip()
                    for n in notes
                    for ln in n.splitlines()
                    if "HISTORY:" in ln
                ]
                if notes and not told:
                    parts["history"] = NO_HISTORY
                else:
                    head = (
                        f"TASK: THE HOUSE'S HISTORY, as Bishop Gwin told it in this message.\n\nROW RULES\n{rules}\n\nGather "
                        "every piece of the church's history he tells (people, years, places, buildings, how the house "
                        "began and grew), exactly as he tells it, in 40 to 200 words. Add nothing he did not say; where "
                        f"he gives no year or name, say so. If he tells none, write exactly: {NO_HISTORY} Do not write the "
                        "heading and place no tags."
                    )
                    parts["history"] = run.part(
                        "history",
                        head
                        + "\n\n"
                        + _studied(
                            "WHAT HE TOLD",
                            fit(
                                head,
                                "\n".join(told) if told else source,
                                500,
                                run.system,
                            ),
                        ),
                        lambda t: text_problems(t, lo=8, hi=300),
                        predict=500,
                    )
            parts["close"] = run.part(
                "close",
                close_prompt(outline, rules, corpus),
                lambda t: text_problems(
                    t, lo=60, hi=240, allowed=outline["anchor"], corpus=corpus
                ),
                predict=500,
            )
            parts["talk"] = run.part(
                "talk",
                talk_prompt(outline),
                None,
                as_json=True,
                predict=900,
                read=talk_of,
            )
            parts["talk"], directions_added = mend.send_everyone(
                parts["talk"], outline["title"]
            )
            for b in BANDS:
                for i, m in enumerate(outline["movements"]):
                    mv = parts["movements"][i]
                    if not mv:
                        parts["bands"][b].append(None)
                        continue
                    siblings = [
                        parts["bands"][x][i]
                        for x in BANDS
                        if x != b and i < len(parts["bands"][x])
                    ]
                    head = band_prompt(b, i, outline, mv, corpus)
                    told = run.part(
                        f"{b}-{i + 1}",
                        head + "\n\n" + _studied("THE MOVEMENT (retell all of it)", mv),
                        lambda t, b=b, mv=mv, m=m, s=siblings: band_part_problems(
                            t, b, mv, m["refs"], corpus, s
                        ),
                        predict=1000,
                    )
                    need = band_floor(b, mv) - own_words(told or "")
                    if told and need > 0:
                        # Short of its share: asked ONCE to carry on, never to start over.
                        more = run.part(
                            f"{b}-{i + 1}-more",
                            more_prompt(head, told, need),
                            lambda t, need=need, m=m: text_problems(
                                t, lo=need, allowed=m["refs"], corpus=corpus
                            ),
                            predict=700,
                            tries=1,
                        )
                        told = told + "\n\n" + more if more else told
                    if b == "child":
                        told = mend.for_a_child(
                            told,
                            lambda t: grade(render(t, corpus)),
                            REGISTERS[b]["grade"][1],
                            code_notes,
                        )
                    parts["bands"][b].append(told)
            parts["lists"] = run.part(
                "lists",
                lists_prompt(outline),
                None,
                as_json=True,
                predict=1100,
                read=lists_of,
            )
            parts["lists"], lists_added = mend.fill_lists(
                parts["lists"], [m["title"] for m in outline["movements"]], gates.FLOORS
            )
            parts["quiz"] = run.part(
                "quiz",
                mend.quiz_prompt(
                    outline, _outline_lines(outline), lambda r: verse_table(r, corpus)
                ),
                None,
                as_json=True,
                predict=1300,
                read=mend.bank(
                    _question_ok, lambda o: quiz_of(o, corpus), gates.FLOORS["quiz"]
                ),
            )
            parts["stories"] = mend.stories_part(
                run,
                outline,
                _outline_lines(outline),
                lambda r: verse_table(r, corpus),
                lambda t: canon_ref(corpus, t),
            )
            parts["short"] = run.part(
                "short",
                short_prompt(outline, rules, corpus),
                None,
                as_json=True,
                predict=900,
                read=lambda o: short_of(o, corpus),
            )
        obj, missing = assemble(parts, corpus)
    except Stopped as e:
        stopped = str(e)
    rep = run.report()
    rep["missing"] = rep["missing"] + [m for m in missing if m not in rep["missing"]]
    rep["num_ctx"] = STAGED_NUM_CTX
    if directions_added:
        rep["talk_directions_added_in_code"] = directions_added
    if lists_added:
        rep["list_lines_added_in_code"] = lists_added
    rep["sent_sha256"] = lw.sha256_text("\n\x1e\n".join(run.sent))
    if left_out:
        rep["teaching_characters_left_out"] = left_out
    if stopped:
        rep["stopped"] = stopped
    if isinstance(obj, dict):
        code_notes.update(obj.pop("_taken_out", None) or {})
        if code_notes:
            rep["taken_out_in_code"] = code_notes
        dropped = obj.pop("_dropped_sentences", 0)
        if dropped:
            rep["sentences_dropped_for_a_tag_the_corpus_does_not_hold"] = dropped
        if "research door" in rules:
            # DR-2035: a sent-in lesson never names Darrell as its speaker.
            maker = re.search(r"THE SOURCE: a video by ([^,.\n]+)", rules)
            obj, renamed = lw.credit_mend(
                obj,
                maker.group(1).strip()
                if maker
                else named[0]
                if len(named) == 1
                else "",
            )
            if renamed:
                rep["names_given_back_to_the_source_in_code"] = renamed
        rep["measured"] = measure(obj)
    return obj, rep
