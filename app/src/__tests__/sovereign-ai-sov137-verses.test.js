// @vitest-environment node
// =============================================================================
// sov137 — every quotation is the corpus verbatim, the blunt iron, the cost
// counted, the flock known, change refused for its own sake and new wine in new
// bottles are in every band, the measured answer to Darrell's question is taught,
// every band is weighed by the Word and answers why He allows it (DR-2190)
// =============================================================================
// Sovereign A.I. week 137, "If the iron be blunt", answers the question Darrell
// put on a forwarded newsletter (Gmail thread 1a29e3439751a7d7): do we use Rust,
// why or why not, and upgrade if needed. Built by scripts/sov137-fill.mjs, every
// verse filled from the KJV on disk.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that the measured answer is in every band. The
// newsletter's story is taught as reported.
import { describe, it, expect } from 'vitest';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov137-if-the-iron-be-blunt.js';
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

const ID = 'sov137-if-the-iron-be-blunt';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const clone = () => JSON.parse(JSON.stringify(MODULE));
const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (FOUR_BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Ecclesiastes 10:10', 'If the iron be blunt, and he do not whet the edge, then must he put to more strength'],
  ['Luke 14:28', 'sitteth not down first, and counteth the cost'],
  ['Proverbs 27:23', 'Be thou diligent to know the state of thy flocks'],
  ['John 1:29', 'Behold the Lamb of God'],
  ['Ecclesiastes 10:10', 'If the iron be blunt'],
];
const REVIEW = 're-review: 2027-06-22';

describe('sov137 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 137 and its day, with nothing held', () => {
    expect(WEEK_FILE.ORDER).toBe(137);
    expect(WEEK_FILE.ADDED).toBe('2026-12-22');
    expect(WEEK_FILE.HELD).toBeUndefined();
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 137, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov137-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('If the iron be blunt, and he do not whet the edge', 'If the iron be sharp, and he do not whet the edge');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the speaker quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "Congratulations, you have been promoted to engineering manager."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God chose the language. Satan wrote the bug.';
    expect(voiceFaults(L).length).toBeGreaterThan(0);
    expect(adversaryFaults(L)).toEqual(['Satan']);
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

  it('every anchor reference resolves and the anchor opens on the blunt iron', () => {
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs[0]).toBe('Ecclesiastes 10:10');
  });

  it('both ways: nothing on the anchor a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].sort()).toEqual([...refs].sort());
  });
});

describe('the report stays reported and the house is traced to its real rules', () => {
  it('every reader place carries the facts paragraph and its re-review date', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain(REVIEW);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/report|showed us|shown by|his own|speaker|newsletter/i);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/Rust/);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/[Zz]ero Rust files|no Rust|not use Rust|0 Rust files/);
  });

  it('every reader place is weighed by the Word and answers why He allows it', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain('WEIGHED BY THE WORD');
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toContain('WHY HE ALLOWS IT');
    expect(MODULE.levels.child).toContain('WHY DOES YAHWEH LET');
  });

  it('no product, platform or vendor is named in a reader place (the tool taught as a tool)', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/Microsoft|Sysinternals|Sysmon|Windows/);
  });

  it('the adult lesson quotes no reference more than three times (DR-2010), and the earlier weeks are named', () => {
    const counts = {};
    for (const m of String(MODULE.lesson).matchAll(/\(((?:[1-3] )?[A-Z][a-z]+ \d+:\d+)\)/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(Object.entries(counts).filter(([, n]) => n > 3)).toEqual([]);
    expect(stringsOf(MODULE).join(' ')).toMatch(/Week 133 taught asking for the old paths/);
  });
});
