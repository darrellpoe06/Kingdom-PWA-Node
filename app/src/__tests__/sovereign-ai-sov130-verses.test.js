// @vitest-environment node
// =============================================================================
// sov130 — every quotation is the corpus verbatim, the one thing needful, the
// son who said he went, the cost and the sorted net are in every band, the
// talk stays reported, the house is traced to its real rules, and the lesson is
// whole in every band (DR-2051)
// =============================================================================
// Sovereign A.I. week 130, "One thing is needful", is built from a talk Darrell
// sent through the app's lesson door (app row
// 12fcc872-5d36-4a2e-ab9d-bbbb427c60f4). Built by scripts/sov130-fill.mjs,
// every verse filled from the KJV on disk.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names and that the house rules the lesson cites are in
// CLAUDE.md. It cannot prove the speaker's claims; they are taught as reported.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov130-one-thing-is-needful.js';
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

const ID = 'sov130-one-thing-is-needful';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const REPO = join(process.cwd(), '..');
const clone = () => JSON.parse(JSON.stringify(MODULE));
const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (FOUR_BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Luke 10:42', 'one thing is needful'],
  ['Ecclesiastes 4:6', 'Better is an handful with quietness'],
  ['Matthew 21:30', 'I go, sir: and went not'],
  ['Galatians 6:4', 'let every man prove his own work'],
  ['Matthew 13:48', 'gathered the good into vessels'],
];
const REVIEW = 're-review: 2027-03-19';

describe('sov130 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 130 and its day, with nothing held', () => {
    expect(WEEK_FILE.ORDER).toBe(130);
    expect(WEEK_FILE.ADDED).toBe('2026-12-19');
    expect(WEEK_FILE.HELD).toBeUndefined();
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 130, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov130-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('one thing is needful', 'two things are needful');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the speaker quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The speaker said "Agents, as we know them, are dead."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God picks the one thing. Satan builds the thirty bots.';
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

  it('every anchor reference resolves and the anchor opens on the one thing needful', () => {
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs.slice(0, 2)).toEqual(['Luke 10:42', 'Ecclesiastes 4:6']);
  });

  it('both ways: nothing on the anchor a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].sort()).toEqual([...refs].sort());
  });
});

describe('the report stays reported and the house is traced to its real rules', () => {
  it('every reader place carries the facts paragraph and its re-review date', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain(REVIEW);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/report|showed us|shown by|his own|coach/i);
  });

  it('the house rules the lesson cites are in CLAUDE.md: lanes under one orchestrator, a re-review date, and the narrow stop line', () => {
    const md = readFileSync(join(REPO, 'CLAUDE.md'), 'utf8');
    expect(md).toMatch(/DR-0077 \(lanes \+ one orchestrator\)/);
    expect(md).toMatch(/A justified non-improvement is a recorded decision WITH a re-review date/);
    expect(md).toMatch(/real money moving, a destructive\/irreversible action, a new external-facing publication/);
  });

  it('the adult lesson quotes no reference more than three times (DR-2010), and the earlier weeks are named', () => {
    const counts = {};
    for (const m of String(MODULE.lesson).matchAll(/\(((?:[1-3] )?[A-Z][a-z]+ \d+:\d+)\)/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(Object.entries(counts).filter(([, n]) => n > 3)).toEqual([]);
    expect(stringsOf(MODULE).join(' ')).toMatch(/[Ww]eeks 23, 29 and 129/);
  });
});
