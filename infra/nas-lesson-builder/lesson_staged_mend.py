#!/usr/bin/env python3
"""
lesson_staged_mend.py -- what the join writes in code when a part falls short (DR-1893).

A 14b model on a 12 GB card misses small things from one run to the next: a
direction left out of one place, a curly quotation mark, a timestamp copied
from the transcript, five talking points where ten were asked. None of these
needs a model to put right. Each mend here is fixed code, each is counted in
the run's report, and the part's own check still names what the model missed.

No model is called from this file.
"""

import re

import lesson_gates as gates

DOUBLE_QUOTES = ('"', "“", "”")
TAG = re.compile(r"\[\[[^\]]*\]\]")
SENTENCE = re.compile(r"(?<=[.!?])\s+")
PLACES = ("lesson", "child", "youth", "teen", "senior")

# The three directions (DR-0795), as the house's own sentences. A model that
# leaves one out of a place is named in the report; the join then sends the
# reader there in these fixed words, so no reader is sent nowhere.
DIRECTIONS = {
    "lesson": {
        "parents": "Parents, ask your children what they heard in {t}.",
        "children": "Children, ask your mom or dad what {t} means in your home.",
        "friends": "Tell a friend about it this week and ask what they see.",
    },
    "child": {
        "parents": "Moms and dads, ask your kids what they learned today.",
        "children": "Kids, ask your mom or dad to tell you more about it.",
        "friends": "Tell a friend what you learned and ask what they think.",
    },
    "youth": {
        "parents": "Parents, ask your children what stood out to them in {t}.",
        "children": "Ask your mom or dad what this looked like when they were your age.",
        "friends": "Tell a friend one thing you learned and ask what they see in it.",
    },
    "teen": {
        "parents": "Parents, ask your children where they see {t} in their own week.",
        "children": "Ask your mom or dad how they have had to live this out themselves.",
        "friends": "Talk with a friend about it and ask where they would push back.",
    },
    "senior": {
        "parents": "Grandparents, ask your grandchildren what they understand of {t}.",
        "children": "Ask your family to tell you plainly what they heard in it.",
        "friends": "Tell a friend of many years what you read and ask what they have seen.",
    },
}

# Two fixed lines per movement for each list, used only to reach the standard.
TALKING_POINTS = (
    "Turn to the part named {t}. What does the Word show there, and where do you see it in your own week?",
    "Which verse in {t} would you read to a friend this week, and why that one?",
)
BENEFITS = (
    "You will be able to say what the Word shows in {t}.",
    "You will have a verse from {t} ready when the question comes up at home.",
)


def plain(title):
    """A title as it can sit inside a sentence: no mark that ends one."""
    return re.sub(r"[.!?\"“”]", "", str(title or "this lesson")).strip().title()


def send_everyone(talk, title):
    """The kept talk part with every missing direction added in the house's words.

    Returns (talk, added) where added names each "place: direction" the model
    left out. A part the join cannot stand on (None) stays None.
    """
    if not isinstance(talk, dict):
        return talk, []
    t = plain(title)
    out, added = dict(talk), []
    for place in PLACES:
        text = str(out.get(place) or "").strip()
        for gap in gates._missing_directions(text):
            text = (text + " " + DIRECTIONS[place][gap].format(t=t)).strip()
            added.append(f"{place}: {gap}")
        out[place] = text
    return out, added


def bank(sound, read, floor):
    """A quiz reader that keeps the sound questions of every attempt, each once
    (DR-1908: a build was lost to "3 questions; the standard is 6" on both asks).
    `read(obj)` is the one-reply reader; once the kept questions reach the floor
    the joined quiz is read, and until then the reply's own faults are named."""
    kept = []

    def clean(q):  # the strict check names no fault in this question alone
        return sound(q) and not [
            f for f in read({"questions": [q]})[1] if f.startswith("question 1 ")
        ]

    def reader(obj):
        qs = obj.get("questions") if isinstance(obj, dict) else None
        for q in qs if isinstance(qs, list) else []:
            if clean(q) and (q["q"], q["options"]) not in [
                (k["q"], k["options"]) for k in kept
            ]:
                kept.append(q)
        if len(kept) >= floor:
            return read({"questions": list(kept)})
        return read(obj)

    return reader


FIGURE = re.compile(r"\d\s*%|DR-\d{4}")
ELLIPSIS = re.compile(r"\.{2,}|…")


def trim_to(
    tellings, count, ceiling, counts=None, key="child_sentences_cut_for_length"
):
    """The tellings with whole sentences taken from the end of the longest one
    until `count(tellings)` (the words of the finished telling) is at or under
    `ceiling`. A sentence carrying a verse tag is never taken, and every
    telling keeps three sentences. Returns the list unchanged when it fits."""
    out, cut = [str(t or "") for t in tellings], 0
    for _ in range(600):
        if count(out) <= ceiling:
            break
        order = sorted(range(len(out)), key=lambda i: -len(out[i].split()))
        for i in order:
            pieces = [x for x in SENTENCE.split(out[i]) if x.strip()]
            spare = [j for j in range(len(pieces) - 1, 2, -1) if "[[" not in pieces[j]]
            if spare:
                del pieces[spare[0]]
                out[i] = " ".join(pieces)
                cut += 1
                break
        else:
            break
    if cut and counts is not None:
        counts[key] = counts.get(key, 0) + cut
    return out


def scrub(text, counts=None):
    """The model's own words with what it must never type taken out: every
    double quotation mark (the join alone quotes, and only Scripture), and any
    sentence carrying a timestamp or a record id. Tags are left as written.
    `counts` (a dict) is told what was taken."""
    t = str(text or "")
    marks = sum(t.count(q) for q in DOUBLE_QUOTES)
    for q in DOUBLE_QUOTES:
        t = t.replace(q, "")
    # A run of dots the app's pacer drops (measured 2026-12-15: "TOGETHER. ... Parents"
    # failed the repo's pacing test). After a word it ends the sentence; alone it goes.
    dots = len(ELLIPSIS.findall(t))
    t = re.sub(r"(?<=[A-Za-z0-9\]])[ \t]*(?:\.{2,}|…)", ".", t)
    t = re.sub(r"[ \t]*(?:\.{2,}|…)[ \t]*", " ", t)
    t = re.sub(r"\.[ \t]*\.(?=\s|$)", ".", t)
    t = gates.voice_text(gates.BRACKETED_TIME.sub("", t), [])
    kept, cut, named, figures = [], 0, 0, 0
    for block in t.split("\n"):
        line = []
        for s in SENTENCE.split(block):
            if s.strip() and gates.clutter_words(TAG.sub("", s)):
                cut += 1
            elif FIGURE.search(TAG.sub("", s)):
                # The quotation gate refuses a stated percentage or a record id
                # (measured 2026-12-15, build d0ddff23: four tellings, one figure).
                figures += 1
            elif s.strip() and gates.god_shapes(TAG.sub("", s)):
                # The generic name the voice repair will not convert: the sentence goes.
                named += 1
            else:
                line.append(s)
        kept.append(" ".join(line))
    if counts is not None:
        if figures:
            counts["sentences_cut_for_a_percentage"] = (
                counts.get("sentences_cut_for_a_percentage", 0) + figures
            )
        if dots:
            counts["runs_of_dots_removed"] = (
                counts.get("runs_of_dots_removed", 0) + dots
            )
        if named:
            counts["sentences_cut_for_the_generic_name"] = (
                counts.get("sentences_cut_for_the_generic_name", 0) + named
            )
        if marks:
            counts["quotation_marks_removed"] = (
                counts.get("quotation_marks_removed", 0) + marks
            )
        if cut:
            counts["sentences_cut_for_a_timestamp"] = (
                counts.get("sentences_cut_for_a_timestamp", 0) + cut
            )
    return "\n".join(kept).strip()


def fill_lists(lists, movement_titles, floors):
    """The kept lists, topped up to the standard with fixed lines that name a
    movement. Returns (lists, added) where added says how many of each the
    code wrote. A part the join cannot stand on (None) stays None."""
    if not isinstance(lists, dict):
        return lists, {}
    out, added = dict(lists), {}
    for key, lines in (("talkingPoints", TALKING_POINTS), ("benefits", BENEFITS)):
        have = [x for x in (out.get(key) or []) if isinstance(x, str) and x.strip()]
        spare = [line.format(t=plain(t)) for line in lines for t in movement_titles]
        want = int(floors.get(key, 0))
        while len(have) < want and spare:
            have.append(spare.pop(0))
            added[key] = added.get(key, 0) + 1
        out[key] = have
    return out, added


# Where a long sentence may be cut in two for a child: (the join, what the new sentence starts with).
BREAKS = (
    (", and then ", "Then "),
    (", and ", ""),
    (", but ", "But "),
    (", so ", "So "),
    ("; ", ""),
    (", because ", "That is because "),
    (", which ", "It "),
    (" and then ", "Then "),
    (" because ", "That is because "),
    (" so that ", "This is so that "),
    (", when ", "That is when "),
    (", like ", "It is like "),
    (", just as ", "It is just as "),
    (", while ", "At the same time, "),
    (", even ", "Even "),
    (", or ", "Or "),
    (": ", ""),
    (", ", ""),
)


CLAUSE = re.compile(
    r" (and|but|so) (?=(?:they|he|she|we|it|you|the|this|that|his|her|their|our|your|Yahweh|Jesus)\b)"
)


def _halve(sentence, limit):
    words = sentence.split()
    if len(words) <= limit:
        return [sentence]
    for join, lead in BREAKS:
        at = sentence.find(join, len(sentence) // 4)
        if at < 0:
            continue
        a, b = sentence[:at].strip(), sentence[at + len(join) :].strip()
        if len(a.split()) < 4 or len(b.split()) < 4 or a.count("[[") != a.count("]]"):
            continue
        b = lead + (b if lead else b[:1].upper() + b[1:])
        return _halve(a + ".", limit) + _halve(b, limit)
    # A joining word with no comma, cut only where a new clause plainly starts.
    m = CLAUSE.search(sentence, len(sentence) // 4)
    if m:
        a, b = sentence[: m.start()].strip(), sentence[m.end() :].strip()
        if (
            len(a.split()) >= 4
            and len(b.split()) >= 4
            and a.count("[[") == a.count("]]")
        ):
            lead = {"but": "But ", "so": "So "}.get(m.group(1).lower(), "")
            return _halve(a + ".", limit) + _halve(
                lead + (b if lead else b[:1].upper() + b[1:]), limit
            )
    return [sentence]


def short_sentences(text, limit=12):
    """A child's telling with each long sentence cut at a joining word, so it
    reads lower with every word kept. Returns (text, cuts). Tags are whole."""
    out, cuts = [], 0
    for block in str(text or "").split("\n"):
        line = []
        for s in SENTENCE.split(block):
            parts = _halve(s, limit)
            cuts += len(parts) - 1
            line.extend(parts)
        out.append(" ".join(line))
    return "\n".join(out), cuts


# A long word a child's telling can say in a short one, meaning kept. Whole words only.
SIMPLER = {
    "understand": "know",
    "understands": "knows",
    "understood": "knew",
    "important": "key",
    "everyone": "all people",
    "everybody": "all people",
    "everything": "all things",
    "something": "a thing",
    "sometimes": "at times",
    "different": "not the same",
    "however": "but",
    "therefore": "so",
    "especially": "most of all",
    "difficult": "hard",
    "carefully": "with care",
    "completely": "fully",
    "immediately": "at once",
    "beautiful": "lovely",
    "actually": "really",
    "remember": "keep in mind",
    "another": "one more",
    "example": "case",
    "decided": "chose",
    "believing": "trusting",
    "instead of": "not",
    "understanding": "knowing",
    "correctly": "right",
    "properly": "right",
    "exactly": "just",
    "nowadays": "now",
    "according to": "by",
    "everywhere": "in all places",
    "probably": "likely",
    "finally": "at last",
    "usually": "most times",
}
_SIMPLER = re.compile(
    r"\b(" + "|".join(sorted(SIMPLER, key=len, reverse=True)) + r")\b", re.IGNORECASE
)


def simpler_words(text):
    """(text, swaps): each long word in SIMPLER said the short way, outside tags."""
    swaps = [0]

    def swap(m):
        swaps[0] += 1
        new = SIMPLER[m.group(1).lower()]
        return new[:1].upper() + new[1:] if m.group(1)[:1].isupper() else new

    out = "".join(
        piece if piece.startswith("[[") else _SIMPLER.sub(swap, piece)
        for piece in re.split(r"(\[\[[^\]]*\]\])", str(text or ""))
    )
    return out, swaps[0]


def for_a_child(text, measure, ceiling, counts=None):
    """The telling as written while it reads at or under the ceiling. Over it,
    the long sentences are cut at joining words, more tightly each pass, and
    last the long words are said the short way; the first form that reads
    under the ceiling is kept. `measure(text)` is the reading grade."""
    g = measure(text)
    if not text or g is None or g <= ceiling:
        return text
    best, cuts, swaps = text, 0, 0
    for limit in (12, 9, 7, 5):
        best, cuts = short_sentences(text, limit)
        if measure(best) <= ceiling:
            break
    else:
        best, swaps = simpler_words(best)
    if counts is not None:
        for key, n in (
            ("child_sentences_cut_in_two", cuts),
            ("child_long_words_said_short", swaps),
        ):
            if n:
                counts[key] = counts.get(key, 0) + n
    return best
