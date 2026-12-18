// @vitest-environment node
// =============================================================================
// sov129 — every quotation is the corpus verbatim, the Word frames the hour,
// the reading, the fruit and the stop line are in every band, the report stays
// reported, the house is traced to its real gates, and the lesson is whole in
// every band (DR-2039)
// =============================================================================
// Sovereign A.I. week 129, "Of making many books there is no end", is built
// from an A.I. newsletter Darrell forwarded with one word, Lesson (Gmail thread
// 1a27ef0ccfe6ccb8). Built by scripts/sov129-fill.mjs, every verse filled from
// the KJV on disk.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names and that the house rules the lesson cites are in
// CLAUDE.md. It cannot prove the company's figures; they are taught as reported.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov129-of-making-many-books-there-is-no-end.js';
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

const ID = 'sov129-of-making-many-books-there-is-no-end';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const REPO = join(process.cwd(), '..');
const clone = () => JSON.parse(JSON.stringify(MODULE));
const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (FOUR_BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Ecclesiastes 12:12', 'of making many books there is no end'],
  ['1 Corinthians 3:13', 'the fire shall try every man’s work'],
  ['Galatians 6:4', 'let every man prove his own work'],
  ['Proverbs 29:20', 'Seest thou a man that is hasty in his words?'],
  ['Daniel 7:10', 'the books were opened'],
];
const REVIEW = 're-review: 2027-03-18';

describe('sov129 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 129 and its day, with nothing held', () => {
    expect(WEEK_FILE.ORDER).toBe(129);
    expect(WEEK_FILE.ADDED).toBe('2026-12-18');
    expect(WEEK_FILE.HELD).toBeUndefined();
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 127, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov129-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('of making many books there is no end', 'of making many books there is an end');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the agent prompt quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "You\u2019ve invented bureaucracy."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God reads every book. Satan forges the report.';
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

  it('every anchor reference resolves and the anchor opens on many books and the fire', () => {
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs.slice(0, 2)).toEqual(['Ecclesiastes 12:12', '1 Corinthians 3:13']);
  });

  it('both ways: nothing on the anchor a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].sort()).toEqual([...refs].sort());
  });
});

describe('the report stays reported and the house is traced to its real gates', () => {
  it('every reader place carries the facts paragraph and its re-review date', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain(REVIEW);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/report|showed us|shown by|his own|coach/i);
  });

  it('the house rules the lesson cites are in CLAUDE.md: the gate is the brake, and the narrow stop line', () => {
    const md = readFileSync(join(REPO, 'CLAUDE.md'), 'utf8');
    expect(md).toMatch(/The gate is the brake; `hold` is the governor's hand/);
    expect(md).toMatch(/real money moving, a destructive\/irreversible action, a new external-facing publication/);
  });

  it('the adult lesson quotes no reference more than three times (DR-2010), and the earlier weeks are named', () => {
    const counts = {};
    for (const m of String(MODULE.lesson).matchAll(/\(((?:[1-3] )?[A-Z][a-z]+ \d+:\d+)\)/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(Object.entries(counts).filter(([, n]) => n > 3)).toEqual([]);
    expect(stringsOf(MODULE).join(' ')).toMatch(/weeks 23, 29 and 124/);
  });
});
