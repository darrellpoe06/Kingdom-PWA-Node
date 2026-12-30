// =============================================================================
// living-lesson-gate — the per-lesson gate every new Living Lesson shares (DR-1477)
// =============================================================================
// L305, L306, L307 and L308 each carried ~500 lines of test, most of them the
// same checks copied whole: spine verses in every band, the verbatim quote
// sweep with its own count, band shares and overlap, the reading ladder, our
// voice naming Yahweh, the three talk-together directions per band, and
// Darrell's words never put in double quotes. This module holds those checks
// once, as pure functions that return faults, and `livingLessonGate()` turns
// them into a describe block. A new lesson's test is then a few lines naming its
// spine, plus whatever is particular to that lesson.
//
// The existing L302–L308 tests are NOT rewritten onto it; only new lessons use
// it (scripts/new-lesson.mjs writes the test that calls it).
// living-lesson-gate.test.js plants each defect and proves each check names it.
import { describe, it, expect } from 'vitest';
import { NEVER_CAPITALIZED_SPIRITS } from '../../lib/typographic-theology.js';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { LIVING_LESSONS_MODULES, buildLivingLessonsSchedule } from '../../lib/living-lessons-class.js';
import { measureFullness, shortBands, FULL_FLOOR } from '../../../../scripts/full-levels.mjs';
import { NEW_LESSON_CHILD_CEILING, measureLesson, isInverted } from '../../../../scripts/reading-level.mjs';
import { measureDifferentiation, duplicatedBands, DIFF_CEILING } from '../../../../scripts/band-differentiation.mjs';
import { placesMissingDirections } from '../../lib/talk-together.js';
import { elidedQuotations, recitedRecords } from '../../../../scripts/quotation-integrity.mjs';

export const BANDS = ['child', 'youth', 'teen', 'senior'];
const KJV = join(__dirname, '..', '..', '..', 'public', 'bible', 'kjv');

// ---------------------------------------------------------------------------
// Reading the corpus and the quotations (L301's helpers, as L305–L308 copy them)
// ---------------------------------------------------------------------------
const cache = {};
function chapter(book, ch) {
  const file = join(KJV, `${String(book).replace(/\s+/g, '')}.json`);
  if (!existsSync(file)) return null;
  if (!cache[file]) cache[file] = JSON.parse(readFileSync(file, 'utf8'));
  return cache[file].chapters[Number(ch) - 1] || null;
}

/** The corpus text of a reference ("Romans 2:14-15; John 3:16"), or null. */
export function corpusText(ref) {
  const out = [];
  for (const piece of String(ref)
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)) {
    const m = /^((?:[1-3]\s*)?[A-Za-z]+(?: of [A-Za-z]+)?)\s+(\d+):(\d+)(?:-(\d+))?((?:\s*,\s*\d+:\d+(?:-\d+)?)*)$/.exec(piece);
    if (!m) return null;
    const [, book, ch, from, through, extra] = m;
    const push = (c, a, b) => {
      const chap = chapter(book, c);
      if (!chap) return false;
      const to = b ? Number(b) : Number(a);
      for (let v = Number(a); v <= to; v += 1) {
        if (chap[v - 1] == null) return false;
        out.push(chap[v - 1]);
      }
      return true;
    };
    if (!push(ch, from, through)) return null;
    for (const part of (extra || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)) {
      const mm = /^(\d+):(\d+)(?:-(\d+))?$/.exec(part);
      if (!mm || !push(mm[1], mm[2], mm[3])) return null;
    }
  }
  return out.join(' ');
}

/** Every double-quoted span and the reference that follows it, split on the quote character (DR-1258). */
export function quotedPairs(text) {
  const parts = String(text).split('"');
  const out = [];
  for (let i = 1; i < parts.length; i += 2) {
    const m = /^\s*\(([^)]+)\)/.exec(parts[i + 1] || '');
    out.push({ inside: parts[i], ref: m ? m[1] : null });
  }
  return out;
}

/** Every string anywhere in a module. */
export function stringsOf(node) {
  if (typeof node === 'string') return [node];
  if (Array.isArray(node)) return node.flatMap(stringsOf);
  if (node && typeof node === 'object') return Object.values(node).flatMap(stringsOf);
  return [];
}

/** The adult lesson and the four bands, by name. */
export function textsOf(L) {
  return { adult: L.lesson, ...Object.fromEntries(BANDS.map((b) => [b, L.levels[b]])) };
}

/** The text outside double quotes: our own voice. */
export const ourVoice = (t) =>
  String(t)
    .split('"')
    .filter((_, i) => i % 2 === 0)
    .join(' ');

/** How many quoted spans carry a reference. */
export const referencedCount = (texts) => texts.reduce((n, t) => n + quotedPairs(t).filter((p) => p.ref).length, 0);

// ---------------------------------------------------------------------------
// The checks. Each returns a list of faults; an empty list is a pass.
// ---------------------------------------------------------------------------

/** Every quoted span with a reference is the corpus verbatim (a mid-verse capital is not). */
export function verbatimFaults(texts, quotedWorks = []) {
  const faults = [];
  for (const t of texts) {
    for (const { inside, ref } of quotedPairs(t)) {
      if (!ref) continue;
      // A quotation of a person from a published work the lesson's own test DECLARES
      // ("The Autobiography of Malcolm X", ...) is not a verse: it is checked word for
      // word against that work when it is written, and named in the lesson's sources.
      // Only a declared work is exempt; any other label is still read as Scripture.
      if (quotedWorks.some((w) => ref === w || ref.startsWith(`${w},`))) continue;
      const verse = corpusText(ref);
      if (verse == null) {
        faults.push(`unresolved reference (${ref})`);
        continue;
      }
      const bare = inside.replace(/^[,;:.\s]+|[,;:\s]+$/g, '');
      if (!verse.includes(bare)) faults.push(`(${ref}) is not the verse: ${inside.slice(0, 70)}`);
    }
  }
  return faults;
}

/** Each spine span is in its verse, and in the adult lesson and every band. */
export function spineFaults(L, spine) {
  const faults = [];
  const texts = textsOf(L);
  for (const [ref, span] of spine) {
    const verse = corpusText(ref);
    if (verse == null) faults.push(`spine ${ref} does not resolve`);
    else if (!verse.includes(span)) faults.push(`spine ${ref}: "${span}" is not in the verse`);
    for (const [place, text] of Object.entries(texts)) if (!String(text).includes(span)) faults.push(`${place} drops ${ref}`);
  }
  return faults;
}

/** A double-quoted span with no reference after it: his words, or anyone's, put in quotes (DR-0331). */
export function bareQuoteFaults(L) {
  const out = [];
  for (const t of stringsOf(L)) for (const p of quotedPairs(t)) if (!p.ref) out.push(p.inside.slice(0, 60));
  return out;
}

/** Yahweh is never put inside a quotation (DR-0210 bright line). */
export function yahwehInQuoteFaults(L) {
  const out = [];
  for (const t of stringsOf(L))
    for (const { inside, ref } of quotedPairs(t)) if (/\bYahweh\b/.test(inside)) out.push(`${ref || 'no ref'}: ${inside.slice(0, 60)}`);
  return out;
}

/**
 * A generic God, GOD or LORD in our own voice (DR-0210); the anchor's reference
 * list is skipped. `allow` names what a lesson may print in its own voice and
 * why it is not our voice: a song title, a book title (each a RegExp, /g).
 */
export function voiceFaults(L, allow = []) {
  const out = [];
  for (const t of stringsOf(L)) {
    if (L.anchor && t === L.anchor.ref) continue;
    const voice = allow.reduce((v, re) => v.replace(re, ' '), ourVoice(t));
    for (const m of voice.match(/\b(God|GOD|LORD)\b/g) || []) out.push(`${m} :: ${t.slice(0, 60)}`);
  }
  return out;
}

/** The adversary is never capitalised. */
export function adversaryFaults(L) {
  return (
    stringsOf(L)
      .join(' ')
      .match(/\b(Satan|Lucifer|Devil|Baal)\b/g) || []
  );
}

/**
 * No spirit but the Holy Spirit carries a capital, not even to open a sentence
 * (DR-2286). One pattern, read here by each new lesson and by
 * adversary-is-never-capitalized.test.js over the whole app. L626 opened an
 * answer with one on 2026-12-24 and only the whole-app sweep saw it.
 */
export const SPIRITS = new RegExp(`\\b(${NEVER_CAPITALIZED_SPIRITS.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('|')})\\b`, 'g');
export const NOT_HIM = /\b([Ee]vil|[Uu]nclean|[Ff]amiliar|[Ll]ying|[Ss]educing|[Ff]oul|[Dd]eaf|[Dd]umb|[Hh]uman|[Bb]roken|[Cc]ontrite|[Ww]illing|[Rr]uling [Yy]our( [Oo]wn)?|[Rr]ule [Yy]our) Spirits?\b/g;

export function spiritFaults(L) {
  return stringsOf(L).flatMap((t) => [SPIRITS, NOT_HIM].flatMap((re) => ourVoice(t).match(re) || []));
}

/**
 * No text says that no one is condemned and stops at John 3:17 (DR-2359). The next
 * verse says who is not condemned and who is condemned already. "We condemn no one"
 * is about us and stays; a claim that a person is not condemned names John 3:18.
 * "Condemned for his ancestors" is Ezekiel 18:20's own subject (L570) and stays.
 */
export function halfVerdictFaults(L) {
  const out = [];
  for (const t of stringsOf(L)) {
    for (const s of ourVoice(t).split(/(?<=[.!?])\s+/)) {
      if (/\b(no one|nobody|the (man|woman|person))\b[^.]{0,20}\b(is not|is|isn.t) condemned\b(?! (for|because|by)\b)/i.test(s) && !/3:18|in Him|on Him|not true/.test(s)) out.push(s.slice(0, 140));
    }
  }
  return out;
}

/** Each place (adult and every band) sends the reader all three ways (DR-0733 / DR-0795). */
export function directionFaults(L) {
  return placesMissingDirections(L).map((p) => `${p.place} is missing ${p.missing.join(', ')}`);
}

/** Each band is a real share of the adult lesson (full-levels floor). */
export function bandShareFaults(L) {
  return shortBands(measureFullness(L), FULL_FLOOR).map((b) => (typeof b === 'string' ? b : JSON.stringify(b)));
}

/** No band is a reworded copy of another. */
export function overlapFaults(L) {
  return duplicatedBands(measureDifferentiation(L), DIFF_CEILING).map((d) => (typeof d === 'string' ? d : JSON.stringify(d)));
}

/** The bands read as a ladder, child inside its ceiling. */
export function ladderFaults(L) {
  const g = measureLesson(L);
  const out = [];
  if (isInverted(g)) out.push('the bands read out of order');
  if (g.bands.child.authored > NEW_LESSON_CHILD_CEILING) out.push(`child reads at grade ${g.bands.child.authored} (ceiling ${NEW_LESSON_CHILD_CEILING})`);
  for (let i = 1; i < BANDS.length; i += 1) {
    if (!(g.bands[BANDS[i]].authored > g.bands[BANDS[i - 1]].authored)) out.push(`${BANDS[i]} does not read above ${BANDS[i - 1]}`);
  }
  return out;
}

/** A quiz of `questions` questions, each answer in range with an explanation. */
export function quizFaults(L, questions = 10) {
  const qs = (L.quiz && L.quiz.questions) || [];
  const out = [];
  if (qs.length !== questions) out.push(`the quiz has ${qs.length} questions, not ${questions}`);
  qs.forEach((q, i) => {
    if (!(q.answer >= 0 && q.answer < (q.options || []).length)) out.push(`question ${i + 1}: answer out of range`);
    if (String(q.explain || '').length <= 40) out.push(`question ${i + 1}: no real explanation`);
  });
  return out;
}

/** Two parables, one light and one solemn, each on a verse that resolves. */
export function storyFaults(L) {
  const s = L.stories || [];
  const out = [];
  if (s.length !== 2) out.push(`${s.length} stories, not 2`);
  for (const st of s) {
    if (st.kind !== 'parable') out.push(`a story of kind ${st.kind}`);
    if (String(st.body).trim().split(/\s+/).length < 100) out.push(`"${st.title}" is under 100 words`);
    if (corpusText(st.verse) == null) out.push(`"${st.title}" stands on ${st.verse}, which does not resolve`);
  }
  if (
    s
      .map((x) => x.tone)
      .sort()
      .join() !== 'light,solemn'
  )
    out.push('the stories are not one light and one solemn');
  return out;
}

/** Lessons added from this day open with the issue and what King Jesus says of it (DR-2382). */
export const KING_FROM = '2026-12-26';
export const ISSUE = 'THE ISSUE.';
export const KING = 'WHAT DOES KING JESUS SAY?';
export const NO_SAYING = 'No saying of His on this is written.';
// Where His own words are kept. Whether a span there is Him speaking is read by the writer: the
// corpus has no mark for it, so this check cannot tell His words from another speaker's.
const HIS_WORDS = /^(Matthew|Mark|Luke|John|Acts|1 Corinthians 11|2 Corinthians 12|Revelation)\b/;

/**
 * Darrell 2026-12-25 (L405): "what does the King Jesus Say?" Every text opens: the title, the issue
 * in a sentence or two, then His answer in His own words, before any report of what happened. Where
 * He left no saying on it, the text says so and gives the Word that speaks to it.
 */
export function kingFaults(L) {
  const out = [];
  for (const [where, text] of Object.entries(textsOf(L))) {
    const parts = String(text).split('\n\n');
    const [issue = '', king = ''] = [parts[1], parts[2]];
    if (!issue.startsWith(ISSUE)) out.push(`${where}: the paragraph after the title is not ${ISSUE}`);
    else if (issue.split(/\s+/).length > 45) out.push(`${where}: the issue takes more than 45 words`);
    if (!king.startsWith(KING)) out.push(`${where}: ${KING} does not follow the issue`);
    else {
      const refs = quotedPairs(king).map((p) => p.ref || '');
      const his = refs.some((r) => HIS_WORDS.test(r));
      if (!his && !(king.includes(NO_SAYING) && refs.some(Boolean))) out.push(`${where}: no words of His are quoted, and it does not say that none are written`);
    }
    if (/\n\nWHAT WAS SENT\b/.test(text)) out.push(`${where}: WHAT WAS SENT is our errand; the reader is told what the reports say`);
  }
  return out;
}

/** All of the above, by name. */
export function lessonGateFaults(L, { spine = [], questions = 10, voiceAllow = [], quotedWorks = [] } = {}) {
  const strings = stringsOf(L);
  return {
    spine: spineFaults(L, spine),
    verbatim: verbatimFaults(strings, quotedWorks),
    bareQuotes: bareQuoteFaults(L),
    yahwehInQuotes: yahwehInQuoteFaults(L),
    voice: voiceFaults(L, voiceAllow),
    adversary: adversaryFaults(L),
    spirits: spiritFaults(L),
    halfVerdict: halfVerdictFaults(L),
    directions: directionFaults(L),
    bandShares: bandShareFaults(L),
    overlap: overlapFaults(L),
    ladder: ladderFaults(L),
    quiz: quizFaults(L, questions),
    stories: storyFaults(L),
    elided: elidedQuotations(L),
    records: recitedRecords(L),
  };
}

// ---------------------------------------------------------------------------
// The gate a new lesson's test calls.
// ---------------------------------------------------------------------------
/**
 * livingLessonGate({ id, lesson, ORDER, ADDED, order, added, spine, UNCHECKED, minQuoted, questions })
 *
 * `order` / `added` are what the test expects; ORDER / ADDED are the module's
 * own exports. `spine` is [[ref, span], ...]: spans every text must quote.
 * `UNCHECKED`, when the module exports it, must carry a `re-review:` date.
 * `voiceAllow` lists titles the lesson prints that carry "God" (see voiceFaults).
 */
export function livingLessonGate({
  id,
  lesson,
  ORDER,
  ADDED,
  order,
  added,
  spine,
  UNCHECKED,
  minQuoted = 100,
  questions = 10,
  voiceAllow = [],
  quotedWorks = [],
}) {
  describe(`L${order} — ${id}: the shared Living Lesson gate`, () => {
    const L = LIVING_LESSONS_MODULES.find((m) => m.id === id);

    it('is in the catalog exactly once, on its own number and day, and is this file', () => {
      expect(L, `${id} is not in the catalog`).toBe(lesson);
      expect(LIVING_LESSONS_MODULES.filter((m) => m.id === id)).toHaveLength(1);
      expect(ORDER).toBe(order);
      expect(id.startsWith(`ll${order}-`), 'the id carries its number').toBe(true);
      expect(ADDED).toBe(added);
      expect(buildLivingLessonsSchedule().find((m) => m.id === id).added).toBe(added);
    });

    it('names a spine, and every spine verse is quoted in the lesson and every band', () => {
      expect(spine.length, 'name at least five spans the lesson cannot teach without').toBeGreaterThanOrEqual(5);
      expect(spineFaults(L, spine)).toEqual([]);
    });

    it('every referenced quotation in every string is the corpus verbatim, and the sweep counts itself', () => {
      expect(verbatimFaults(stringsOf(L), quotedWorks)).toEqual([]);
      expect(referencedCount(stringsOf(L)), 'an empty sweep cannot read as a pass').toBeGreaterThanOrEqual(minQuoted);
      expect(elidedQuotations(L)).toEqual([]);
      expect(recitedRecords(L)).toEqual([]);
    });

    it('our voice names Yahweh: no generic God, GOD or LORD outside a quotation, none inside one altered, no capitalised adversary', () => {
      expect(voiceFaults(L, voiceAllow)).toEqual([]);
      expect(yahwehInQuoteFaults(L)).toEqual([]);
      expect(adversaryFaults(L)).toEqual([]);
      expect(spiritFaults(L), 'only the Holy Spirit carries a capital').toEqual([]);
    });

    it('says who is not condemned with John 3:18 beside it, never that no one is (DR-2359)', () => {
      expect(halfVerdictFaults(L)).toEqual([]);
    });

    if (added >= KING_FROM || String(L && L.lesson).includes(KING)) {
      it('opens with the issue, then what King Jesus says of it, at every level (DR-2382)', () => {
        expect(kingFaults(L)).toEqual([]);
      });
    }

    it('every double-quoted span carries its reference: spoken words are rendered, never put in quotes', () => {
      expect(bareQuoteFaults(L)).toEqual([]);
    });

    it('the lesson and every band carry their own three talk-together directions', () => {
      expect(directionFaults(L)).toEqual([]);
    });

    it('the four bands are four bands: real shares, a ladder, no reworded copy', () => {
      expect(bandShareFaults(L)).toEqual([]);
      expect(ladderFaults(L)).toEqual([]);
      expect(overlapFaults(L)).toEqual([]);
    });

    it(`two parables and a ${questions}-question quiz`, () => {
      expect(storyFaults(L)).toEqual([]);
      expect(quizFaults(L, questions)).toEqual([]);
    });

    if (UNCHECKED !== undefined) {
      it('UNCHECKED names what was not read back, with a date to look again', () => {
        expect(String(UNCHECKED)).toMatch(/re-review: \d{4}-\d{2}-\d{2}/);
      });
    }
  });
}
