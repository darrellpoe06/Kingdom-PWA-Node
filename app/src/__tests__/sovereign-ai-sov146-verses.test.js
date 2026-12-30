// @vitest-environment node
// =============================================================================
// sov146 — every quotation is the corpus verbatim; prove all things, the house on
// the rock, a just weight, two witnesses and the prudent man are in every band;
// every reader place opens with the issue and what King Jesus says; the report
// stays reported; no project, company, language or coding tool is named; every
// band is weighed by the Word and answers why He allows it (DR-2554)
// =============================================================================
// Sovereign A.I. week 146, "At the mouth of two witnesses", is built from a video on two
// experimental programming languages built to help prove code correct, which
// Darrell sent through the app's lesson door (app row
// 3f089b09-65ef-4c97-a56a-648b71c625ed). Built by scripts/sov146-fill.mjs, every
// verse filled from the KJV.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names and that the page arithmetic is right. It cannot prove
// what either project does; that is taught as the speaker's report.
import { describe, it, expect } from 'vitest';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov146-at-the-mouth-of-two-witnesses.js';
import { fourBandFaults, FOUR_BANDS } from './fixtures/four-band-ladder.js';
import {
  lessonGateFaults,
  stringsOf,
  corpusText,
  quotedPairs,
  verbatimFaults,
  voiceFaults,
  adversaryFaults,
  bareQuoteFaults,
} from './helpers/living-lesson-gate.js';

const ID = 'sov146-at-the-mouth-of-two-witnesses';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const clone = () => JSON.parse(JSON.stringify(MODULE));
const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (FOUR_BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['1 Thessalonians 5:21', 'Prove all things; hold fast that which is good'],
  ['Matthew 7:24', 'a wise man, which built his house upon a rock'],
  ['Proverbs 11:1', 'a just weight is his delight'],
  ['Deuteronomy 19:15', 'at the mouth of two witnesses'],
  ['Proverbs 14:15', 'the prudent man looketh well to his going'],
];
const REVIEW = 're-review: 2027-03-30';

describe('sov146 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 146 and its day, with nothing held', () => {
    expect(WEEK_FILE.ORDER).toBe(146);
    expect(WEEK_FILE.ADDED).toBe('2026-12-30');
    expect(WEEK_FILE.HELD).toBeUndefined();
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 146, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov146-/.test(m.id))).toHaveLength(1);
    for (const b of FOUR_BANDS) expect(MODULE.levels[b].startsWith(MODULE.title), b).toBe(true);
    expect(fourBandFaults(MODULE)).toEqual([]);
  });

  it('carries its own prayer, to Yahweh, closing in Jesus’ Name', () => {
    expect(MODULE.prayer).toMatch(/^Yahweh,/);
    expect(MODULE.prayer).toMatch(/In Jesus’ Name, Amen\.$/);
  });
});

describe('the shared Living Lesson gate, run on this week check by check', () => {
  it('every check is empty', () => {
    const all = lessonGateFaults(MODULE, { spine: SPINE });
    for (const [name, faults] of Object.entries(all)) expect(faults, name).toEqual([]);
  });

  it('at least 100 referenced quotations are swept, so the sweep is not vacuous', () => {
    const n = stringsOf(MODULE).reduce((a, t) => a + quotedPairs(t).filter((p) => p.ref).length, 0);
    expect(n).toBeGreaterThanOrEqual(100);
  });

  it('PROVEN-TO-CATCH: one altered word inside a quotation is caught', () => {
    const L = clone();
    L.lesson = L.lesson.replace('a just weight is his delight', 'a just weight is his choice');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the speaker quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The engineer said "it did not read your chats."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God sees the check. Satan hides it.';
    expect(voiceFaults(L).length).toBeGreaterThan(0);
    expect(adversaryFaults(L)).toEqual(['Satan']);
  });
});

describe('every reader place opens with the issue, then what King Jesus says (DR-2382)', () => {
  it('the paragraph after the title is THE ISSUE, and WHAT DOES KING JESUS SAY? follows it with His own words', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) {
      const text = place(MODULE, p);
      const parts = text.split(/\n+/);
      expect(parts[1], p).toMatch(/^THE ISSUE\. /);
      expect(parts[1].split(/\s+/).length, p).toBeLessThanOrEqual(46);
      expect(parts[2], p).toMatch(/^WHAT DOES KING JESUS SAY\? /);
      expect(parts[2], p).toMatch(/\((Luke|Matthew) \d+:\d+\)/);
      expect(text, p).not.toMatch(/\nWHAT WAS SENT\b/);
    }
  });
});

describe('anchor.ref names every verse quoted in a reader place, and nothing more', () => {
  const refs = MODULE.anchor.ref
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
  const quoted = new Set(
    READER_PLACES.flatMap((p) =>
      quotedPairs(place(MODULE, p))
        .map((q) => q.ref)
        .filter(Boolean)
    )
  );

  it('every anchor reference resolves and the anchor opens on prove all things', () => {
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs[0]).toBe('1 Thessalonians 5:21');
  });

  it('both ways: nothing on the anchor a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].sort()).toEqual([...refs].sort());
  });
});

describe('the report stays reported, the scale stays even, and evasion is never taught', () => {
  it('every reader place carries the facts paragraph, its re-review date and the disclosure that the lesson had AI help', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain(REVIEW);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/not proven|not checked|have not checked/);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/made with help from that|built with help from that/);
  });

  it('every reader place is weighed by the Word and answers why He allows it', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain('WEIGHED BY THE WORD');
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toContain('WHY HE ALLOWS IT');
    expect(MODULE.levels.child).toContain('WHY DOES YAHWEH LET');
  });

  it('no project, company, language or coding tool is named', () => {
    for (const p of READER_PLACES)
      expect(place(MODULE, p), p).not.toMatch(
        /Anthropic|OpenCode|OpenAI|Claude|ChatGPT|Blood|Gleam|Ratel|Rattel|Antt|Java|Python|JavaScript|Rust\b|C\+\+|GitHub|Google/
      );
  });

  it('the page arithmetic is right and shown: 535 rows at 25 a page need 22 pages, not 21', () => {
    expect(21 * 25).toBe(525);
    expect(535 - 21 * 25).toBe(10);
    expect(Math.ceil(535 / 25)).toBe(22);
    expect(22 * 25 >= 535).toBe(true);
    expect(MODULE.lesson).toMatch(/21 pages hold only 525 rows, so 10 rows are lost/);
    expect(MODULE.lesson).toMatch(/Twenty-two pages hold 550 rows/);
  });

  it('the adult lesson quotes no reference more than three times (DR-2010), and the earlier weeks are named', () => {
    const counts = {};
    for (const m of String(MODULE.lesson).matchAll(/\(((?:[1-3] )?[A-Z][a-z]+ \d+:\d+)\)/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(Object.entries(counts).filter(([, n]) => n > 3)).toEqual([]);
    expect(MODULE.lesson).toMatch(/week 77\).*week 9\).*week 36\).*week 141\).*week 37\).*week 143\)/);
  });
});
