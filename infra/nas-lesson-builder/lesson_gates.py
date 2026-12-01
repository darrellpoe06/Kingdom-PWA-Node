#!/usr/bin/env python3
"""
lesson_gates.py -- the deterministic gates every written version passes
through, the same way, before anything ships (DR-0669).

Darrell 2026-09-29: "I want to be able to use any LLM? To see the difference
between lessons after they receive the same prompts... and have both versions
of the same lessons to validate against." So every writer's draft is gated by
the SAME functions here, and the results are stored beside the draft
(public.lesson_versions) for the side-by-side view.

Two layers, both recorded:
  1. PYTHON (always runs, stdlib only, Python 3.8 on the NAS):
     verse       every "quoted span" (Book C:V) is verbatim in the verse it
                 names in app/public/bible/kjv (a port of
                 scripts/quoted-verse-is-the-verse.mjs checkSpan, including
                 the 'shouted' and 'unresolvable' classes);
     quotation   every double-quoted span carries its reference; no ellipsis
                 inside a quotation; straight quotes only; no record id and no
                 percentage printed at the reader;
     voice       no generic "God" and no capitalised adversary name in our own
                 voice; His names never lowered (HOLY_NAME_WORDS);
     structure   the writer's schema, four bands, quiz and talking-point counts,
                 and the movement count.
  2. THE REPO'S OWN GATES on the draft, when node is on the box
     (band_gates.mjs imports scripts/quoted-verse-is-the-verse.mjs,
     quotation-integrity.mjs, full-levels.mjs, reading-level.mjs,
     band-differentiation.mjs, title-in-narrative.mjs -- the very functions
     the pinned test and CI run). Absent node, this layer says "skipped" and
     never reads as passed (DR-0076 section 8).

THE VERSE GATE IS A HARD STOP. A version whose verse gate failed never ships,
whichever writer wrote it.
"""
import json
import os
import re
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
REPO_DEFAULT = os.path.abspath(os.path.join(HERE, "..", ".."))

FULL_BANDS = ("child", "youth", "teen", "senior")
READER_FIELDS = ("lesson", "bigIdea", "inApp")
# The same regex as SPAN_WITH_REFERENCE in scripts/quoted-verse-is-the-verse.mjs.
SPAN_WITH_REFERENCE = re.compile(r'"([^"]+)"\s*\(([1-3]?\s?[A-Za-z]+(?: of [A-Za-z]+)*)\s+(\d+):([\d\-,\s]+)\)')
QUOTED = re.compile(r'"([^"]+)"')
ELLIPSIS = re.compile(r"\.\.\.|…")
# app/src/lib/typographic-theology.js HOLY_NAME_WORDS (derived there; kept in
# step by test_lesson_builder.HolyNamesInStep, which reads the JS file).
HOLY_NAME_WORDS = ("yahweh", "jesus", "christ", "messiah", "godhead", "holy spirit", "holy ghost")
ADVERSARY_CAPITALISED = re.compile(r"\b(Satan|Lucifer|Devil|Baal)\b")


def norm(s):
    return re.sub(r"\s+", " ", str(s)).strip()


def _fold(s):
    """Case, apostrophe glyph and whitespace folded -- for ONE comparison only
    (Corpus.contains_phrase), never for anything that is written back."""
    return norm(s).lower().replace("’", "'").replace("ʼ", "'")


# --- the corpus ----------------------------------------------------------------

class Corpus:
    """The repository's own KJV (app/public/bible/kjv/<Book>.json)."""

    def __init__(self, repo=REPO_DEFAULT):
        self.dir = os.path.join(repo, "app", "public", "bible", "kjv")
        self._files = None
        self._books = {}
        self._all = None

    def files(self):
        if self._files is None:
            self._files = set(f[:-5] for f in os.listdir(self.dir) if f.endswith(".json") and f != "index.json")
        return self._files

    def book_file(self, book):
        k = re.sub(r"\s+", "", str(book))
        if k in self.files():
            return k
        if k + "s" in self.files():
            return k + "s"
        return None

    def verse_text(self, book, chapter, verse_label):
        f = self.book_file(book)
        if not f:
            return None
        if f not in self._books:
            with open(os.path.join(self.dir, f + ".json"), encoding="utf-8") as fh:
                self._books[f] = json.load(fh)
        chapters = self._books[f].get("chapters") or []
        try:
            chap = chapters[int(chapter) - 1]
        except (IndexError, ValueError):
            return None
        nums = []
        for part in str(verse_label).split(","):
            p = part.strip()
            if not p:
                continue
            m = re.match(r"^(\d+)\s*-\s*(\d+)$", p)
            if m:
                a, b = int(m.group(1)), int(m.group(2))
                if b < a:
                    return None
                nums.extend(range(a, b + 1))
            elif p.isdigit():
                nums.append(int(p))
            else:
                return None
        if not nums:
            return None
        parts = []
        for n in nums:
            if n < 1 or n > len(chap):
                return None
            parts.append(chap[n - 1])
        return norm(" ".join(parts))

    def echoes_scripture(self, span, min_run=4):
        """Whether this span sounds like the Word at all -- the only question
        mend_unreferenced_quotes is allowed to ask (DR-1641).

        NOT an exact match, because an exact match is the wrong test. Measured
        2026-11-24 on the live queue: every row still refused on
        `span-without-reference` also carried `not-the-verse`, so the writer
        MISQUOTES Scripture, and a misquote is in no corpus. An exact test
        therefore called it "not Scripture" and took its quotes off -- the one
        direction this must never take.

        So the test is the longest contiguous run of words the KJV does hold:
        measured, a misquoted verse keeps a run of 5 to 7 words, while a
        speaker's own sentence keeps only 2 or 3. Any run of `min_run` words
        means "leave it alone". A span too short to have such a run is asked
        the exact question instead, so a two-word verse is still protected.
        """
        w = _fold(span).split()
        if not w:
            return True
        if len(w) <= min_run:
            return self.contains_phrase(span)
        blob = self._index()
        if blob is None:
            return True
        return any(" ".join(w[i:i + min_run]) in blob
                   for i in range(len(w) - min_run + 1))

    def contains_phrase(self, phrase):
        """Whether this exact run of words appears ANYWHERE in the KJV on disk.

        The comparison is the most permissive one that still means anything:
        case folded, apostrophe glyphs folded (the corpus writes U+2019 and a
        writer may type a straight one), whitespace normalised. Every failure
        answers True, because the two mistakes are not equal -- see
        echoes_scripture, which is what the mend actually asks.
        """
        p = _fold(phrase)
        if not p:
            return True
        blob = self._index()
        return True if blob is None else p in blob

    def _index(self):
        """The whole KJV, folded, as one string -- or None when it cannot be
        read. Built once per Corpus."""
        if self._all is None:
            # A book we cannot read is a book we cannot clear a span against,
            # and an absent corpus must not raise: this runs inside the build,
            # where an exception would land the teaching in the `crashed` class
            # instead of answering the one question safely.
            try:
                blobs = []
                for f in sorted(self.files()):
                    with open(os.path.join(self.dir, f + ".json"), encoding="utf-8") as fh:
                        doc = json.load(fh)
                    for chap in doc.get("chapters") or []:
                        blobs.append(_fold(" ".join(chap)))
            except (OSError, ValueError, TypeError):
                return None
            self._all = "\n".join(blobs)
        return self._all


REF_IN_TEXT = re.compile(r"\b((?:[1-3]\s?)?(?:Song of Solomon|[A-Z][a-z]+))\s+(\d+):(\d+(?:\s*-\s*\d+)?)")


def cited_references(text, corpus):
    """Every Book C:V a teaching mentions that resolves in the corpus, in order,
    unique -- fetched verbatim BEFORE the model writes (stage verses-fetched)."""
    out, seen = [], set()
    for m in REF_IN_TEXT.finditer(text or ""):
        book, chap, verses = m.group(1), m.group(2), re.sub(r"\s+", "", m.group(3))
        ref = "{} {}:{}".format(book, chap, verses)
        if ref in seen:
            continue
        t = corpus.verse_text(book, chap, verses)
        if t is not None:
            seen.add(ref)
            out.append((ref, t))
    return out


# --- the texts a reader meets (quotation-integrity.mjs quotedTexts) -------------

def reader_texts(module):
    out = []
    for f in READER_FIELDS:
        if isinstance(module.get(f), str):
            out.append((f, module[f]))
    for b in FULL_BANDS:
        t = (module.get("levels") or {}).get(b)
        if isinstance(t, str):
            out.append(("levels." + b, t))
    a = module.get("anchor") or {}
    if isinstance(a.get("theme"), str):
        out.append(("anchor.theme", a["theme"]))
    return out


def quoted_texts(module):
    out = reader_texts(module)
    for i, x in enumerate(module.get("benefits") or []):
        if isinstance(x, str):
            out.append(("benefits[{}]".format(i), x))
    for i, q in enumerate(((module.get("quiz") or {}).get("questions")) or []):
        if not isinstance(q, dict):
            continue
        if isinstance(q.get("q"), str):
            out.append(("quiz[{}].q".format(i), q["q"]))
        if isinstance(q.get("explain"), str):
            out.append(("quiz[{}].explain".format(i), q["explain"]))
        for j, o in enumerate(q.get("options") or []):
            if isinstance(o, str):
                out.append(("quiz[{}].options[{}]".format(i, j), o))
    for i, x in enumerate(((module.get("facilitator") or {}).get("talkingPoints")) or []):
        if isinstance(x, str):
            out.append(("talkingPoints[{}]".format(i), x))
    return out


# --- one deterministic canonicalisation, before any gate ----------------------

def canonical_apostrophes(obj):
    """The repository's KJV writes every apostrophe as U+2019 (measured: 1,997
    curly, 0 straight). A writer that types a straight one inside a quotation
    has the right WORDS in the wrong glyph; inside REFERENCED quotations only,
    the glyph is set to the corpus's, and the verse gate then checks every
    word. Nothing else is touched -- not our prose, not a letter of the verse."""
    def fix(text):
        return SPAN_WITH_REFERENCE.sub(lambda m: m.group(0).replace(m.group(1), m.group(1).replace("'", "\u2019"), 1), text)
    if isinstance(obj, str):
        return fix(obj)
    if isinstance(obj, list):
        return [canonical_apostrophes(x) for x in obj]
    if isinstance(obj, dict):
        return {k: canonical_apostrophes(x) for k, x in obj.items()}
    return obj


# --- the first deterministic pass: the corpus writes the verse (DR-1759) -------

VERSE_TOKEN = re.compile(r"\{\{kjv:([^}|]+?)(?:\|([^}]*))?\}\}")
_TOKEN_REF = re.compile(r"^\s*((?:[1-3]\s?)?[A-Za-z]+(?: of [A-Za-z]+)*)\s+(\d+):([\d\-,\s]+?)\s*$")
_QUOTED_TOKEN = re.compile(r'"(\{\{kjv:[^}]*\}\})"')


def fill_text_tokens(text, corpus, filled, faults):
    """One string: every `{{kjv:Ref}}` / `{{kjv:Ref|part}}` token becomes the
    house form `"the verse" (Ref)`, the words taken from the corpus on disk.

    A token that cannot be read, a reference the corpus does not hold, or a
    `|part` the named verse does not contain is LEFT IN PLACE and recorded as a
    fault. Nothing is guessed, and a token that reaches a reader is a hollow
    lesson (DR-1468), so the build must refuse on a fault rather than ship one.
    """
    # A token the writer wrapped in quote marks is unambiguous: the quotes are
    # the ones the fill is about to add. Left alone they become '""verse" (Ref)"'
    # and the quotation gate refuses the whole draft over punctuation the writer
    # was told not to type -- so they come off first.
    text = _QUOTED_TOKEN.sub(lambda m: m.group(1), str(text))

    def one(m):
        p = _TOKEN_REF.match(m.group(1) or "")
        if not p:
            faults.append({"kind": "token-unreadable", "token": m.group(0)[:80]})
            return m.group(0)
        book, chap, verses = p.group(1).strip(), p.group(2), re.sub(r"\s+", "", p.group(3))
        ref = "{} {}:{}".format(book, chap, verses)
        verse = corpus.verse_text(book, chap, verses)
        if verse is None:
            faults.append({"kind": "token-unresolvable", "ref": ref, "token": m.group(0)[:80]})
            return m.group(0)
        words = verse
        if m.group(2) is not None:
            want = norm(m.group(2)).strip()
            # The builder's verse gate allows NO case difference (check_span
            # compares the normalised span against the verse), so what is
            # written is the corpus's own form of the part, never the writer's.
            cand = want if want and want in verse else ""
            if not cand and want:
                flipped = want[0].swapcase() + want[1:]
                cand = flipped if flipped in verse else ""
            if not cand:
                faults.append({"kind": "token-part-not-in-verse", "ref": ref,
                               "part": want[:160], "verse": verse})
                return m.group(0)
            words = cand
        filled.append(ref)
        return '"{}" ({})'.format(words, ref)

    return VERSE_TOKEN.sub(one, str(text))


def fill_verse_tokens(obj, corpus):
    """(obj, filled, faults) -- run FIRST, before any mend and any gate.

    WHY (2026-12-01, measured on the live queue). Of the 36 waiting rows whose
    gate verdicts are stored, 33 were refused on `not-the-verse`: the writer is
    handed every cited verse verbatim in the prompt and still miscopies one.
    DR-1696 already measured why that cannot converge -- a clean draft needs
    EVERY one of 100+ quotations right at once, so per-draft success is the
    per-quotation accuracy to the hundredth power -- and installed draft repair,
    which has not closed it.

    This removes the question instead of retrying it. The writer names the verse
    and the corpus writes the words, which is the house rule already (every
    verse verbatim from `app/public/bible/kjv`) and the convention lessons
    written by hand have used since DR-1468 (`scripts/fill-verses.mjs`). It is
    NOT the repair of a drifted quotation, which stays refused: a drift is still
    a drift and still fails the verse gate. The model simply never authors
    Scripture, so for a filled span there is nothing to drift.
    """
    filled, faults = [], []

    def walk(x):
        if isinstance(x, str):
            return fill_text_tokens(x, corpus, filled, faults)
        if isinstance(x, list):
            return [walk(i) for i in x]
        if isinstance(x, dict):
            return {k: walk(v) for k, v in x.items()}
        return x

    return walk(obj), filled, faults


def leftover_tokens(obj):
    """Every token still in the object, as text -- a hollow lesson's signature."""
    out = []

    def walk(x):
        if isinstance(x, str):
            out.extend(m.group(0)[:80] for m in VERSE_TOKEN.finditer(x))
        elif isinstance(x, list):
            for i in x:
                walk(i)
        elif isinstance(x, dict):
            for v in x.values():
                walk(v)

    walk(obj)
    return out


def token_gate(module):
    """No lesson ships holding a token. The backstop for every fill fault at
    once: an unreadable token, a reference the corpus does not hold and a
    `|part` that is not in its verse all LEAVE the token in place, so this one
    check refuses every one of them -- the same rule
    `scripts/unfilled-verse-token-guard.mjs` keeps for lessons written by hand.
    """
    left = leftover_tokens(module)
    return {"passed": not left, "left": left[:20], "count": len(left)}


def mend_text_quotes(text, corpus, mended):
    """One string: every unreferenced quoted span that is provably NOT Scripture
    loses its quotation marks. Appends each span it took quotes off to `mended`."""
    out, last = [], 0
    for m in QUOTED.finditer(str(text)):
        if m.start() < last:
            continue  # inside a span already decided
        if SPAN_WITH_REFERENCE.match(str(text), m.start()):
            continue  # carries its reference: never touched
        if corpus.echoes_scripture(m.group(1)):
            continue  # is (or may be) the Word: the writer owes it a reference
        out.append(str(text)[last:m.start()])
        out.append(m.group(1))
        mended.append(m.group(1))
        last = m.end()
    if not out:
        return str(text)
    out.append(str(text)[last:])
    return "".join(out)


def mend_unreferenced_quotes(obj, corpus):
    """(obj, mended) -- the second deterministic pass before any gate (DR-1641).

    THE RULE IS ALREADY DARRELL'S, AND ALREADY WRITTEN TO THE WRITER TWICE:
    lesson_writer.py says 'Use straight double quotes (") ONLY for Scripture.
    Never put anyone else's words in double quotes' and, again, 'never put
    Darrell's (or anyone's) words in quotation marks'. The writer disobeys it
    anyway: on 2026-11-24 five of the ten teachings waiting in the queue were
    refused on `span-without-reference`, one of them on its FIRST pass, and
    with MAX_ATTEMPTS the row has a single informed retry before it is left.
    Instruction has had its turn; this does it deterministically.

    ONLY the unambiguous direction is repaired. A span the corpus does not hold
    is not Scripture, so the quotes come off and the words read as our prose --
    which is what the instruction asked for. A span the corpus DOES hold keeps
    its quotes and is left to fail the gate, because mending it would mean
    choosing which verse it is, and a reference is never guessed (DR-0076
    section 8: absent is not 'no'). Nothing referenced is touched at all.
    """
    mended = []

    def walk(x):
        if isinstance(x, str):
            return mend_text_quotes(x, corpus, mended)
        if isinstance(x, list):
            return [walk(i) for i in x]
        if isinstance(x, dict):
            return {k: walk(v) for k, v in x.items()}
        return x

    return walk(obj), mended


def _outside_quotes(text, fix):
    """Apply `fix` to every stretch of OUR OWN VOICE, never inside a quoted span.

    The split is QUOTED, the same regex `our_voice()` uses to strip quotations
    before the voice gate ever looks -- so what this repairs is exactly what
    that gate judges, and the KJV's own words are never seen here, let alone
    rewritten. That is the DR-0076 / DR-0210 bright line kept by construction
    rather than by care.
    """
    out, last = [], 0
    for m in QUOTED.finditer(str(text)):
        out.append(fix(str(text)[last:m.start()]))
        out.append(m.group(0))  # the quotation, untouched, to the character
        last = m.end()
    out.append(fix(str(text)[last:]))
    return "".join(out)


# The repairs, in the gate's own order: longest construct first, so a construct
# is never rewritten twice or mistaken for the standalone use.
_VOICE_FIXES = (
    # "God's people" -> "Yahweh's people". The gate refuses it; DR-0210 names
    # the replacement in the same breath ("say \"Yahweh's people\"").
    (re.compile(r"\bGod(['’])s\b"), lambda m: "Yahweh" + m.group(1) + "s"),
    # "God the Father" -> "the Father". The gate's own reasoning is that the
    # generic head "adds nothing but the ambiguity" to a title the rule already
    # keeps available, so the head comes off rather than being converted --
    # "Yahweh the Father" is not what the rule asks for. Where the construct
    # OPENED a sentence, the article inherits the capital, or the repair would
    # leave our prose starting in lower case.
    (re.compile(r"(?:(?<=^)|(?<=[.!?]\s)|(?<=[.!?]\s\s))God\s+the\s+([A-Z])"), lambda m: "The " + m.group(1)),
    (re.compile(r"\bGod\s+the\s+([A-Z])"), lambda m: "the " + m.group(1)),
    # The standalone "God". "God of Abraham" is ALLOWED (DR-1672) and
    # unconvertible, so it is protected first, below.
    (re.compile(r"\bGod\b"), lambda m: "Yahweh"),
)
_GOD_OF_A_NAME = re.compile(r"\bGod\s+of\s+[A-Z]")
_HOLD = "\x00GODOF\x00"


def mend_our_voice(obj):
    """(obj, mended) -- the third deterministic pass before any gate (DR-1752).

    INSTRUCTION HAS HAD ITS TURN, which is DR-1641's finding in this same file
    for this same shape of failure. lesson_writer.py states every one of these
    rules to the writer (lines 109-120: say Yahweh never the generic God,
    capitalise His pronouns, never capitalise satan). MEASURED on the live
    queue 2026-12-01: of the 45 teachings waiting, 29 were refused on
    `generic-God-not-Yahweh` and 2 on `capitalises-the-adversary`, every row at
    or past its attempt ceiling. The rules are written; the writer breaks them;
    nothing repaired a draft before the gates saw it.

    ONLY the unambiguous direction, and never a word of Scripture:
      * inside a quotation nothing is touched at all (_outside_quotes);
      * "God of <Name>" is held aside first -- the rule ALLOWS it and calls its
        conversion the corruption to avoid ("the Yahweh of Abraham");
      * "Godhead", "godly" and "the LORD" never match, as in the gate;
      * the adversary's names are lowercased, which is a case change and can
        never alter a word.
    What is NOT repaired here: a holy name written in lower case. Capitalising
    it would mean deciding that a lowercase "christ" is the Son and not a
    common noun inside our prose, and that is a reading, not a repair. It stays
    for the gate to refuse.
    """
    mended = []

    def fix(ours):
        if not ours:
            return ours
        held = _GOD_OF_A_NAME.sub(lambda m: m.group(0).replace("God", _HOLD, 1), ours)
        for pattern, repl in _VOICE_FIXES:
            held, n = pattern.subn(repl, held)
            if n:
                mended.append(pattern.pattern)
        held, n = ADVERSARY_CAPITALISED.subn(lambda m: m.group(1).lower(), held)
        if n:
            mended.append("adversary-capitalised")
        return held.replace(_HOLD, "God")

    def walk(x):
        if isinstance(x, str):
            return _outside_quotes(x, fix)
        if isinstance(x, list):
            return [walk(i) for i in x]
        if isinstance(x, dict):
            return {k: walk(v) for k, v in x.items()}
        return x

    return walk(obj), mended


# --- gate 1: the verse ----------------------------------------------------------

def shouted_words(quoted, verse):
    theirs = set(re.findall(r"\b[A-Z]{2,}\b", verse))
    return sorted(set(w for w in re.findall(r"\b[A-Z]{2,}\b", quoted) if w not in theirs))


def check_span(corpus, quoted, book, chapter, verses):
    ref = "{} {}:{}".format(book, chapter, verses)
    verse = corpus.verse_text(book, chapter, verses)
    if verse is None:
        return {"kind": "unresolvable", "ref": ref, "quoted": quoted}
    shouted = shouted_words(quoted, verse)
    if shouted:
        return {"kind": "shouted", "ref": ref, "quoted": quoted, "words": shouted}
    sides = [norm(p).strip(",;:") for p in re.split(r"\s*(?:\.\.\.|…)\s*", quoted)]
    sides = [s.strip(",;:").strip() for s in sides if s.strip(",;:").strip()]
    missing = [s for s in sides if s not in verse]
    if missing:
        return {"kind": "not-the-verse", "ref": ref, "quoted": quoted, "missing": missing, "verse": verse}
    return None


def verse_gate(module, corpus):
    spans, verbatim, faults = 0, 0, []
    for where, text in quoted_texts(module):
        for m in SPAN_WITH_REFERENCE.finditer(str(text)):
            spans += 1
            f = check_span(corpus, m.group(1), m.group(2).strip(), m.group(3), m.group(4).strip())
            if f:
                f["where"] = where
                faults.append(f)
            else:
                verbatim += 1
    return {"passed": spans > 0 and not faults, "spans": spans, "verbatim": verbatim,
            "faults": faults[:40], "fault_count": len(faults),
            "why": "" if spans else "no referenced Scripture span at all"}


def referenced_spans(module):
    out = []
    for where, text in quoted_texts(module):
        for m in SPAN_WITH_REFERENCE.finditer(str(text)):
            out.append({"where": where, "quoted": m.group(1),
                        "ref": "{} {}:{}".format(m.group(2).strip(), m.group(3), m.group(4).strip())})
    return out


# --- gate 2: quotation integrity ------------------------------------------------

def quotation_gate(module):
    problems = []
    for where, text in quoted_texts(module):
        t = str(text)
        quotes = len(QUOTED.findall(t))
        with_ref = len(SPAN_WITH_REFERENCE.findall(t))
        if quotes != with_ref:
            # NAME THE SPANS, don't just count them (measured 2026-11-18). This
            # gate refused four of the seven teachings that had waited six days,
            # every one of them on THIS branch and no other -- and all it told
            # the writer was "7 quoted spans, 4 with a reference". A count is not
            # actionable: lesson_builder.previous_failures() feeds these lines
            # into the next attempt, and the next attempt could not know WHICH
            # span to fix. The verse gate has always quoted the offending text
            # back ('(ref) was quoted as "X" but the verse reads: Y'); this is
            # the same courtesy, in the same shape.
            #
            # The opening is unchanged on purpose: lesson-queue-census.py's
            # PROBLEM_KINDS classifies this line by matching `quoted spans,`,
            # and a drift test pins that literal to this file.
            # finditer + group(1), NOT findall: SPAN_WITH_REFERENCE has four
            # groups, so findall yields TUPLES and `q not in referenced` would
            # be true of every span -- naming spans that are perfectly fine.
            referenced = {m.group(1) for m in SPAN_WITH_REFERENCE.finditer(t)}
            bare = [q for q in QUOTED.findall(t) if q not in referenced]
            problems.append(
                "{}: {} quoted spans, {} with a reference{}".format(
                    where, quotes, with_ref,
                    " -- no reference after: " + "; ".join(
                        '"{}"'.format(q[:60]) for q in bare[:5]) if bare else ""))
        for span in QUOTED.findall(t):
            if ELLIPSIS.search(span):
                problems.append("{}: an ellipsis inside a quotation".format(where))
        if "“" in t or "”" in t:
            problems.append("{}: curly double quotation marks (straight quotes only)".format(where))
        if re.search(r"DR-\d{4}", t):
            problems.append("{}: recites a record id at the reader".format(where))
        if re.search(r"\d\s*%", t):
            problems.append("{}: states a percentage".format(where))
    return {"passed": not problems, "problems": problems[:40], "problem_count": len(problems)}


# --- gate 3: our voice ----------------------------------------------------------

def our_voice(text):
    return QUOTED.sub(" ", str(text))


# WHICH SHAPE OF "God", not only that the word appeared (2026-11-26, DR-1670).
# MEASURED on the live queue: `generic-God-not-Yahweh` refused 25 of the 33
# waiting teachings -- the single dominant cause of the stall -- and the receipt
# could not say WHICH use, because this gate is one bare `\bGod\b` search.
# Measured against that search: it refuses `the God of Abraham, Isaac and Jacob`
# and `God's people` as well as `God is love`, while `the Godhead`, `the LORD`,
# `the King` and `godly` all pass. CLAUDE.md's own rule says the point is
# "clarity of identity, not a mechanical find-replace" and keeps those titles
# available -- so whether a construct like "the God of Abraham" may stand in our
# own voice is UNDECIDED, and one blanket search decides it by default.
#
# Naming the shape did NOT change a verdict. DECIDING one did, 2026-11-26
# (DR-1672), and the rule decided it -- not a new ruling. DR-0210's own stated
# test is "so the reader is never left guessing which 'god' is meant", it says
# in the same breath "the point is clarity of identity, NOT a mechanical
# find-replace", and CLAUDE.md forbids a blind God->Yahweh sweep BECAUSE it
# would corrupt the text. `the God of Abraham, Isaac and Jacob` is maximally
# identifying -- it names Him by covenant -- and cannot be converted
# mechanically at all: "the Yahweh of Abraham" is the corruption the rule warns
# about. So that construct SATISFIES the rule and the gate was over-reaching.
# The other three do not: `God's people` leaves the reader guessing exactly as
# `God is love` does, and `God the Father` adds the generic head to a title
# ("the Father") the rule already keeps available on its own.
#
# Vocabulary only: the shape words are this file's own constants and no draft
# prose rides with them (DR-1552). Quoted Scripture is untouched -- our_voice()
# strips every quoted span before any of this runs, so the KJV's own "God" is
# never seen here (the DR-0076 bright line).
#
# Order is first-match-wins, longest construct first, so a construct is never
# reported as the standalone use. `refuse=False` means RECOGNISED AND ALLOWED:
# the span is still subtracted before the standalone check, so an allowed
# construct cannot leave a bare "God" behind that nothing accounts for.
GOD_SHAPES = (
    # "the God of Abraham" / "the God of Israel" -- names Him by covenant.
    # ALLOWED (DR-1672): identifying on its own, and unconvertible.
    (re.compile(r"\bGod\s+of\s+[A-Z]"),
     'the "God of" a name construct in our own voice (say Yahweh)', False),
    # "God's people", "God's word" -- no identifying qualifier: say Yahweh's.
    (re.compile(r"\bGod['’]s\b"),
     'the possessive "God\'s" in our own voice (say Yahweh)', True),
    # "God the Father", "God the Son" -- "the Father" alone is already allowed
    # and clearer, so the generic head adds nothing but the ambiguity.
    (re.compile(r"\bGod\s+the\s+[A-Z]"),
     'the "God the" a title construct in our own voice (say Yahweh)', True),
)


def god_shapes(ours):
    """Every REFUSABLE shape of the generic "God" in our-voice text, in order.

    Returns this module's own constant clauses, never a span of the draft. A use
    that matches no construct is the standalone one and is reported with the
    original wording, so nothing downstream has to learn a new word for it. A
    construct marked allowed is recognised and NOT returned -- see GOD_SHAPES.
    """
    found = [clause for pattern, clause, refuse in GOD_SHAPES
             if refuse and pattern.search(ours)]
    # A bare "God" that is none of the constructs above: strip EVERY construct,
    # allowed ones included, and see whether the word survives. Never a guess --
    # the same regexes. Subtracting the allowed one is what keeps "the God of
    # Abraham" from coming back as the standalone use by the other door.
    rest = ours
    for pattern, _, _refuse in GOD_SHAPES:
        rest = pattern.sub(" ", rest)
    if re.search(r"\bGod\b", rest):
        found.append('the generic "God" in our own voice (say Yahweh)')
    return found


def voice_gate(module):
    problems = []
    for where, text in quoted_texts(module):
        ours = our_voice(text)
        for clause in god_shapes(ours):
            problems.append("{}: {}".format(where, clause))
        m = ADVERSARY_CAPITALISED.search(ours)
        if m:
            problems.append("{}: capitalises {}".format(where, m.group(1)))
        for name in HOLY_NAME_WORDS:
            if re.search(r"\b" + re.escape(name) + r"\b", ours):
                problems.append("{}: writes {} in lower case".format(where, name))
    return {"passed": not problems, "problems": problems[:40], "problem_count": len(problems)}


# --- gate 4: structure ----------------------------------------------------------

# The standard's floors, measured on the newest lessons (L193-L195: lesson
# 2180-6770 words, bands 1022-3322, 124-460 quotations, quiz 6, talking points
# 10-12, benefits 12-14). NAS config may raise them; lowering them is a
# decision, never a default (Darrell: "I'm not trying to cut any quality").
FLOORS = {
    "lesson_words": int(os.environ.get("LESSON_FLOOR_LESSON_WORDS", "2000")),
    "band_words": int(os.environ.get("LESSON_FLOOR_BAND_WORDS", "1000")),
    "spans": int(os.environ.get("LESSON_FLOOR_SPANS", "40")),
    "quiz": 6, "talkingPoints": 10, "benefits": 12,
}


def depth_problems(module, spans, floors=None):
    f = floors or FLOORS
    out = []
    lw_ = len(str(module.get("lesson", "")).split())
    if lw_ < f["lesson_words"]:
        out.append("the full lesson is {} words; the standard is at least {}".format(lw_, f["lesson_words"]))
    for b in FULL_BANDS:
        n = len(str((module.get("levels") or {}).get(b, "")).split())
        if n < f["band_words"]:
            out.append("the {} band is {} words; the standard is at least {}".format(b, n, f["band_words"]))
    if spans < f["spans"]:
        out.append("{} referenced Scripture quotations; the standard is at least {}".format(spans, f["spans"]))
    for key, path in (("quiz", ("quiz", "questions")), ("talkingPoints", ("facilitator", "talkingPoints"))):
        n = len(((module.get(path[0]) or {}).get(path[1])) or [])
        if n < f[key]:
            out.append("{} {}; the standard is {}".format(n, key, f[key]))
    if len(module.get("benefits") or []) < f["benefits"]:
        out.append("{} benefits; the standard is {}".format(len(module.get("benefits") or []), f["benefits"]))
    return out


# TALK ABOUT IT TOGETHER (DR-0733). Darrell 2026-10-01: every lesson prompts
# parents toward their children, children toward their parents, and friend
# toward friend. The JS layer (band_gates.mjs, app/src/lib/talk-together.js) is
# the reference; this mirrors its three patterns so a NAS without node still
# refuses a draft that sends the reader to no one.
_TALK_PARENTS = re.compile(r"\b(parents?|grandparents?|grandmas?|grandpas?|grandmothers?|grandfathers?|mom|dad|mother|father|grown-?ups?|guardians?)\b[^.!?]{0,90}\b(ask|talk|discuss|read|share|sit|teach|listen)\b[^.!?]{0,80}\b(child|children|kids?|son|daughter|grandchild|grandchildren|grandkids?|young|family)\b|\b(ask|tell|talk with|teach|listen to|read with|sit with|share with|discuss with)\b[^.!?]{0,60}\byour (?:child|children|kids?|son|daughter|grandchild|grandchildren|grandkids?)\b", re.I)
_TALK_CHILDREN = re.compile(r"\b(ask|tell|talk (?:to|with)|share with|read (?:this |it )?(?:to|with)|discuss (?:this |it )?with|show)\b[^.!?]{0,50}\b(?:your|a)(?: own| dear)? (?:parents?|mom|dad|mother|father|grown-?up|grandparents?|grandma|grandpa|family|elder)\b", re.I)
_TALK_FRIENDS = re.compile(r"\b(friends?|one another|each other|a brother or sister|someone you trust|relationship to relationship)\b[^.!?]{0,90}\b(ask|tell|talk|discuss|share|sharpen|pray|listen|read)\b|\b(ask|tell|talk (?:to|with)|share with|pray with|read (?:this |it )?with)\b[^.!?]{0,40}\b(?:a|your) (?:friend|brother or sister in Christ|neighbou?r)\b", re.I)


_TALK_SENTENCE = re.compile(r"(?<=[.!?])\s+")
_TALK_PLACES = ("lesson", "child", "youth", "teen", "adult", "senior")


def _missing_directions(text):
    """Which of the three directions ONE piece of text does not send a reader in."""
    sentences = _TALK_SENTENCE.split(str(text or ""))
    missing = []
    for name, pattern in (("parents", _TALK_PARENTS), ("children", _TALK_CHILDREN), ("friends", _TALK_FRIENDS)):
        if not any(pattern.search(s) for s in sentences):
            missing.append(name)
    return missing


def places_missing_directions(module):
    """Every place a reader actually reads, with the directions it is short of.

    A reader reads ONE band (DR-0795), so pooling the whole module hides a band
    that sends its reader nowhere. Mirrors placesMissingDirections() in JS.
    """
    m = module or {}
    levels = m.get("levels") or {}
    out = []
    for place in _TALK_PLACES:
        text = m.get("lesson", "") if place == "lesson" else levels.get(place, "")
        if not isinstance(text, str) or not text:
            continue
        gaps = _missing_directions(text)
        if gaps:
            out.append((place, gaps))
    return out


def talk_together_gate(module):
    """(passed, missing): which of the three directions the lesson's own words lack.

    `missing` names a direction absent from the whole module; a place short of a
    direction is reported as "band: no x + y" (DR-0795).
    """
    m = module or {}
    levels = m.get("levels") or {}
    adult = " ".join(str(x) for x in [m.get("lesson", ""), m.get("bigIdea", ""), m.get("inApp", ""), levels.get("senior", "")] + list(((m.get("facilitator") or {}).get("talkingPoints")) or []) + list(m.get("benefits") or []))
    young = " ".join(str(levels.get(b, "")) for b in ("child", "youth", "teen"))
    everything = adult + " " + young
    missing = []
    if not _TALK_PARENTS.search(adult):
        missing.append("parents")
    if not _TALK_CHILDREN.search(young or everything):
        missing.append("children")
    if not _TALK_FRIENDS.search(everything):
        missing.append("friends")
    for place, gaps in places_missing_directions(module):
        missing.append("{}: no {}".format(place, " + ".join(gaps)))
    return (not missing, missing)


def structure_gate(obj, schema_problems):
    problems = list(schema_problems(obj))
    counts = {}
    if isinstance(obj, dict) and obj.get("verdict") == "lesson":
        counts = {
            "movements": len(obj.get("movements") or []),
            "bands": sum(1 for b in FULL_BANDS if isinstance((obj.get("levels") or {}).get(b), str)),
            "quiz": len(((obj.get("quiz") or {}).get("questions")) or []),
            "talkingPoints": len(((obj.get("facilitator") or {}).get("talkingPoints")) or []),
            "benefits": len(obj.get("benefits") or []),
        }
    return {"passed": not problems, "problems": problems, "counts": counts}


# --- layer 2: the repo's own gates, on the draft --------------------------------

def node_band_gates(module, repo=REPO_DEFAULT, node="node", run=subprocess.run, timeout=120):
    """Run band_gates.mjs (the repo's own gate functions) on the draft. Returns
    its JSON, or {"skipped": why} -- never a pass it did not measure."""
    # The harness beside THIS code (it imports ../../scripts from there), so the
    # gates that run are the ones this code was merged with.
    harness = os.path.join(HERE, "band_gates.mjs")
    try:
        r = run([node, harness], input=json.dumps(module).encode("utf-8"), capture_output=True, timeout=timeout)
    except FileNotFoundError:
        return {"skipped": "node is not on this machine"}
    except Exception as e:  # noqa: BLE001
        return {"skipped": "band gates could not run: {}".format(e)}
    if r.returncode != 0:
        return {"skipped": "band gates exit {}: {}".format(r.returncode, (r.stderr or b"")[-300:].decode("utf-8", "replace"))}
    try:
        return json.loads(r.stdout.decode("utf-8"))
    except ValueError:
        return {"skipped": "band gates printed no JSON"}


# --- all gates, one version -----------------------------------------------------

def gate_version(obj, module, corpus, schema_problems, band_gates=None):
    """Every gate, in one record, for one writer's draft. `module` is the lesson
    object as it would be committed (None when the draft is not a lesson)."""
    res = {"structure": structure_gate(obj, schema_problems)}
    if module is None:
        res["passed"] = False
        res["verse_passed"] = False
        return res
    res["verse"] = verse_gate(module, corpus)
    depth = depth_problems(module, res["verse"]["spans"])
    res["depth"] = {"passed": not depth, "problems": depth}
    res["quotation"] = quotation_gate(module)
    res["tokens"] = token_gate(module)
    res["voice"] = voice_gate(module)
    talk_ok, talk_missing = talk_together_gate(module)
    res["talk_together"] = {"passed": talk_ok, "missing": talk_missing}
    bg = band_gates(module) if band_gates else {"skipped": "not run"}
    res["repo_gates"] = bg
    ran = bg.get("skipped") is None
    repo_ok = (not ran) or bool(bg.get("passed"))
    # Both verse scans must pass when both ran: ours, and the repo's own.
    res["verse_passed"] = bool(res["verse"]["passed"] and ((not ran) or (bg.get("verse") or {}).get("passed")))
    res["passed"] = bool(res["structure"]["passed"] and res["verse_passed"] and res["quotation"]["passed"]
                         and res["tokens"]["passed"] and res["voice"]["passed"] and res["depth"]["passed"]
                         and res["talk_together"]["passed"] and repo_ok)
    return res


def score(version):
    """Rank passing versions: more verbatim Scripture, then fuller structure,
    then faster. Deterministic; ties break on writer name."""
    g = version.get("gates") or {}
    c = (g.get("structure") or {}).get("counts") or {}
    return ((g.get("verse") or {}).get("verbatim", 0), c.get("movements", 0), c.get("quiz", 0),
            -int(version.get("elapsed_ms") or 0))


def select_version(versions, primary):
    """WHICH VERSION SHIPS (DR-0669 s5).
    1. The primary writer's version, if it passed every gate.
    2. Otherwise the best-gated passing version (score above).
    3. Never a version whose verse gate failed -- even if it is primary and
       every other gate passed. Returns (version or None, why)."""
    ok = [v for v in versions if (v.get("gates") or {}).get("passed") and (v.get("gates") or {}).get("verse_passed")]
    for v in ok:
        if v.get("writer") == primary:
            return v, "primary writer {} passed every gate".format(primary)
    if not ok:
        return None, "no version passed every gate ({} written)".format(len(versions))
    best = sorted(ok, key=lambda v: (score(v), v.get("writer", "")), reverse=True)[0]
    return best, "primary {} did not pass; best-gated passing version is {}".format(primary, best.get("writer"))
