// @vitest-environment node
// =============================================================================
// sov133 — every quotation is the corpus verbatim, the old paths, order, the
// record found, the pattern before the work and the steward's knowledge are in
// every band, the speaker's claims stay reported, the house is traced to its
// real rules, and the lesson is whole in every band (DR-2076)
// =============================================================================
// Sovereign A.I. week 133, "Ask for the old paths", is built from an A.I.
// creator's video Darrell sent through the app's lesson door (app row
// 87d303ea-6b84-413e-b3be-d8be8b9d87bc). Built by scripts/sov133-fill.mjs,
// every verse filled from the KJV on disk.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names and that the house rules the lesson cites are in
// CLAUDE.md. It cannot prove the speaker's claims; they are taught as reported.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov133-ask-for-the-old-paths.js';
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

const ID = 'sov133-ask-for-the-old-paths';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const REPO = join(process.cwd(), '..');
const clone = () => JSON.parse(JSON.stringify(MODULE));
const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (FOUR_BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Jeremiah 6:16', 'ask for the old paths, where is the good way'],
  ['1 Corinthians 14:40', 'Let all things be done decently and in order'],
  ['Ezra 6:1', 'search was made in the house of the rolls'],
  ['Exodus 25:40', 'look that thou make them after their pattern'],
  ['Proverbs 27:23', 'Be thou diligent to know the state of thy flocks'],
];
const REVIEW = 're-review: 2027-03-19';

describe('sov133 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 133 and its day, with nothing held', () => {
    expect(WEEK_FILE.ORDER).toBe(133);
    expect(WEEK_FILE.ADDED).toBe('2026-12-19');
    expect(WEEK_FILE.HELD).toBeUndefined();
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 133, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov133-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('ask for the old paths, where is the good way', 'ask for the new paths, where is the fast way');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the speaker quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The creator said "You do not need a thousand agents."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God orders the house. Satan scatters the files.';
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

  it('every anchor reference resolves and the anchor opens on the old paths', () => {
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs.slice(0, 2)).toEqual(['Jeremiah 6:16', '1 Corinthians 14:40']);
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

  it('the house claim the lesson makes is in CLAUDE.md: ICM as Layer 0, a separate router, and the fold that keeps the first file lean', () => {
    const md = readFileSync(join(REPO, 'CLAUDE.md'), 'utf8');
    expect(md).toMatch(/Interpretable Context Methodology/);
    expect(md).toMatch(/arXiv:2603\.16021/);
    expect(md).toMatch(/DR-0245 fold discipline/);
    expect(existsSync(join(REPO, 'docs', 'CONTEXT.md'))).toBe(true);
    // The lesson says the first file is about 460 lines; hold it to the real file.
    const lines = md.split(String.fromCharCode(10)).length;
    expect(lines).toBeGreaterThan(380);
    expect(lines).toBeLessThan(560);
  });

  it('the adult lesson quotes no reference more than three times (DR-2010), and the earlier weeks are named', () => {
    const counts = {};
    for (const m of String(MODULE.lesson).matchAll(/\(((?:[1-3] )?[A-Z][a-z]+ \d+:\d+)\)/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(Object.entries(counts).filter(([, n]) => n > 3)).toEqual([]);
    expect(stringsOf(MODULE).join(' ')).toMatch(/Weeks 129 and 130 are named, not re-taught/);
  });
});
