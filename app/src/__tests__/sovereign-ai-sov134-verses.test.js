// @vitest-environment node
// =============================================================================
// sov134 — every quotation is the corpus verbatim, the test of every story, the
// plan before the film, the hook refused and the worker honored are in every
// band, the creator's claims stay reported, every band is weighed by the Word
// and answers why He allows it, and the lesson is whole in every band (DR-2102)
// =============================================================================
// Sovereign A.I. week 134, "Write the vision, and make it plain", is built from
// an A.I. creator's microdrama tutorial Darrell sent through the app's lesson
// door (app row 451270bd-4695-46ab-93d0-5c99217a48e6). Built by
// scripts/sov134-fill.mjs, every verse filled from the KJV on disk.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names. It cannot prove the creator's figures; they are taught
// as reported, and no product or vendor is endorsed.
import { describe, it, expect } from 'vitest';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov134-write-the-vision-and-make-it-plain.js';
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

const ID = 'sov134-write-the-vision-and-make-it-plain';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const clone = () => JSON.parse(JSON.stringify(MODULE));
const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (FOUR_BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Philippians 4:8', 'whatsoever things are true'],
  ['Habakkuk 2:2', 'Write the vision, and make it plain upon tables'],
  ['1 Corinthians 6:12', 'I will not be brought under the power of any'],
  ['Luke 10:7', 'the labourer is worthy of his hire'],
  ['Ecclesiastes 7:29', 'they have sought out many inventions'],
];
const REVIEW = 're-review: 2027-03-20';

describe('sov134 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 134 and its day, with nothing held', () => {
    expect(WEEK_FILE.ORDER).toBe(134);
    expect(WEEK_FILE.ADDED).toBe('2026-12-20');
    expect(WEEK_FILE.HELD).toBeUndefined();
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 134, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov134-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('Write the vision, and make it plain upon tables', 'Write the vision, and make it fast upon tables');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the speaker quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The creator said "We just want to be lazy creative directors."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God makes the film. Satan writes the hook.';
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

  it('every anchor reference resolves and the anchor opens on the test of every story', () => {
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs[0]).toBe('Philippians 4:8');
  });

  it('both ways: nothing on the anchor a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].sort()).toEqual([...refs].sort());
  });
});

describe('the report stays reported and the house is traced to its real rules', () => {
  it('every reader place carries the facts paragraph and its re-review date', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain(REVIEW);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/report|showed us|shown by|his own|speaker/i);
  });

  it('every reader place is weighed by the Word and answers why He allows it', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain('WEIGHED BY THE WORD');
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toContain('WHY HE ALLOWS IT');
    expect(MODULE.levels.child).toContain('WHY DOES YAHWEH LET');
  });

  it('no product, platform or vendor is named in a reader place (the tool taught as a tool)', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/Higgsfield|HappyWan|Claude|ChatGPT|Photoshop/);
  });

  it('the adult lesson quotes no reference more than three times (DR-2010), and the earlier weeks are named', () => {
    const counts = {};
    for (const m of String(MODULE.lesson).matchAll(/\(((?:[1-3] )?[A-Z][a-z]+ \d+:\d+)\)/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(Object.entries(counts).filter(([, n]) => n > 3)).toEqual([]);
    expect(stringsOf(MODULE).join(' ')).toMatch(/Week 133 is named, not re-taught/);
  });
});
