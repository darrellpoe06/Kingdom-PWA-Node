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


STORY_OPENING = "This is an openly made-up story."
STORY_PART_WORDS = (
    110  # asked for 130 to 180; the app's own floor is 60 (gates.STORY_WORDS)
)
# ONE PLACE, AND ONLY WHAT BELONGS THERE (DR-2030). Measured 2026-12-17 on L468:
# asked for "a scene in another country ... a market" and handed the lesson's
# whole outline, the tower set both stories to retelling the lesson: students of
# an American university stood in a Lagos market quoting the lesson's own
# theologian. Three lessons in a row were "a market in Lagos". The place is now
# chosen in code, the story is handed ONE verse to picture and never the
# outline, and what the lesson names is refused inside it.
STORY_SCENES = (
    (
        "light",
        (
            "a school yard at recess",
            "a family kitchen on a Saturday morning",
            "a corner shop on a busy afternoon",
            "a ball field after practice",
            "a bus stop on the way to work",
            "a barber shop on a Friday",
            "a back-yard garden in spring",
            "a church kitchen before a shared meal",
        ),
    ),
    (
        "solemn",
        (
            "a fishing village on the coast of Ghana",
            "a hillside farm in Ethiopia",
            "a harbour town in Jamaica",
            "a market in Lagos, Nigeria",
            "a weaving town in Guatemala",
            "a rice village in Vietnam",
            "a sheep farm in the hills of Scotland",
            "a tea farm in Kenya",
            "a river town in Brazil",
            "a well in the desert of Jordan",
            "a mountain village in Peru",
            "a shipyard town in Poland",
        ),
    ),
)
_STORY_RULES = (
    "The story is openly made up, the way Jesus taught in parables: it pictures the verse and never explains it. "
    "Invent the people and give them ordinary first names that belong to the place. Never name Darrell, Poe, a real "
    "person, a real company, a real school or a real church. Everything in the story belongs to that one place: its "
    "work, its food, its weather, its money, its troubles. Nothing from another country enters it. Nobody in the "
    "story talks about a lesson, a debate, a book, a teacher or an idea: they face one ordinary trouble of their "
    "own (a debt, a harvest, a quarrel, a journey, a promise) and what they choose pictures the verse. Tell what "
    "happened, in order, in plain sentences: who they were, what was at stake, what they chose, what came of it. "
    "Say each thing once: no sentence and no phrase comes twice. Type no quotation mark at all: say what a person "
    "said without quoting it. Place no tag inside the story."
)


def story_scene(i, title):
    """The story's tone and its one place, chosen in code so the same lesson
    always gets the same place and lessons do not all get the same one."""
    tone, scenes = STORY_SCENES[i]
    return tone, scenes[sum(ord(c) for c in str(title or "")) % len(scenes)]


_NAME = re.compile(r"\b[A-Z][a-z]+(?:\s+(?:[A-Z]\.|[A-Z][a-z]+)){1,3}|\b[A-Z]{3,}\b")
_NOT_A_NAME = re.compile(
    r"^(?:The|A|An|This|That|These|Those|What|Why|How|When|Where|Who|In|On|Of|For|And|But|Is|Are)\b"
    r"|Yahweh|Jesus|Christ|Holy Spirit|Word|Lord|God|Scripture|Bible|Father|Son\b|Lamb|Part\b|KJV"
)


def lesson_names(*texts):
    """The people, schools and works the lesson names: a parable invents its
    own people, so none of these belongs inside it."""
    out = []
    for m in _NAME.finditer(" ".join(str(t or "") for t in texts)):
        name = re.sub(r"\s+", " ", m.group(0)).strip()
        if not _NOT_A_NAME.search(name) and name not in out:
            out.append(name)
    return out


def _runs(text, n):
    words = re.findall(r"[a-z']+", str(text or "").lower())
    return [" ".join(words[k : k + n]) for k in range(max(0, len(words) - n + 1))]


def story_faults(body, names=(), other=""):
    """What makes a story a retelling: a name the lesson carries, a phrase said
    twice, or the other story's own words."""
    told = body[len(STORY_OPENING) :] if body.startswith(STORY_OPENING) else body
    out = [
        "the story names {}, which the lesson names; invent the people and the place".format(
            n
        )
        for n in names
        if re.search(r"\b{}\b".format(re.escape(n)), told)
    ][:3]
    seen, twice = set(), []
    for run in _runs(told, 5):
        if run in seen and run not in twice:
            twice.append(run)
        seen.add(run)
    if twice:
        out.append("the story says '{}' twice; say each thing once".format(twice[0]))
    shared = [r for r in _runs(told, 6) if r in set(_runs(other, 6))] if other else []
    if shared:
        out.append(
            "the story repeats the other story ('{}'); tell a different one".format(
                shared[0]
            )
        )
    return out


def story_once(body, names=(), other=""):
    """The story with each sentence standing once, and no sentence that carries
    a name from the lesson: whole sentences taken out in code, never cut."""
    said = {
        re.sub(r"[^a-z ]", "", x.lower()).strip()
        for x in SENTENCE.split(str(other or ""))
    }
    said.discard(re.sub(r"[^a-z ]", "", STORY_OPENING.lower()).strip())
    kept = []
    for sent in SENTENCE.split(str(body or "").strip()):
        key = re.sub(r"[^a-z ]", "", sent.lower()).strip()
        if not key or key in said:
            continue
        if any(re.search(r"\b{}\b".format(re.escape(n)), sent) for n in names):
            continue
        said.add(key)
        kept.append(sent)
    return " ".join(kept)


_STORY_SHAPE = re.compile(
    r"TITLE:\s*(.*?)\s*VERSE:\s*(.*?)\s*STORY:\s*(.*)", re.DOTALL | re.IGNORECASE
)


def story_prompt(i, title, lines, verses, taken=""):
    """One story to a call, in plain text: asked for as JSON two at a time the
    tower wrote 41 to 56 words each, twice (trial 2479c8d1, 2026-12-16). It is
    handed one verse and one place, never the lesson's outline (DR-2030)."""
    tone, scene = story_scene(i, title)
    return "\n\n".join(
        [
            f"TASK: STORY {i + 1} OF 2. A {tone} made-up story set in {scene}.",
            "THE VERSE THE STORY PICTURES\n" + verses,
            (
                "Reply in exactly this shape, three labels and nothing else:\nTITLE: a short title\nVERSE: the tag "
                "above, like [[Proverbs 11:1]]\nSTORY: the story, 130 to 180 words, nine to twelve sentences"
            ),
            _STORY_RULES
            + (
                f" The other story is called '{taken}': write other people and another trouble."
                if taken
                else ""
            ),
        ]
    )


def story_more_prompt(i, title, told, need):
    return "\n\n".join(
        [
            f"TASK: CARRY ON STORY {i + 1} OF 2, set in {story_scene(i, title)[1]}.",
            "THE STORY SO FAR (do not repeat it)\n" + told,
            (
                f"Write {need + 20} to {need + 60} MORE words that carry the same story on from its last sentence to "
                "its end: what the person did next and what came of it. New sentences only, no label, no heading."
            ),
            _STORY_RULES,
        ]
    )


def _story_words(text):
    return re.sub(
        r"\s+", " ", scrub(TAG.sub("", str(text or "")).replace("\n", " "))
    ).strip()


def story_of(text, canon, i=0):
    """(entry or None, faults) for one story as the tower typed it: its words
    scrubbed in code, opened as openly made up, its verse the corpus's own."""
    m = _STORY_SHAPE.search(str(text or ""))
    if not m:
        return None, [f"story {i + 1} is not in the TITLE / VERSE / STORY shape"]
    title = re.sub(r"[\"“”*#]", "", m.group(1)).strip().rstrip(".")
    said = re.sub(r"^\s*\[\[\s*|\s*\]\]\s*$", "", m.group(2).strip())
    body = _story_words(m.group(3))
    if body.startswith(STORY_OPENING):
        body = body[len(STORY_OPENING) :].strip()
    entry = {
        "kind": "parable",
        "tone": STORY_SCENES[i][0],  # the tone alone; the place is story_scene's
        "title": title,
        "body": f"{STORY_OPENING} {body}",
    }
    got = canon(said) if said else None  # (the KJV's own reference, the verse) or None
    entry["verse"] = got[0] if got else ""
    faults = [
        f for f in gates.story_problems(entry, i) if "words; the standard" not in f
    ]
    if not entry["verse"]:
        faults.append(f"story {i + 1} names no verse from the table")
    return entry, faults


def story_short(entry):
    """How many words a story is short of what was asked (0 when it is long enough)."""
    return max(0, STORY_PART_WORDS - len(entry["body"].split()))


def stories_part(run, outline, lines, table, canon):
    """The lesson's two parables: each its own part, carried on once when it is
    short, and None unless BOTH are sound (a lesson is not joined around one)."""
    refs = []
    for r in list(outline["anchor"]) + [
        m["refs"][0] for m in outline["movements"] if m["refs"]
    ]:
        if r not in refs:
            refs.append(r)
    names = lesson_names(outline["title"], lines)
    out = []
    for i in range(gates.STORIES_MIN):
        taken = out[0]["title"] if out else ""
        other = out[0]["body"] if out else ""
        verse = refs[min(i, len(refs) - 1) : min(i, len(refs) - 1) + 1]

        def read(text, i=i, other=other):
            entry, faults = story_of(text, canon, i)
            if entry and not faults and story_short(entry) > 40:
                faults = [
                    f"story {i + 1} is {len(entry['body'].split())} words; write 130 to 180"
                ]
            if entry:
                faults = list(faults) + story_faults(entry["body"], names, other)
            return entry, faults

        entry = run.part(
            f"story-{i + 1}",
            story_prompt(i, outline["title"], lines, table(verse), taken),
            None,
            predict=600,
            read=read,
        )
        if not entry:
            return None
        entry = dict(entry, body=story_once(entry["body"], names, other))
        need = story_short(entry)
        if need:
            more = run.part(
                f"story-{i + 1}-more",
                story_more_prompt(i, outline["title"], entry["body"], need),
                lambda t, need=need: (
                    []
                    if len(_story_words(t).split()) >= need
                    else [f"{len(_story_words(t).split())} more words; at least {need}"]
                ),
                predict=400,
                tries=1,
            )
            if more:
                entry = dict(
                    entry,
                    body=story_once(
                        entry["body"] + " " + _story_words(more), names, other
                    ),
                )
        if (
            gates.story_problems(entry, i)
            or not entry["verse"]
            or (taken and entry["title"] == taken)
        ):
            return None
        out.append(entry)
    return {"stories": out}


# AN EXPLANATION THE JOIN LEAVES STANDING (DR-1929). scrub() takes out a sentence
# that carries a percentage, a record id or the generic name. Measured 2026-12-16,
# build 13d56e83 (L408, pull request 3171): four of six explanations were cut to
# nothing and the app refused the lesson for a test with no explanation.
EXPLAIN_WORDS = 3


def quiz_prompt(outline, lines, table):
    refs = []
    for m in outline["movements"]:
        refs += [x for x in m["refs"][:3] if x not in refs]
    return "\n\n".join(
        [
            "TASK: THE QUIZ for the lesson '{}', as ONE JSON object and nothing else.".format(
                outline["title"]
            ),
            "THE MOVEMENTS\n" + lines,
            "VERSES YOU MAY PLACE IN AN EXPLANATION\n" + table(refs[:18]),
            (
                '{"questions": [exactly 6: {"q": "the question", "options": [4 different short answers], '
                '"answer": the number 0 to 3 of the right option, "explain": "one or two sentences"}]}'
            ),
            (
                "One question to a movement, on what the Word shows there. EVERY question is answered by a verse in the "
                "table above, and its explanation names that verse as Book Chapter:Verse or places its tag (ONE tag at "
                "most). Never ask about a claim of the source that no verse states (a person's looks, a number, a history, "
                "an opinion): the quiz tests the Word, not the video. The three wrong options are plainly wrong: never two "
                "options that mean nearly the same thing. Put the right answer in a different place each time. Write no "
                "percentage in an explanation, and name Him Yahweh there, never by the generic name."
            ),
        ]
    )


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


# THE ADULT LESSON IS HELD TO WHAT THE CHILD'S TELLING CAN CARRY (DR-1930). The
# repo wants the child's own words at half the adult's or more, and the app
# keeps the child under 2,000 words, so a long adult lesson cannot pass however
# full the child's telling is. Measured 2026-12-16 on three live builds refused
# by fullLevels: child shares 0.33, 0.47 and 0.49 (the last with six movements,
# 78 calls, 1,511 s). The floor is 0.5; this aims past it.
ADULT_PER_CHILD = 0.54
ADULT_CUT = "adult_sentences_cut_for_the_childs_share"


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


# CAPITALS ARE THE JOIN'S (DR-1936). The app and the parity measure both read a
# run of words in capitals as a movement heading. Measured 2026-12-16, build
# 2587b3f6 (L410, pull request 3176): the tower wrote three phrases in capitals
# inside its prose, the lesson read as ten movements, and one of them matched
# nothing, so the lesson scored 0.99 against itself and CI refused it.
SHOUT = re.compile(r"\b[A-Z][A-Z'\u2019]+(?:[ \t]+[A-Z][A-Z'\u2019]*)+\b")


def unshout(text, counts=None):
    """A run of two or more words in capitals, put in title case. One word alone
    (the LORD, KJV) is left as written."""
    runs = []

    def title(m):
        runs.append(1)
        return " ".join(w[0] + w[1:].lower() for w in m.group(0).split())

    out = SHOUT.sub(title, str(text or ""))
    if runs and counts is not None:
        counts["runs_of_capitals_put_in_title_case"] = counts.get(
            "runs_of_capitals_put_in_title_case", 0
        ) + len(runs)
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
    t = gates.voice_text(gates.BRACKETED_TIME.sub("", unshout(t, counts)), [])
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
