// @vitest-environment node
// =============================================================================
// sov128 — every quotation is the corpus verbatim, the Word frames the hour,
// experience and carried skill are in every band, the speaker's figures stay
// reported, the house is traced to its real ledger, and the lesson is whole in
// every band (DR-1938)
// =============================================================================
// Sovereign A.I. week 128, "And experience, hope", is built from an app lesson
// row sent through the Research page door
// (48296902-b17a-40e1-b317-06fc8e73f099), a career coach's video on the
// cybersecurity road and the data-analytics alternative. Built by
// scripts/sov128-fill.mjs, every verse filled from the KJV on disk.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names and that the ledger the lesson describes carries both
// hour columns. It cannot prove the speaker's own stories; they are his.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov128-and-experience-hope.js';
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

const ID = 'sov128-and-experience-hope';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const REPO = join(process.cwd(), '..');
const clone = () => JSON.parse(JSON.stringify(MODULE));
const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (FOUR_BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Romans 5:4', 'experience, hope'],
  ['Proverbs 16:16', 'How much better is it to get wisdom than gold!'],
  ['Genesis 41:35', 'lay up corn under the hand of Pharaoh'],
  ['1 Kings 7:14', 'filled with wisdom, and understanding'],
  ['Genesis 30:27', 'I have learned by experience'],
];
const REVIEW = 're-review: 2027-03-16';

describe('sov128 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 128 and its day, with nothing held', () => {
    expect(WEEK_FILE.ORDER).toBe(128);
    expect(WEEK_FILE.ADDED).toBe('2026-12-16');
    expect(WEEK_FILE.HELD).toBeUndefined();
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 127, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov128-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('experience, hope', 'experience, joy');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the agent prompt quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The coach said "It\u2019s all a trap."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God gave the years. Satan sells the shortcut.';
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

  it('every anchor reference resolves and the anchor opens on experience and wisdom', () => {
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs.slice(0, 2)).toEqual(['Romans 5:4', 'Proverbs 16:16']);
  });

  it('both ways: nothing on the anchor a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].sort()).toEqual([...refs].sort());
  });
});

describe('the speaker’s figures stay reported and the house is traced to its real ledger', () => {
  it('every reader place carries the facts paragraph and its re-review date', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain(REVIEW);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/report|showed us|shown by|his own|coach/i);
  });

  it('the ledger the lesson describes carries both hour columns it names', () => {
    const l = JSON.parse(readFileSync(join(REPO, 'app/src/lib/ai-usage-ledger.json'), 'utf8'));
    const rows = Array.isArray(l) ? l : l.tasks || l.entries;
    expect(rows.length).toBeGreaterThanOrEqual(566);
    expect(rows.every((e) => 'wallClockHours' in e && 'estimateWithoutAiHours' in e)).toBe(true);
  });

  it('the CISSP rule is taught as full-time, the federal median is named, and week 126 is named', () => {
    const all = stringsOf(MODULE).join(' ');
    expect(all).toMatch(/full-time/);
    expect(all).toMatch(/124,910/);
    expect(all).toMatch(/[Ww]eek 126/);
  });
});
