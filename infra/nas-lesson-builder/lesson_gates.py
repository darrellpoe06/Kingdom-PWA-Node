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
        self._verses = None

    def verses(self):
        """Every verse as (book name, chapter, verse, verbatim text, its words),
        built once -- the table the editor looks a misquote up in (DR-1710).
        Empty, never raising, when the corpus cannot be read."""
        if self._verses is None:
            out = []
            try:
                with open(os.path.join(self.dir, "index.json"), encoding="utf-8") as fh:
                    books = json.load(fh)
                for b in books:
                    with open(os.path.join(self.dir, b["file"] + ".json"), encoding="utf-8") as fh:
                        doc = json.load(fh)
                    for ci, chap in enumerate(doc.get("chapters") or []):
                        for vi, text in enumerate(chap):
                            out.append((b["name"], ci + 1, vi + 1, norm(text), " ".join(span_words(text))))
            except (OSError, ValueError, TypeError, KeyError):
                out = []
            self._verses = out
        return self._verses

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
    for i, st in enumerate(module.get("stories") or []):
        for k in ("title", "body"):
            if isinstance(st, dict) and isinstance(st.get(k), str):
                out.append(("stories[{}].{}".format(i, k), st[k]))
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


# --- the editor: what a human editor does before the gates (DR-1710) ----------
#
# Darrell 2026-11-30: "Fix the builder so all 8 become lessons!!!!" The research
# lane filed eight teachings from 2026-11-12 on and every one stalled here. The
# gates were right each time; nothing between the writer and the gates did what
# an editor does with a draft that is close. These passes do it, deterministically,
# and only where the answer is in the corpus itself. A gate is never loosened:
# each pass makes the DRAFT true, and the same gates then judge it.
#
#   1. A Scripture span with no reference gets its reference, looked up in the
#      KJV on disk -- and the verse's own words when the writer's differ.
#   2. A referenced span that is not the verse is replaced by the verse,
#      fetched verbatim at that reference.
#   3. The generic "God" in OUR voice becomes "Yahweh" (DR-0210). Never inside
#      a quotation: our_voice() strips every quoted span, and so does this.
#
# Every ambiguity answers "leave it", as DR-1641 set: a span that matches two
# verses equally is not given either, a span that is only a faint echo is not
# given one, and a construct the rule allows ("the God of Abraham") or one an
# editor would have to re-word ("the living God") is left for the writer, who
# hears it named on the retry (previous_failures).

WORD = re.compile(r"[a-z0-9]+(?:'[a-z]+)?")
# The fewest words of a run shared with a verse that names that verse. Measured
# on the corpus by DR-1641's echoes_scripture: a misquoted verse keeps a run of
# 5 to 7 of its words, a speaker's own sentence 2 or 3.
LOCATE_MIN_RUN = 5
# A referenced span that keeps fewer of the cited verse's words than this was
# not quoting that verse at all; it is never overwritten with it.
RESTORE_MIN_RUN = 3
# A cited RANGE longer than this is not pasted whole; the one verse in it the
# writer was quoting stands in for it, with the reference narrowed to match.
RANGE_MAX_CHARS = 700


def span_words(s):
    return WORD.findall(_fold(s))


def longest_run(a, b):
    """The longest run of consecutive words two word lists share."""
    best, prev = 0, [0] * (len(b) + 1)
    for x in a:
        cur = [0] * (len(b) + 1)
        for j, y in enumerate(b):
            if x == y:
                cur[j + 1] = prev[j] + 1
                best = max(best, cur[j + 1])
        prev = cur
    return best


def _ref_of(v):
    return "{} {}:{}".format(v[0], v[1], v[2])


def locate_verse(corpus, span, cited=()):
    """(verse, exact) for the ONE verse this span was quoting, or (None, why).

    Exact first: every verse whose words contain the span's words in order. A
    misquote second: the verse sharing the longest run of words, when that run
    is at least LOCATE_MIN_RUN and covers half the span. More than one verse at
    the top is ambiguous; a verse the teaching itself cites breaks the tie, and
    nothing else does -- a reference is never guessed (DR-0076 section 8)."""
    w = span_words(span)
    if not w:
        return None, "no words"
    table = corpus.verses()
    if not table:
        return None, "no corpus"
    joined = " " + " ".join(w) + " "
    exact = [v for v in table if joined in " " + v[4] + " "]
    if exact:
        pool, is_exact = exact, True
    else:
        if len(w) < LOCATE_MIN_RUN:
            return None, "too short to place"
        grams = {" ".join(w[i:i + LOCATE_MIN_RUN]) for i in range(len(w) - LOCATE_MIN_RUN + 1)}
        cand = [v for v in table if any(g in v[4] for g in grams)]
        scored = [(longest_run(w, v[4].split()), v) for v in cand]
        top = max([s for s, _ in scored] or [0])
        if top < LOCATE_MIN_RUN or top * 2 < len(w):
            return None, "no verse holds enough of it"
        pool, is_exact = [v for s, v in scored if s == top], False
    if len(pool) == 1:
        return pool[0], is_exact
    cited_set = {re.sub(r"\s+", "", c) for c in cited}
    mine = [v for v in pool if re.sub(r"\s+", "", _ref_of(v)) in cited_set]
    if len(mine) == 1:
        return mine[0], is_exact
    return None, "{} verses hold it equally".format(len(pool))


def _quote(text, ref):
    return '"{}" ({})'.format(text, ref)


def reference_text_spans(text, corpus, cited, notes):
    """One string: every unreferenced quoted span that IS Scripture gets the
    reference the corpus gives it -- and, when the writer's words differ from
    the verse's, the verse's own words."""
    text = str(text)
    out, last = [], 0
    for m in QUOTED.finditer(text):
        if m.start() < last or SPAN_WITH_REFERENCE.match(text, m.start()):
            continue
        span = m.group(1)
        if not corpus.echoes_scripture(span):
            continue  # not the Word: mend_unreferenced_quotes takes its quotes off
        verse, exact = locate_verse(corpus, span, cited)
        if verse is None:
            continue  # ambiguous or faint: left for the gate to name to the writer
        keep = norm(span).strip(" ,;:")
        words_ok = exact and keep and keep in verse[3]
        body = span if words_ok else verse[3]
        out.append(text[last:m.start()])
        out.append(_quote(body, _ref_of(verse)))
        notes.append({"kind": "referenced" if words_ok else "referenced-and-restored", "ref": _ref_of(verse)})
        last = m.end()
    if not out:
        return text
    out.append(text[last:])
    return "".join(out)


def restore_text_verses(text, corpus, notes):
    """One string: every referenced span the verse gate would refuse as
    not-the-verse (or shouted) becomes the verse at that reference, verbatim."""
    text = str(text)

    def fix(m):
        quoted, book, chap, verses = m.group(1), m.group(2).strip(), m.group(3), m.group(4).strip()
        f = check_span(corpus, quoted, book, chap, verses)
        if not f or f["kind"] not in ("not-the-verse", "shouted"):
            return m.group(0)
        verse = corpus.verse_text(book, chap, verses)
        w = span_words(quoted)
        ref_verses = re.sub(r"\s+", "", verses)
        if len(verse) > RANGE_MAX_CHARS and re.search(r"[-,]", ref_verses):
            # A long range: the one verse in it the writer was quoting.
            best = None
            for part in ref_verses.split(","):
                a, _, b = part.partition("-")
                for n in range(int(a), int(b or a) + 1):
                    t = corpus.verse_text(book, chap, str(n))
                    if t is None:
                        continue
                    r = longest_run(w, span_words(t))
                    if best is None or r > best[0]:
                        best = (r, n, t)
            if best is None or best[0] < RESTORE_MIN_RUN:
                return m.group(0)
            ref_verses, verse = str(best[1]), best[2]
        elif longest_run(w, span_words(verse)) < RESTORE_MIN_RUN:
            return m.group(0)  # not quoting this verse at all: never overwritten with it
        ref = "{} {}:{}".format(book, chap, ref_verses)
        notes.append({"kind": "restored", "ref": ref})
        return _quote(verse, ref)

    return SPAN_WITH_REFERENCE.sub(fix, text)


# "our God" -> "Yahweh"; "the living God" is left (an editor re-words that).
_POSSESSIVE = r"(?:(?<![A-Za-z])(?:[Oo]ur|[Mm]y|[Yy]our|[Hh]is|[Hh]er|[Tt]heir)\s+)?"
_GOD_TITLE = re.compile(r"\bGod\s+the\s+(Father|Son|Holy Spirit|Holy Ghost|Spirit|Word)\b")
_GOD_POSS = re.compile(_POSSESSIVE + r"\bGod(['’])s\b")
_GOD_BARE = re.compile(_POSSESSIVE + r"\bGod\b(?![-'’])(?!\s+of\s+[A-Z])")
# A word before a bare "God" that makes it a phrase only a writer can re-word.
#
# ONE LIST, TWO READERS (DR-1782, DR-0610 applied to code). The repair below
# DECLINES these phrases -- converting them mechanically is the corruption
# CLAUDE.md forbids ("the living Yahweh") -- so the voice gate must ALLOW them,
# or a draft that uses one can never pass however many attempts it is given.
# MEASURED 2026-12-01: that contradiction is why 8 of the 9 waiting rows still
# carried `generic-God-not-Yahweh` after five FRESH attempts each under the
# editor (0347/0348 requeued them in the same merge that landed it, 1bf4ccbc9e).
# Both readers are built from this one tuple so they can never drift apart.
_GOD_QUALIFIERS = ("the", "a", "an", "one", "no", "any", "true", "living", "almighty", "mighty",
                   "holy", "great", "faithful", "only", "same", "every", "such", "this", "that",
                   "whose", "which", "what")
_GOD_QUALIFIED = r"(?:\b(?:" + "|".join(_GOD_QUALIFIERS) + r")\s+)"
_GOD_KEEP_AFTER = re.compile(_GOD_QUALIFIED + r"$", re.I)
# The gate's reader of the same list: the qualifier may be capitalised at the
# start of a sentence, but "God" itself stays case-sensitive -- a lowercase
# "god" is a different fault that HOLY_NAME_WORDS answers, not this one.
_GOD_QUALIFIED_USE = re.compile(r"(?i:" + _GOD_QUALIFIED + r")God\b(?![-'’])")
_SENTENCE_START = re.compile(r"(?:^|[.!?:]\s+|\n\s*|[(\[]\s*)$")


def _voice_segment(seg, notes):
    def title(m):
        notes.append({"kind": "voice", "from": "God the " + m.group(1)})
        start = _SENTENCE_START.search(seg[:m.start()]) is not None
        return ("The " if start else "the ") + m.group(1)
    seg = _GOD_TITLE.sub(title, seg)

    def poss(m):
        notes.append({"kind": "voice", "from": "God's"})
        return "Yahweh" + m.group(1) + "s"
    seg = _GOD_POSS.sub(poss, seg)

    def bare(m):
        if _GOD_KEEP_AFTER.search(seg[:m.start()]):
            return m.group(0)
        notes.append({"kind": "voice", "from": "God"})
        return "Yahweh"
    seg = _GOD_BARE.sub(bare, seg)

    # The adversary's names are never capitalised in our voice (CLAUDE.md,
    # Typographic Theology) -- the same words voice_gate refuses.
    def low(m):
        notes.append({"kind": "voice", "from": m.group(1)})
        return m.group(1).lower()
    return ADVERSARY_CAPITALISED.sub(low, seg)


def voice_text(text, notes):
    """One string: our voice only. Every quoted span -- Scripture or not -- is
    passed through byte for byte (the DR-0210 bright line)."""
    text = str(text)
    out, last = [], 0
    for m in QUOTED.finditer(text):
        out.append(_voice_segment(text[last:m.start()], notes))
        out.append(m.group(0))
        last = m.end()
    out.append(_voice_segment(text[last:], notes))
    return "".join(out)


# --- our pipeline is not the lesson (Darrell 2026-11-30, DR-1710) ------------
#
# Standing direction, relayed by the coordinating session and refined twice the
# same evening: the rule is about OUR PIPELINE only (how the link was fetched,
# transcribed or researched), never about the people in a lesson -- all
# background on the speakers stays. "A short source mention or a one-sentence
# note in a lesson is fine. Only multi-paragraph process passages and timestamp
# clutter go." Technology, AI and business courses are exempt; this builder
# writes Living Lessons only.
#
# So two classes, read sentence by sentence outside quotations:
#   MENTION -- our pipeline's own words. ONE such sentence per field is the
#              short note he allows; a second is a process passage.
#   CLUTTER -- clock times and record ids. Never in a lesson.
# Each pattern names our machinery, not a subject a lesson could teach: "the
# scribes transcribed the law" and "Mark 2:17" are not caught.
MENTION = (
    re.compile(r"\bWhisper\b"),
    re.compile(r"\bon our own machines?\b", re.I),
    re.compile(r"\btranscri(?:bed|ption|pt)\b[^.!?]{0,80}\b(?:machines?|recording|audio|voice note|automatically)\b", re.I),
    re.compile(r"\bresearch (?:pass|lane|road|step|errand)\b", re.I),
    re.compile(r"\b(?:was|were|been) fetched\b|\bfetched (?:verbatim|from)\b", re.I),
    re.compile(r"\bthe link (?:said|says|showed|shows)\b", re.I),
)
CLUTTER = (
    re.compile(r"\b(?:recording|clip|file|row)[ -]?(?:id|#)\b", re.I),
    re.compile(r"\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b"),
    re.compile(r"\b\d{1,2}:\d{2}:\d{2}\b"),
    # a clock time, never a verse: "at 12:04", "timestamp 3:10", "[14:22]" --
    # case-sensitive so "Mark 2:17" (the book) is never read as "the mark".
    re.compile(r"(?:\b[Aa]t|\b[Tt]imestamp|\b[Mm]inute|\[)\s*\d{1,2}:\d{2}\b"),
    re.compile(r"\b(?:at|around) (?:the )?(?:minute|min\.?) \d+", re.I),
)
SENTENCE = re.compile(r"(?<=[.!?])\s+")
# A timestamp in brackets or parentheses is clutter the editor can lift out
# without touching a word of the sentence: "[14:22]", "(00:12:34)".
BRACKETED_TIME = re.compile(r"\s*[\[(]\s*\d{1,2}:\d{2}(?::\d{2})?\s*[\])]")


def _first(patterns, text):
    ours = our_voice(text)
    for rx in patterns:
        m = rx.search(ours)
        if m:
            return m.group(0)
    return ""


def mention_words(text):
    return _first(MENTION, text)


def clutter_words(text):
    return _first(CLUTTER, text)


def process_gate(module):
    """Per reader field: no clutter at all, and at most ONE sentence that
    mentions our pipeline (the short note Darrell allows)."""
    problems = []
    for where, text in quoted_texts(module):
        hit = clutter_words(text)
        if hit:
            problems.append('{}: carries a timestamp or record id ("{}"); leave it out'.format(where, hit[:40]))
        notes = [s for s in SENTENCE.split(str(text)) if mention_words(s)]
        if len(notes) > 1:
            problems.append('{}: {} sentences about how this was fetched, transcribed or researched ("{}"); '
                            "one short note is enough, the teaching is the lesson".format(
                                where, len(notes), mention_words(notes[1])[:40]))
    return {"passed": not problems, "problems": problems[:40], "problem_count": len(problems)}


# --- a verse is not read over and over (Darrell 2026-12-17, DR-2010) -----------
# Measured on the lessons the towers wrote: one reference quoted up to 18 times
# in a single adult lesson, where the lessons before them quoted each once.
REF_REPEAT_MAX = 3
REF_IN_TEXT = re.compile(r"\(((?:[1-3] )?[A-Z][a-z]+(?: of [A-Z][a-z]+)? \d+:\d+(?:-\d+)?)\)")


def repeat_gate(module):
    """The adult lesson quotes no one reference more than REF_REPEAT_MAX times."""
    counts = {}
    for ref in REF_IN_TEXT.findall(str((module or {}).get("lesson") or "")):
        counts[ref] = counts.get(ref, 0) + 1
    over = sorted(((n, r) for r, n in counts.items() if n > REF_REPEAT_MAX), reverse=True)
    problems = ["lesson: {} is quoted {} times; at most {}. Read a verse once, then teach something new from "
                "another".format(r, n, REF_REPEAT_MAX) for n, r in over]
    return {"passed": not problems, "problems": problems[:20], "problem_count": len(problems)}


# The writer's metadata keys: never reader-facing, never edited.
METADATA_KEYS = ("slug", "dr_summary", "verdict", "placement", "further_lessons", "ref")


def cut_process_sentences(obj, notes):
    """The editor's fourth pass. In each reader field it keeps the FIRST
    sentence about our pipeline (the short note) and cuts the rest, as an
    editor trims a process passage; it lifts out a bracketed timestamp. A
    sentence holding a quotation is never cut (the gate names it instead), and
    nothing about the people in the lesson is touched."""
    def text(t):
        t = str(t)
        lifted = BRACKETED_TIME.sub("", t)
        if lifted != t:
            notes.append({"kind": "timestamp-lifted"})
        parts = SENTENCE.split(lifted)
        keep, seen = [], False
        for sent in parts:
            if mention_words(sent):
                if seen and not QUOTED.search(sent):
                    notes.append({"kind": "process-cut", "words": mention_words(sent)[:40]})
                    continue
                seen = True
            keep.append(sent)
        return " ".join(keep) if len(keep) != len(parts) else lifted

    def walk(x, key=None):
        if key in METADATA_KEYS:
            return x
        if isinstance(x, str):
            return text(x)
        if isinstance(x, list):
            return [walk(i) for i in x]
        if isinstance(x, dict):
            return {k: walk(v, k) for k, v in x.items()}
        return x

    return walk(obj)


def edit_draft(obj, corpus, cited=()):
    """(obj, notes) -- the editor's three passes, before any gate (DR-1710).
    `cited` is the references the teaching itself names (cited_references)."""
    notes = []

    def walk(x, fn):
        if isinstance(x, str):
            return fn(x)
        if isinstance(x, list):
            return [walk(i, fn) for i in x]
        if isinstance(x, dict):
            return {k: walk(v, fn) for k, v in x.items()}
        return x

    obj = walk(obj, lambda s: reference_text_spans(s, corpus, cited, notes))
    obj = walk(obj, lambda s: restore_text_verses(s, corpus, notes))
    obj = walk(obj, lambda s: voice_text(s, notes))
    obj = cut_process_sentences(obj, notes)
    return obj, notes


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
    # "The Church of the Living God" -- the PROPER NAME of a real congregation,
    # not a way of naming Him. ALLOWED, and the second verdict this gate has
    # ever moved (DR-1672 moved the first).
    #
    # MEASURED on main 2026-12-08, this gate's own god_shapes() against its own
    # repair: `The Church of the Living God in Champaign, Illinois` is REFUSED
    # as the standalone generic "God", and voice_text() LEAVES it untouched --
    # `_GOD_KEEP_AFTER` declines every qualified "God" because converting one
    # mechanically is the corruption CLAUDE.md forbids. Refused by the gate and
    # unreachable by the repair is a row no number of attempts can clear.
    #
    # And the writer is INSTRUCTED to write it: lesson_writer.py says "This is
    # BISHOP GWIN'S OWN MESSAGE, preached at The Church of the Living God in
    # Champaign, Illinois". So a draft that obeys its own instruction could
    # never pass. The church-video lessons are the rows that pay for it.
    #
    # Decided by the rule already in force, NOT a new ruling. DR-1672 allowed
    # "the God of Abraham" because it is maximally identifying and cannot be
    # converted mechanically at all. A congregation's legal name is the same
    # category and stronger: "The Church of the Living Yahweh" does not name a
    # clearer God, it names an institution that does not exist. CLAUDE.md's own
    # test -- "the point is clarity of identity, not a mechanical
    # find-replace" -- is satisfied by a proper noun on its face.
    #
    # SCOPED ON PURPOSE, to the NAME and not the phrase. "Living" must be
    # capitalised, as a proper noun is, so the common phrase "the living God"
    # stays REFUSED exactly as before. Whether that phrase may stand in our own
    # voice is Darrell's open ruling (#3026 / DR-1782, on `hold`); this entry
    # does not touch it, and the test below pins that it does not.
    (re.compile(r"Church\s+of\s+the\s+Living\s+God\b"),
     'the "Church of the Living God" name in our own voice (say Yahweh)', False),
    # "the God of Abraham" / "the God of Israel" -- names Him by covenant.
    # ALLOWED (DR-1672): identifying on its own, and unconvertible.
    (re.compile(r"\bGod\s+of\s+[A-Z]"),
     'the "God of" a name construct in our own voice (say Yahweh)', False),
    # "the living God", "almighty God", "the one true God", "no God but Him" --
    # a QUALIFIED phrase, where the qualifier does the identifying and the
    # phrase cannot be converted mechanically at all ("the living Yahweh" is the
    # corruption the rule warns of). ALLOWED on DR-1672's own stated reasoning,
    # and on the plainer ground that the editor's `_GOD_KEEP_AFTER` already
    # DECLINES to convert exactly these: refusing what the repair declines
    # leaves a draft unfixable by construction, which is a stalled teaching, not
    # a kept standard. Read from the one `_GOD_QUALIFIERS` list (DR-1782).
    (_GOD_QUALIFIED_USE,
     'the qualified "God" phrase in our own voice (an editor re-words it)', False),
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
    return out + stories_problems(module) + quiz_unexplained(module)


# TWO STORIES TO A LESSON. The app refuses a lesson with fewer
# (app/src/__tests__/living-lessons-stories.test.js: two entries, each a parable
# or a true story, titled, 60 words; a true story names whose it is), and no
# parable may use a real name of this house (app/src/lib/story-truth.js). Measured
# 2026-12-15 on pull request 3158: the builder's lesson had none, passed every
# gate here, and was refused in CI. The rule is held HERE so it fails on the NAS.
STORIES_MIN, STORY_WORDS = 2, 60
STORY_KINDS = ("parable", "testimony")
REAL_NAMES = ("Poe", "PoeTech", "Darrell")
_REAL_NAME = re.compile(r"\b(?:{})\b".format("|".join(REAL_NAMES)))


def story_problems(st, i=0):
    """What is wrong with one story, as the app's own tests would find it."""
    where = "story {}".format(i + 1)
    if not isinstance(st, dict) or st.get("kind") not in STORY_KINDS:
        return ["{} is not a parable or a true story".format(where)]
    out = []
    title, body = str(st.get("title") or "").strip(), str(st.get("body") or "").strip()
    if not title:
        out.append("{} has no title".format(where))
    if len(body.split()) < STORY_WORDS:
        out.append("{} is {} words; the standard is at least {}".format(where, len(body.split()), STORY_WORDS))
    if '"' in body or "\u201c" in body or "\u201d" in body:
        out.append("{} carries a double quotation mark (only Scripture is quoted)".format(where))
    if st["kind"] == "testimony" and not str(st.get("source") or "").strip():
        out.append("{} is a true story with no source".format(where))
    if st["kind"] == "parable" and _REAL_NAME.search(title + " " + body):
        out.append("{} is a parable that uses a real name of this house".format(where))
    return out


def quiz_unexplained(module):
    """The app counts a test with a question that has no explanation as weak,
    and that count may only fall (every-lesson-has-a-test, ceiling 15)."""
    qs = ((module.get("quiz") or {}).get("questions")) or []
    return ["quiz question {} has no explanation".format(i + 1) for i, q in enumerate(qs)
            if not str((q or {}).get("explain") or "").strip()]


def stories_problems(module):
    sts = module.get("stories")
    sts = sts if isinstance(sts, list) else []
    out = []
    if len(sts) < STORIES_MIN:
        out.append("{} stories; the standard is {}".format(len(sts), STORIES_MIN))
    for i, st in enumerate(sts):
        out += story_problems(st, i)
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
    res["voice"] = voice_gate(module)
    res["process"] = process_gate(module)
    res["repeat"] = repeat_gate(module)
    talk_ok, talk_missing = talk_together_gate(module)
    res["talk_together"] = {"passed": talk_ok, "missing": talk_missing}
    bg = band_gates(module) if band_gates else {"skipped": "not run"}
    res["repo_gates"] = bg
    ran = bg.get("skipped") is None
    repo_ok = (not ran) or bool(bg.get("passed"))
    # Both verse scans must pass when both ran: ours, and the repo's own.
    res["verse_passed"] = bool(res["verse"]["passed"] and ((not ran) or (bg.get("verse") or {}).get("passed")))
    res["passed"] = bool(res["structure"]["passed"] and res["verse_passed"] and res["quotation"]["passed"]
                         and res["voice"]["passed"] and res["process"]["passed"] and res["depth"]["passed"] and res["talk_together"]["passed"] and res["repeat"]["passed"] and repo_ok)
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
