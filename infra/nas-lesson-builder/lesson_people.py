#!/usr/bin/env python3
"""
lesson_people.py -- the people a lesson came from, kept beside it (DR-2341).

Darrell 2026-12-24: "Stop cutting out the people I'm sending... Let them say
what they're saying and then just literally explain it with the word." And the
measure of it: "I'm not saying that I need every single point that they list...
the major pieces and the major things that matter... they give us more weedy
information... If they say the same thing 15 times, we don't want to say it 15
times... if something comes and it goes against that, then that would make both
of those more interesting. Now we got to analyze both."

ONE RECORD to a lesson: app/src/lib/lesson-people/<lesson id>.json
  sources   what was sent (title, maker, link, the inbox row it came from)
  people    each one: name, who they are, and what they said that matters --
            the point, the inside detail, a few of their own words, the same
            point for a child, how much it weighs, and the Word around it. The
            app reads each age only what fits it and puts the rest in parts
  works     how the trade or system they describe runs, where it goes crooked,
            what doing it right looks like, and what the Word says to it
  meets     earlier lessons whose people add to this, agree, or go against it

THE MODEL PROPOSES, THIS FILE CHECKS (DR-0076). Their own words are kept only
when the source holds them; a figure the source does not hold is refused; a
name the source does not hold becomes "The speaker"; a point said twice is kept
once; every verse is placed by the corpus, never typed.
"""

import json
import os
import re

import lesson_reality as real
import lesson_staged as st

DIR = "app/src/lib/lesson-people/"
RULES = 2  # raise it when this standard rises: every record under it is looked at again
POINTS_MAX = 12  # major points, not every point
PER_PART = 5
OWN_WORDS_MAX = 14  # a short quotation of them, then our own telling
OWN_WORDS_PER_PERSON = 3
YOUNG_MAX = 40  # the same point for a child
SAME = 0.6  # two points sharing this much are one point
RELATED = 0.10
MEETS_MAX = 3
HOWS = ("adds to", "agrees with", "goes against")
UNNAMED = "The speaker"

STOP = frozenset(
    [
        "a",
        "about",
        "after",
        "all",
        "also",
        "am",
        "an",
        "and",
        "any",
        "are",
        "as",
        "at",
        "be",
        "because",
        "been",
        "before",
        "being",
        "but",
        "by",
        "can",
        "could",
        "did",
        "do",
        "does",
        "doing",
        "done",
        "down",
        "each",
        "even",
        "every",
        "for",
        "from",
        "get",
        "gets",
        "go",
        "goes",
        "going",
        "got",
        "had",
        "has",
        "have",
        "having",
        "he",
        "her",
        "here",
        "hers",
        "him",
        "his",
        "how",
        "i",
        "if",
        "in",
        "into",
        "is",
        "it",
        "its",
        "just",
        "know",
        "like",
        "made",
        "make",
        "makes",
        "many",
        "may",
        "me",
        "more",
        "most",
        "much",
        "must",
        "my",
        "no",
        "not",
        "now",
        "of",
        "off",
        "on",
        "one",
        "only",
        "or",
        "other",
        "our",
        "out",
        "over",
        "own",
        "people",
        "person",
        "really",
        "same",
        "say",
        "says",
        "saying",
        "she",
        "should",
        "so",
        "some",
        "such",
        "than",
        "that",
        "the",
        "their",
        "them",
        "then",
        "there",
        "these",
        "they",
        "thing",
        "things",
        "this",
        "those",
        "through",
        "to",
        "too",
        "two",
        "under",
        "up",
        "us",
        "very",
        "was",
        "way",
        "we",
        "well",
        "were",
        "what",
        "when",
        "where",
        "which",
        "while",
        "who",
        "why",
        "will",
        "with",
        "would",
        "you",
        "your",
    ]
)


def content(text):
    return [
        w
        for w in re.findall(
            r"[a-z][a-z'\u2019]+", str(text or "").lower().replace("\u2019", "'")
        )
        if len(w) > 2 and w not in STOP
    ]


def share(a, b):
    """How much of the shorter text's own words the other also holds."""
    x, y = set(content(a)), set(content(b))
    return len(x & y) / min(len(x), len(y)) if x and y else 0.0


def flat(text):
    return " ".join(
        re.findall(
            r"[a-z0-9]+", str(text or "").lower().replace("\u2019", "").replace("'", "")
        )
    )


NUMBER = re.compile(r"\d[\d,]*(?:\.\d+)?")
_ONES = [
    "zero",
    "one",
    "two",
    "three",
    "four",
    "five",
    "six",
    "seven",
    "eight",
    "nine",
    "ten",
    "eleven",
    "twelve",
    "thirteen",
    "fourteen",
    "fifteen",
    "sixteen",
    "seventeen",
    "eighteen",
    "nineteen",
]
_TENS = ["twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]


def figures_not_in(text, source):
    """The figures `text` states that the source does not hold, digits or words."""
    held = {n.replace(",", "").rstrip(".") for n in NUMBER.findall(source)}
    said = " " + flat(source) + " "
    out = []
    for n in NUMBER.findall(text):
        k = n.replace(",", "").rstrip(".")
        if k in held:
            continue
        if k.isdigit():
            v = int(k)
            word = (
                _ONES[v]
                if v < 20
                else (_TENS[v // 10 - 2] + (" " + _ONES[v % 10] if v % 10 else ""))
                if v < 100
                else None
            )
            if word and " " + word + " " in said:
                continue
        out.append(n)
    return out


def name_held(name, source, credits=()):
    """A name stands when the source, or its public card, carries every part of it."""
    bare = re.sub(r"\([^)]*\)", " ", str(name or ""))
    parts = [
        p
        for p in flat(bare).split()
        if len(p) > 1 and p not in ("the", "and", "mr", "mrs", "ms", "dr", "rev")
    ]
    hay = (
        " "
        + flat(
            source + " " + " ".join(" ".join(str(x) for x in c) for c in credits or ())
        )
        + " "
    )
    return bool(parts) and all(" " + p + " " in hay for p in parts)


def own_words(text, source):
    """A short quotation of them, only when the source holds it word for word."""
    t = str(text or "").strip().strip("\"\u201c\u201d'\u2018\u2019 ").rstrip(",;:")
    n = len(t.split())
    return (
        t
        if 3 <= n <= OWN_WORDS_MAX
        and flat(t)
        and " " + flat(t) + " " in " " + flat(source) + " "
        else ""
    )


def plain(text):
    """Their telling in our words carries no double quotation mark: those are the Word's."""
    return " ".join(
        re.sub(
            "[" + "".join(re.escape(q) for q in st.DOUBLE_QUOTES) + "]",
            "",
            str(text or ""),
        ).split()
    )


# --- what each part may say -----------------------------------------------------


def said_prompt(i, n, rules, instruction):
    return (
        f"TASK: WHAT THE PEOPLE SAID, PART {i} OF {n} OF WHAT WAS SENT.\n\nROW RULES\n{rules}\n\n"
        "These people know this from years of living it and doing it. Keep what they said the way they meant it, even "
        "where you would say otherwise: no softening, no arguing, no Scripture here. The Word answers them in a later part.\n"
        f"- Take only the MAJOR points of this part, at most {PER_PART}: what matters, and what is interesting because it shows from the "
        "inside how a thing really works. Say a point once, however often they repeat it. Leave out greetings, "
        "advertising, and filler.\n"
        "- 'point' is one or two full sentences: what they said, and why they say it.\n"
        "- 'detail' is the inside knowledge that paints the picture: the example, the figure, the story, the step, the "
        "trick of the trade. Empty when they gave none. Never a figure or a fact they did not give.\n"
        f"- 'words' is at most {OWN_WORDS_MAX} of their own words copied exactly, only where how they said it matters; else empty.\n"
        f"- 'young' tells the same point to a child of eight in at most {YOUNG_MAX} words: short sentences, plain words, true, and gentle. "
        "Empty when it is not for a child.\n"
        "- 'weight' is 3 for the heart of what they came to say, 2 for a major support, 1 for a smaller thing.\n"
        "- Leave out a private person's address, phone, accounts, sickness and family trouble.\n"
        f"- 'name' is the name the text gives for whoever said it, exactly; '{UNNAMED}' where it gives none. 'who' is who the text "
        f"says they are and how long they have done it. Never guess either.\n{steer(instruction)}"
        'Return ONE JSON object: {"points": [{"name": "...", "who": "...", "point": "...", "detail": "...", "words": "...", '
        '"young": "...", "weight": 3}]}. An empty list when this part holds nothing that matters.'
    )


def steer(instruction):
    t = " ".join(str(instruction or "").split())
    return (
        "- WHAT DARRELL ASKED OF THIS TELLING (follow it): " + t[:1500] + "\n"
        if t
        else ""
    )


def read_said(obj, source, credits):
    """(the points that stand, the faults worth asking again for)."""
    out, faults = [], []
    rows = obj.get("points") if isinstance(obj, dict) else None
    if not isinstance(rows, list):
        return [], ["the reply holds no list named points"]
    for r in rows[: PER_PART * 2]:
        if not isinstance(r, dict) or not str(r.get("point") or "").strip():
            continue
        point, detail = plain(r.get("point")), plain(r.get("detail"))
        if len(point.split()) < 6:
            faults.append("a point was cut to a few words; write it as a full sentence")
            continue
        made = figures_not_in(point, source)
        if made:
            faults.append(
                "a point gives a figure they did not say: " + ", ".join(made[:3])
            )
            continue
        if detail and figures_not_in(detail, source):
            faults.append(
                "a detail gives a figure they did not say: "
                + ", ".join(figures_not_in(detail, source)[:3])
            )
            detail = ""
        name = " ".join(str(r.get("name") or "").split())
        named = (
            bool(name)
            and name.lower() != UNNAMED.lower()
            and name_held(name, source, credits)
        )
        who = (
            plain(r.get("who"))
            if not figures_not_in(str(r.get("who") or ""), source)
            else ""
        )
        try:
            weight = min(3, max(1, int(r.get("weight") or 2)))
        except (TypeError, ValueError):
            weight = 2
        young = plain(r.get("young"))
        if len(young.split()) > YOUNG_MAX + 15 or figures_not_in(young, source):
            faults.append(
                "a child's telling is too long or gives a figure they did not say"
            )
            young = ""
        out.append(
            {
                "young": young,
                "name": name if named else UNNAMED,
                "who": who,
                "point": point,
                "detail": detail,
                "words": own_words(r.get("words"), source),
                "weight": weight,
            }
        )
    return out, faults


def once_each(points, most=POINTS_MAX):
    """(the major points in the order they were said, how many were not carried).
    A point said again gives its detail to the first telling when that had none."""
    kept, again = [], 0
    for p in points:
        twin = next(
            (
                k
                for k in kept
                if k["name"] == p["name"] and share(k["point"], p["point"]) >= SAME
            ),
            None,
        )
        if twin is None:
            kept.append(dict(p, at=len(kept)))
            continue
        again += 1
        twin["weight"] = max(twin["weight"], p["weight"])
        for k in ("detail", "words", "who", "young"):
            twin[k] = twin.get(k) or p.get(k, "")
    best = sorted(kept, key=lambda p: (-p["weight"], p["at"]))[:most]
    # Every person who spoke keeps their weightiest point, whoever else spoke longer.
    for name in dict.fromkeys(p["name"] for p in kept):
        if not any(p["name"] == name for p in best):
            theirs = min(
                (p for p in kept if p["name"] == name),
                key=lambda p: (-p["weight"], p["at"]),
            )
            count = lambda x: sum(1 for p in best if p["name"] == x)
            spare = [p for p in best if count(p["name"]) > 1]
            if spare:
                best.remove(max(spare, key=lambda p: (-p["weight"], p["at"])))
                best.append(theirs)
    return sorted(best, key=lambda p: p["at"]), again + len(kept) - len(best)


def word_prompt(title, batch, rules, instruction):
    told = "\n".join(
        "{}. {} said: {} {}{}".format(
            i, p["name"], p["point"], p["detail"], real.told(p)
        )
        for i, p in enumerate(batch, 1)
    )
    return (
        f"TASK: THE WORD AROUND WHAT THEY SAID, for the lesson '{title}'.\n\nROW RULES\n{rules}\n\nWHAT THEY SAID\n{told}\n\n"
        "For EACH numbered point write 45 to 110 words that explain it from the Word: what the Word shows about the thing "
        "they are describing, where it stands with them, and where it says otherwise. Do not repeat the point, do not shrink "
        "it, and do not scold the person. Where they name real harm, say it is harm. Where THE RECORD is given, weigh both by the "
        "Word: the Word settles it, over the person, over the record, and over us. Use each verse for what it says in its own chapter. Place one or two verse tags in each, "
        "written [[Book Chapter:Verse]], each as its own sentence; the builder puts the verse in. Never type a verse out. "
        f"Use a different verse for each point.\n{steer(instruction)}"
        f'Return ONE JSON object: {{"word": ["the first", "the second"]}} with exactly {len(batch)} in the same order.'
    )


def read_word(obj, n, corpus, used):
    rows = obj.get("word") if isinstance(obj, dict) else None
    if not isinstance(rows, list) or len(rows) != n:
        return None, [f"return exactly {n} explanations in the list named word"]
    out, faults, here = [], [], set()
    for i, t in enumerate(rows, 1):
        t = str(t or "").strip()
        p = st.text_problems(t, lo=25, hi=170, tags=1, corpus=corpus)
        refs = {
            st.canon_ref(corpus, x)[0] for x in st.tags_in(t) if st.canon_ref(corpus, x)
        }
        if refs and refs <= (used | here):
            p.append("uses only verses already used; bring another")
        here |= refs
        faults += [f"{i}: {x}" for x in p]
        out.append(t)
    return out, faults


WORKS = (
    ("subject", 2, 14),
    ("how", 25, 170),
    ("crooked", 0, 150),
    ("straight", 0, 150),
    ("word", 25, 150),
)


def works_prompt(title, points, rules, instruction):
    told = "\n".join(
        "- {}: {} {}".format(p["name"], p["point"], p["detail"]) for p in points
    )
    return (
        f"TASK: HOW IT WORKS, for the lesson '{title}'.\n\nROW RULES\n{rules}\n\nWHAT THEY SAID\n{told}\n\n"
        "Do these people describe how a trade, an industry, a market or a system runs? If they do not, return "
        '{"subject": ""}. If they do, teach it so a reader who has never been inside could explain it to someone else:\n'
        "- 'subject': the system by name, two to ten words.\n"
        "- 'how': how it runs, step by step: who does what, who pays whom, where the money and the power sit (25 to 150 words).\n"
        "- 'crooked': where people in it cheat, hide or squeeze others, as these people tell it, plainly and without accusing "
        "anyone they did not name; empty if they told of none.\n"
        "- 'straight': what doing it honestly looks like, from what they said; empty if they did not say.\n"
        "- 'word': what the Word shows about this system, placing one or two verse tags written [[Book Chapter:Verse]] as their "
        f"own sentences.\nUse only what they said and what is plainly true of such work. State no figure they did not give.\n{steer(instruction)}"
        'Return ONE JSON object: {"subject": "...", "how": "...", "crooked": "...", "straight": "...", "word": "..."}.'
    )


def read_works(obj, source, corpus):
    if not isinstance(obj, dict):
        return None, ["the reply is not an object"]
    if not str(obj.get("subject") or "").strip():
        return {}, []
    out, faults = {}, []
    for key, lo, hi in WORKS:
        t = str(obj.get(key) or "").strip()
        n = len(t.split())
        if n < lo or n > hi:
            faults.append(f"{key} holds {n} words; {lo} to {hi}")
        if key == "word":
            faults += st.text_problems(t, tags=1, corpus=corpus)
        else:
            t = plain(t)
            faults += [
                f"{key} gives a figure they did not say: {f}"
                for f in figures_not_in(t, source)[:2]
            ]
        out[key] = t
    return out, faults


# --- what we already know -------------------------------------------------------


def told(record):
    """One line a point, everything a kept record's people said."""
    return [
        (p.get("name", ""), s.get("point", "") + " " + s.get("detail", ""))
        for p in record.get("people") or []
        for s in p.get("said") or []
    ]


def related(points, kept, lesson, most=MEETS_MAX):
    """[(their lesson id, name, their point, how near)] -- the nearest earlier
    points about the same matter, one to a lesson. A word that is in every
    record weighs nothing; a rare one weighs most."""
    import math

    lines = [
        (lid, name, text)
        for lid, rec in sorted(kept.items())
        if lid != lesson
        for name, text in told(rec)
    ]
    if not lines:
        return []
    seen = {}
    for _, _, text in lines:
        for w in set(content(text)):
            seen[w] = seen.get(w, 0) + 1
    weigh = lambda w: (
        math.log(1 + len(lines) / seen[w]) if w in seen else math.log(1 + len(lines))
    )
    mine = {w for p in points for w in content(p["point"] + " " + p["detail"])}
    best = {}
    for lid, name, text in lines:
        theirs = set(content(text))
        both = mine & theirs
        if len(both) < 3:
            continue
        near = sum(weigh(w) for w in both) / (sum(weigh(w) for w in theirs) or 1)
        if near >= RELATED and near > best.get(lid, (0,))[0]:
            best[lid] = (near, name, text)
    order = sorted(best.items(), key=lambda kv: (-kv[1][0], kv[0]))[:most]
    return [(lid, name, text, round(near, 3)) for lid, (near, name, text) in order]


def meets_prompt(title, points, near):
    return (
        "TASK: HOW THIS MEETS WHAT WE ALREADY LEARNED, for the lesson '{}'.\n\nWHAT WAS SAID NOW\n{}\n\nWHAT WAS SAID BEFORE\n{}\n\n"
        "For each numbered earlier point say how what was said now meets it: 'adds to', 'agrees with', 'goes against', or "
        "'nothing' when they are not about the same matter. Then 'why' in one or two plain sentences naming both people. "
        "Where they go against each other, lay out both sides fairly and say what would settle it; that is the interesting part.\n"
        'Return ONE JSON object: {{"meets": [{{"n": 1, "how": "adds to", "why": "..."}}]}}.'
    ).format(
        title,
        "\n".join(
            "- {}: {} {}".format(p["name"], p["point"], p["detail"]) for p in points
        ),
        "\n".join(f"{i}. {x[1]}: {x[2]}" for i, x in enumerate(near, 1)),
    )


def read_meets(obj, near):
    rows = obj.get("meets") if isinstance(obj, dict) else None
    if not isinstance(rows, list):
        return None, ["the reply holds no list named meets"]
    out, faults = [], []
    for r in rows:
        if (
            not isinstance(r, dict)
            or not str(r.get("n") or "").isdigit()
            or not 1 <= int(r["n"]) <= len(near)
        ):
            continue
        how = str(r.get("how") or "").strip().lower()
        why = plain(r.get("why"))
        if how not in HOWS:
            continue
        if len(why.split()) < 6:
            faults.append("say why, in a full sentence, for number {}".format(r["n"]))
            continue
        lid, name = near[int(r["n"]) - 1][:2]
        out.append({"lesson": lid, "name": name, "how": how, "why": why})
    return out, faults


# --- the pass -------------------------------------------------------------------


def write(
    ask,
    lesson,
    title,
    source,
    rules,
    corpus,
    credits=(),
    kept=None,
    instruction="",
    sources=(),
    held=None,
    clock=None,
    budget=1500,
    at="",
    writer="",
):
    """(the record or None, the report). `ask` is one call of any writer:
    ask(system, prompt, as_json, predict, timeout) -> (text, usage)."""
    import time

    run = st.Run(ask, corpus, clock=clock or time.monotonic, budget=budget, held=held)
    source, rules = str(source or ""), rules or "- (none)"
    stopped, record, left_out = "", None, 0
    try:
        chunks, unread = st.split_teaching(source)
        points = []
        for i, c in enumerate(chunks, 1):
            head = said_prompt(i, len(chunks), rules, instruction)
            got = run.part(
                f"said-{i}",
                head
                + "\n\n"
                + st._studied("THE PART", st.fit(head, c, 1400, run.system)),
                None,
                as_json=True,
                predict=1400,
                read=lambda o: read_said(o, source, credits),
            )
            points += got or []
        points, left_out = once_each(points)
        if not points:
            return None, dict(
                run.report(),
                stopped="",
                why="nothing they said could be read from the source",
            )
        looked, answered = real.look_up(
            run, title, points, source, figures_not_in, plain
        )
        used = set()
        for i in range(0, len(points), 3):
            batch = points[i : i + 3]
            got = run.part(
                f"word-{i // 3 + 1}",
                word_prompt(title, batch, rules, instruction),
                None,
                as_json=True,
                predict=1100,
                read=lambda o, b=batch, u=used: read_word(o, len(b), corpus, u),
            )
            for p, t in zip(batch, got or []):
                p["word"] = st.render(t, corpus, [])
                used |= {
                    st.canon_ref(corpus, x)[0]
                    for x in st.tags_in(t)
                    if st.canon_ref(corpus, x)
                }
        works = run.part(
            "works",
            works_prompt(title, points, rules, instruction),
            None,
            as_json=True,
            predict=1000,
            read=lambda o: read_works(o, source, corpus),
        )
        if works:
            works = dict(works, word=st.render(works.get("word", ""), corpus, []))
        before = None
        if works:
            before = run.part(
                "before",
                real.before_prompt(title, points, works, rules, steer(instruction)),
                None,
                as_json=True,
                predict=1000,
                read=lambda o: real.read_before(
                    o, source, corpus, figures_not_in, plain
                ),
            )
            if before:
                before = dict(before, word=st.render(before["word"], corpus, []))
        near, meets = related(points, kept or {}, lesson), []
        if near:
            meets = (
                run.part(
                    "meets",
                    meets_prompt(title, points, near),
                    None,
                    as_json=True,
                    predict=600,
                    read=lambda o: read_meets(o, near),
                )
                or []
            )
        people = []
        for p in points:
            who = next((x for x in people if x["name"] == p["name"]), None)
            if who is None:
                who = {"name": p["name"], "who": p["who"], "said": []}
                people.append(who)
            who["who"] = who["who"] or p["who"]
            line = {"point": p["point"], "weight": p["weight"]}
            if p.get("young"):
                line["young"] = p["young"]
            if p["detail"]:
                line["detail"] = p["detail"]
            if (
                p["words"]
                and sum(1 for s in who["said"] if s.get("words")) < OWN_WORDS_PER_PERSON
            ):
                line["words"] = p["words"]
            if p.get("real"):
                line["real"] = p["real"]
            line["word"] = p.get("word", "")
            who["said"].append(line)
        record = {"lesson": lesson, "sources": list(sources), "people": people}
        if works:
            record["works"] = works
        if before:
            record["before"] = before
        if meets:
            record["meets"] = meets
        record["written"] = {
            # Not looked up yet (no library answered, or no time): it is due another look.
            "rules": RULES if answered else RULES - 1,
            "looked_up": looked,
            "at": at,
            "by": writer,
            "asked": " ".join(str(instruction or "").split())[:400],
            "smaller_points_left_in_the_source": left_out,
            "source_words": len(source.split()),
            "characters_past_the_window": unread,
        }
    except st.Stopped as e:
        stopped = str(e)
    faults = (
        problems(record, source, corpus, credits) if record else ["stopped: " + stopped]
    )
    return (record if not faults else None), dict(
        run.report(), stopped=stopped, faults=faults
    )


SPAN = re.compile(r'"([^"]+)" \(([^()]+)\)')


def problems(record, source, corpus, credits=()):
    """The gate: what would make this record untrue or empty. [] when it stands."""
    p = []
    if not isinstance(record, dict) or not record.get("people"):
        return ["no one is kept"]
    said = [(who, s) for who in record["people"] for s in who.get("said") or []]
    if not said:
        return ["no one says anything"]
    if len(said) > POINTS_MAX + len(record["people"]):
        p.append(f"{len(said)} points; the major ones only")
    for who, s in said:
        tag = "{}: {}".format(who["name"], s["point"][:50])
        if who["name"] != UNNAMED and not name_held(who["name"], source, credits):
            p.append("a name the source does not hold: " + who["name"])
        if s.get("words") and not own_words(s["words"], source):
            p.append("words they did not say, " + tag)
        if figures_not_in(
            " ".join((s["point"], s.get("detail", ""), s.get("young", ""))), source
        ):
            p.append("a figure they did not give, " + tag)
        if any(q in s["point"] + s.get("detail", "") for q in st.DOUBLE_QUOTES):
            p.append("double quotation marks belong to the Word, " + tag)
        p += verse_problems(s.get("word", ""), corpus, tag)
    for i, (a, x) in enumerate(said):
        if any(b is a and share(x["point"], y["point"]) >= SAME for b, y in said[:i]):
            p.append("the same point twice: " + x["point"][:50])
    if record.get("works"):
        p += verse_problems(record["works"].get("word", ""), corpus, "how it works")
    return p + real.problems(record, source, verse_problems, corpus)


def verse_problems(text, corpus, tag):
    spans = SPAN.findall(text or "")
    if not spans:
        return ["no verse stands around it, " + tag]
    out = []
    for quoted, ref in spans:
        got = st.canon_ref(corpus, ref)
        if not got or got[1] != quoted:
            out.append(f"not the verse at {ref}, {tag}")
    bare = SPAN.sub("", text)
    if any(q in bare for q in st.DOUBLE_QUOTES):
        out.append("a quotation with no reference, " + tag)
    return out


def quality(record):
    """What a reader gets from it: points that carry the inside detail, their own words,
    a child's telling, how the trade works, and who it was set beside."""
    said = [s for p in record.get("people") or [] for s in p.get("said") or []]
    return (
        2 * sum(1 for s in said if s.get("detail"))
        + sum(1 for s in said if s.get("words"))
        + sum(1 for s in said if s.get("young"))
        + len(said)
        + (4 if record.get("works") else 0)
        + 2 * len(record.get("meets") or [])
        + real.weight(record)
    )


def better(new, old):
    """A second telling replaces the first only when it gives more and loses no one who spoke."""
    names = lambda r: {p["name"] for p in r.get("people") or [] if p["name"] != UNNAMED}
    return quality(new) > quality(old) and names(old) <= names(new)


# --- one ask for any writer -----------------------------------------------------


def ask_with(w):
    """One call of writer `w`, a tower asked in parts or any other asked whole."""
    if callable(getattr(w, "ask_part", None)):
        return w.ask_part

    def ask(system, prompt, as_json, predict, timeout):
        tail = "\n\nReturn only the JSON object." if as_json else ""
        r = w.send(system + "\n\n" + prompt + tail, timeout)
        return r.get("text", ""), r.get("usage") or {}

    return ask


def load_kept(root):
    """{lesson id: record} from a checkout."""
    d, out = os.path.join(root, DIR), {}
    for f in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if f.endswith(".json"):
            try:
                with open(os.path.join(d, f), encoding="utf-8") as fh:
                    out[f[:-5]] = json.load(fh)
            except (OSError, ValueError):
                continue
    return out


def as_file(record):
    return json.dumps(record, ensure_ascii=False, indent=1) + "\n"
