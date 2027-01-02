// @vitest-environment node
// =============================================================================
// sov148 — every quotation is the corpus verbatim; the house built by wisdom, the
// chambers filled by knowledge, the vision written plain, wisdom to direct and the
// prudent man who tests are in every band; every reader place opens with the issue
// and what King Jesus says; the report stays reported; no tool, team or company is
// named; every band is weighed by the Word and answers why He allows it (DR-2676)
// =============================================================================
// Sovereign A.I. week 148, "Through wisdom is an house builded", is built from a
// short video on coding helpers that reread the same files every session and a
// free tool that keeps a map of the code, which Darrell sent through the app's
// lesson door (app row 7180df5f-aaf5-4aa1-bdf4-a0b81c6bb51c). Built by
// scripts/sov148-fill.mjs, every verse filled from the KJV.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names and that the example sum is right. It cannot prove the
// makers' or the speaker's figures; those are taught as reported.
import { describe, it, expect } from 'vitest';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov148-through-wisdom-is-an-house-builded.js';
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

const ID = 'sov148-through-wisdom-is-an-house-builded';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const clone = () => JSON.parse(JSON.stringify(MODULE));
const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (FOUR_BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Proverbs 24:3', 'Through wisdom is an house builded'],
  ['Proverbs 24:4', 'by knowledge shall the chambers be filled'],
  ['Habakkuk 2:2', 'Write the vision, and make it plain'],
  ['Ecclesiastes 10:10', 'wisdom is profitable to direct'],
  ['Proverbs 14:15', 'the prudent man looketh well to his going'],
];
const REVIEW = 're-review: 2027-04-02';

describe('sov148 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 148 and its day, with nothing held', () => {
    expect(WEEK_FILE.ORDER).toBe(148);
    expect(WEEK_FILE.ADDED).toBe('2027-01-02');
    expect(WEEK_FILE.HELD).toBeUndefined();
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 148, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov148-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('Through wisdom is an house builded', 'Through wisdom is a house builded');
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

  it('every anchor reference resolves and the anchor opens on the house built by wisdom', () => {
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs[0]).toBe('Proverbs 24:3');
  });

  it('both ways: nothing on the anchor a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].sort()).toEqual([...refs].sort());
  });
});

describe('the report stays reported, the scale stays even, and no brand is taught', () => {
  it('every reader place carries the facts paragraph, its re-review date and the disclosure that this app was built with a coding agent', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain(REVIEW);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/not proven|not checked|have not checked|have not tested/);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/built with help from a (coding agent|computer helper)/);
  });

  it('every reader place is weighed by the Word and answers why He allows it', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain('WEIGHED BY THE WORD');
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toContain('WHY HE ALLOWS IT');
    expect(MODULE.levels.child).toContain('WHY DOES YAHWEH LET');
  });

  it('no tool, team or company is named, and the comment-for-a-prompt offer is not repeated as a call', () => {
    for (const p of READER_PLACES)
      expect(place(MODULE, p), p).not.toMatch(/Graph(ed|ify)|Trail\b|Sabi|Claude|GitHub|Cursor|Copilot|Instagram|comment the word map/i);
  });

  it('the example sum is right and shown', () => {
    expect(50 * 0.7).toBe(35);
    expect((50 - 35) * 12).toBe(180);
    expect(MODULE.lesson).toMatch(/30 percent less would be 35 dollars, a saving of 15 dollars a month, or 180 dollars a year/);
  });

  it('the adult lesson quotes no reference more than three times (DR-2010), and the earlier weeks are named', () => {
    const counts = {};
    for (const m of String(MODULE.lesson).matchAll(/\(((?:[1-3] )?[A-Z][a-z]+ \d+:\d+)\)/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(Object.entries(counts).filter(([, n]) => n > 3)).toEqual([]);
    expect(MODULE.lesson).toMatch(/week 147\).*week 124\).*week 134\).*week 137\)/);
  });
});
