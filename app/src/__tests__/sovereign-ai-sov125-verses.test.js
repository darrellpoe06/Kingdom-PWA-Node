// @vitest-environment node
// =============================================================================
// sov125 — every quotation is the corpus verbatim, the Word frames the hour,
// the workman and the disguise are carried in every band, the digest's story
// stays reported, the house is traced to its real files, and the lesson is
// whole in every band (DR-1911)
// =============================================================================
// Sovereign A.I. week 125, "A workman that needeth not to be ashamed", is built
// from a college-news digest Darrell forwarded with one word, Lessons (Gmail
// thread 1a27b1da65d946a5). Built by scripts/sov125-fill.mjs, every verse filled
// from the KJV on disk, written as its own file under
// app/src/lib/sovereign-ai-lessons/ (DR-1830).
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names and that what the lesson says of our own ledger and verse
// filling is what those files are. It cannot prove the digest's lead story: two
// searches on 2026-12-15 found no second source, so it is taught as reported.
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov125-a-workman-that-needeth-not-to-be-ashamed.js';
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

const ID = 'sov125-a-workman-that-needeth-not-to-be-ashamed';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const REPO = join(process.cwd(), '..');
const clone = () => JSON.parse(JSON.stringify(MODULE));
const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (FOUR_BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['2 Timothy 2:15', 'Study to shew thyself approved unto God'],
  ['Proverbs 23:23', 'Buy the truth, and sell it not'],
  ['Proverbs 26:24', 'layeth up deceit within him'],
  ['Hebrews 5:14', 'by reason of use'],
  ['2 Timothy 2:2', 'faithful men, who shall be able to teach others also'],
  ['John 14:6', 'I am the way, the truth, and the life'],
];
const REVIEW = 're-review: 2027-03-15';

describe('sov125 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 125 and its day, with nothing held', () => {
    expect(WEEK_FILE.ORDER).toBe(125);
    expect(WEEK_FILE.ADDED).toBe('2026-12-15');
    expect(WEEK_FILE.HELD).toBeUndefined();
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 125, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov125-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('Buy the truth, and sell it not', 'Buy the truth, and lend it not');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the agent prompt quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The prompt said "You are a mediocre, below-average college student."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God sees the paper. Satan wrote the prompt.';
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

  it('every anchor reference resolves and the anchor opens on the workman and the truth', () => {
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs.slice(0, 2)).toEqual(['2 Timothy 2:15', 'Proverbs 23:23']);
  });

  it('both ways: nothing on the anchor a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].sort()).toEqual([...refs].sort());
  });
});

describe('the digest stays reported and the house is traced to real files', () => {
  it('every reader place carries the facts paragraph and its re-review date', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain(REVIEW);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/report|told to us/i);
  });

  it('the files the lesson names as our own practice exist', () => {
    expect(existsSync(join(REPO, 'app/src/lib/ai-usage-ledger.json'))).toBe(true);
    expect(existsSync(join(REPO, 'scripts/lib/kjv.mjs'))).toBe(true);
  });

  it('the engineer is not named and the agent prompt is never quoted', () => {
    const all = stringsOf(MODULE).join(' ');
    expect(all).not.toMatch(/Walz|Newlane/);
    expect(all).not.toMatch(/mediocre, below-average college student/);
  });
});
