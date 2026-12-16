// @vitest-environment node
// =============================================================================
// sov126 — every quotation is the corpus verbatim, the Word frames the hour,
// the gift and the room are carried in every band, the coach's claims stay
// reported, the house is traced to its real checkout, and the lesson is whole
// in every band (DR-1917)
// =============================================================================
// Sovereign A.I. week 126, "A man's gift maketh room for him", is built from an
// app lesson row sent through the Research page door
// (082adc70-d145-4e67-a8c9-89f0af6fe639), a career coach's video on the
// company-sponsored card-security assessor credential. Built by
// scripts/sov126-fill.mjs, every verse filled from the KJV on disk.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names and that what the lesson says of our checkout is what
// the file says. It cannot prove the coach's pay figures or success stories;
// they are taught as his.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov126-a-mans-gift-maketh-room-for-him.js';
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

const ID = 'sov126-a-mans-gift-maketh-room-for-him';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const REPO = join(process.cwd(), '..');
const clone = () => JSON.parse(JSON.stringify(MODULE));
const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (FOUR_BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Proverbs 18:16', 'A man’s gift maketh room for him'],
  ['Proverbs 22:29', 'Seest thou a man diligent in his business? he shall stand before kings'],
  ['Genesis 39:4', 'he made him overseer over his house'],
  ['Nehemiah 8:8', 'gave the sense, and caused them to understand the reading'],
  ['Proverbs 14:15', 'the prudent man looketh well to his going'],
  ['John 1:29', 'Behold the Lamb of God'],
];
const REVIEW = 're-review: 2027-03-15';

describe('sov126 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 126 and its day, with nothing held', () => {
    expect(WEEK_FILE.ORDER).toBe(126);
    expect(WEEK_FILE.ADDED).toBe('2026-12-15');
    expect(WEEK_FILE.HELD).toBeUndefined();
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 126, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov126-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('maketh room for him', 'maketh way for him');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the agent prompt quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The coach said "PCI is the specialty."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God gives the gift. Satan sells the hype.';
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

  it('every anchor reference resolves and the anchor opens on the gift and the diligent man', () => {
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs.slice(0, 2)).toEqual(['Proverbs 18:16', 'Proverbs 22:29']);
  });

  it('both ways: nothing on the anchor a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].sort()).toEqual([...refs].sort());
  });
});

describe('the coach’s claims stay reported and the house is traced to its real checkout', () => {
  it('every reader place carries the facts paragraph and its re-review date', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain(REVIEW);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/report|told us/i);
  });

  it('the checkout the lesson describes holds no key and moves no money, as its own file says', () => {
    const p = join(REPO, 'app/src/lib/poetech-plus.js');
    expect(existsSync(p)).toBe(true);
    expect(readFileSync(p, 'utf8')).toMatch(/It moves no money and holds no key/);
  });

  it('the paid program is named only as not promoted, and week 127 is named', () => {
    const all = stringsOf(MODULE).join(' ');
    expect(all).toMatch(/not promote/);
    expect(all).toMatch(/week 127/);
  });
});
