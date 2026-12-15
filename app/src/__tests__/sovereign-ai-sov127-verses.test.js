// @vitest-environment node
// =============================================================================
// sov127 — every quotation is the corpus verbatim, the Word frames the hour,
// the search, the gate and the order of correction are carried in every band,
// the coach's firewall stays reported, the house is traced to its real change
// road, and the lesson is whole in every band (DR-1918)
// =============================================================================
// Sovereign A.I. week 127, "The honour of kings is to search out a matter", is
// built from an app lesson row sent through the Research page door
// (0d659ae2-e1f8-4ca7-992f-1e07839d23ec), the same coach as week 126 auditing
// a firewall live. Built by scripts/sov127-fill.mjs, every verse filled from
// the KJV on disk.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names and that the change road the lesson describes exists.
// It cannot prove the coach's firewall screens; they are taught as his.
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov127-the-honour-of-kings-is-to-search-out-a-matter.js';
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

const ID = 'sov127-the-honour-of-kings-is-to-search-out-a-matter';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const REPO = join(process.cwd(), '..');
const clone = () => JSON.parse(JSON.stringify(MODULE));
const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (FOUR_BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Proverbs 25:2', 'the honour of kings is to search out a matter'],
  ['Proverbs 18:13', 'He that answereth a matter before he heareth it'],
  ['Proverbs 18:17', 'his neighbour cometh and searcheth him'],
  ['Nehemiah 7:3', 'let them shut the doors, and bar them'],
  ['1 Corinthians 14:40', 'decently and in order'],
  ['2 Corinthians 13:1', 'In the mouth of two or three witnesses'],
];
const REVIEW = 're-review: 2027-03-15';

describe('sov127 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 127 and its day, with nothing held', () => {
    expect(WEEK_FILE.ORDER).toBe(127);
    expect(WEEK_FILE.ADDED).toBe('2026-12-15');
    expect(WEEK_FILE.HELD).toBeUndefined();
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 127, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov127-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('to search out a matter', 'to look out a matter');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the agent prompt quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The coach said "No opinions in this."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God keeps the gate. Satan tries the lock.';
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

  it('every anchor reference resolves and the anchor opens on the search and the hearing', () => {
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs.slice(0, 2)).toEqual(['Proverbs 25:2', 'Proverbs 18:13']);
  });

  it('both ways: nothing on the anchor a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].sort()).toEqual([...refs].sort());
  });
});

describe('the coach’s firewall stays reported and the house is traced to its real change road', () => {
  it('every reader place carries the facts paragraph and its re-review date', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain(REVIEW);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/report|showed us|shown by|his own|coach/i);
  });

  it('the change road the lesson describes exists: CI, the PR opener and auto-merge', () => {
    for (const f of ['ci.yml', 'auto-open-pr.yml', 'auto-merge.yml']) expect(existsSync(join(REPO, '.github/workflows', f)), f).toBe(true);
  });

  it('the requirement numbers taught are the documented ones, and week 126 is named', () => {
    const all = stringsOf(MODULE).join(' ');
    expect(all).toMatch(/8\.3\.4/);
    expect(all).toMatch(/8\.3\.6/);
    expect(all).toMatch(/week 126/);
    expect(all).toMatch(/not more than ten/);
  });
});
