// @vitest-environment node
// =============================================================================
// sov149 — every quotation is the corpus verbatim; no stumblingblock before the
// blind, a yea that means yea, dealing truly, do unto others and counsel are in
// every band; every reader place opens with the issue and what King Jesus says;
// the report stays reported and is corrected where the record corrects it; no
// company, service or product is named; not legal advice; every band is weighed
// by the Word and answers why He allows it (DR-2680)
// =============================================================================
// Sovereign A.I. week 149, "Nor put a stumblingblock before the blind", is built
// from a short video on three things that get an AI-built app sued, which Darrell
// sent through the app's lesson door (app row abbe2ca7-d654-41a5-9659-e81695d7394b).
// Built by scripts/sov149-fill.mjs, every verse filled from the KJV.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names. It cannot prove the speaker's dollar figures; those are
// taught as reported, and the per-download framing is corrected from a reference
// article, not from the statute itself.
import { describe, it, expect } from 'vitest';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov149-a-stumblingblock-before-the-blind.js';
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

const ID = 'sov149-a-stumblingblock-before-the-blind';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const clone = () => JSON.parse(JSON.stringify(MODULE));
const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (FOUR_BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Leviticus 19:14', 'nor put a stumblingblock before the blind'],
  ['Matthew 5:37', 'Yea, yea; Nay, nay'],
  ['Proverbs 12:22', 'they that deal truly are his delight'],
  ['Matthew 7:12', 'do ye even so to them'],
  ['Proverbs 15:22', 'in the multitude of counsellors they are established'],
];
const REVIEW = 're-review: 2027-04-02';

describe('sov149 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 149 and its day, with nothing held', () => {
    expect(WEEK_FILE.ORDER).toBe(149);
    expect(WEEK_FILE.ADDED).toBe('2027-01-02');
    expect(WEEK_FILE.HELD).toBeUndefined();
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 149, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov149-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('nor put a stumblingblock before the blind', 'nor put a stone before the blind');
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

  it('every anchor reference resolves and the anchor opens on the stumblingblock before the blind', () => {
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs[0]).toBe('Leviticus 19:14');
  });

  it('both ways: nothing on the anchor a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].sort()).toEqual([...refs].sort());
  });
});

describe('the report stays reported, the scale stays even, and no company is named', () => {
  it('every reader place carries the facts paragraph, its re-review date, not legal advice, and the coding-agent disclosure', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain(REVIEW);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/not proven|not checked|have not checked/);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/not (legal advice|advice from a lawyer)/);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/built with help from a (coding agent|computer helper)/);
  });

  it('every reader place is weighed by the Word and answers why He allows it', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain('WEIGHED BY THE WORD');
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toContain('WHY HE ALLOWS IT');
    expect(MODULE.levels.child).toContain('WHY DOES YAHWEH LET');
  });

  it('no company, service or product is named', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/Google|Analytics|Stripe|OpenAI|Open AI|Claude|Instagram|Cadacia|Kedasha/i);
  });

  it('the per-download claim is corrected by violation, from the reference article', () => {
    expect(MODULE.lesson).toMatch(/counted by violation rather than by download/);
    for (const p of ['youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/per violation|by violation/);
  });

  it('the adult lesson quotes no reference more than three times (DR-2010), and the earlier week is named', () => {
    const counts = {};
    for (const m of String(MODULE.lesson).matchAll(/\(((?:[1-3] )?[A-Z][a-z]+ \d+:\d+)\)/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(Object.entries(counts).filter(([, n]) => n > 3)).toEqual([]);
    expect(MODULE.lesson).toMatch(/week 145\)/);
  });
});
