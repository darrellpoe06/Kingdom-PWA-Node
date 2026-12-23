// @vitest-environment node
// =============================================================================
// sov142 — every quotation is the corpus verbatim, many counsellors, able men
// who fear Yahweh, the righteous in authority, the prudent who foresee and the
// neighbor who searches are in every band, the program's claims stay reported,
// no person, company, network or model is named, every band is weighed by the
// Word and answers why He allows it (DR-2217)
// =============================================================================
// Sovereign A.I. week 142, "In the multitude of counsellors there is safety",
// is built from one episode of a daily political program Darrell sent through
// the app's lesson door (app row 9754efa4-3a57-4dbb-abb2-bb2557132972), on
// federal A.I. regulation. Built by scripts/sov142-fill.mjs, every verse filled
// from the KJV.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names. It cannot prove the program's polls, sums or security
// claims; they are taught as reported.
import { describe, it, expect } from 'vitest';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov142-in-the-multitude-of-counsellors-there-is-safety.js';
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

const ID = 'sov142-in-the-multitude-of-counsellors-there-is-safety';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const clone = () => JSON.parse(JSON.stringify(MODULE));
const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (FOUR_BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Proverbs 11:14', 'in the multitude of counsellors there is safety'],
  ['Exodus 18:21', 'able men, such as fear God, men of truth, hating covetousness'],
  ['Proverbs 29:2', 'When the righteous are in authority, the people rejoice'],
  ['Proverbs 22:3', 'A prudent man foreseeth the evil, and hideth himself'],
  ['Proverbs 18:17', 'He that is first in his own cause seemeth just'],
];
const REVIEW = 're-review: 2027-03-23';

describe('sov142 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 142 and its day, with nothing held', () => {
    expect(WEEK_FILE.ORDER).toBe(142);
    expect(WEEK_FILE.ADDED).toBe('2026-12-23');
    expect(WEEK_FILE.HELD).toBeUndefined();
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 142, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov142-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('in the multitude of counsellors there is safety', 'in the multitude of counsellors there is danger');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the speaker quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "Congratulations, you have been promoted to engineering manager."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God holds the weights. Satan writes the bill.';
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

  it('every anchor reference resolves and the anchor opens on many counsellors', () => {
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs[0]).toBe('Proverbs 11:14');
  });

  it('both ways: nothing on the anchor a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].sort()).toEqual([...refs].sort());
  });
});

describe('the report stays reported and the house is traced to its real rules', () => {
  it('every reader place carries the facts paragraph and its re-review date', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain(REVIEW);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/reported|report|what the show says/i);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/Proverbs 11:14/);
  });

  it('every reader place is weighed by the Word and answers why He allows it', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain('WEIGHED BY THE WORD');
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toContain('WHY HE ALLOWS IT');
    expect(MODULE.levels.child).toContain('WHY DOES YAHWEH LET');
  });

  it('no person on the program is named in a reader place, and the gossip is left out', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/Jensen|Lutnik|Heinrich|Byer|Moran|Garrett|affair/i);
  });

  it('no product, platform or vendor is named in a reader place (the tool taught as a tool)', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/OpenAI|Anthropic|Claude|ChatGPT|Microsoft|GitHub|Hugging|Gemini|Google|SHI\b/);
  });

  it('the adult lesson quotes no reference more than three times (DR-2010), and the earlier weeks are named', () => {
    const counts = {};
    for (const m of String(MODULE.lesson).matchAll(/\(((?:[1-3] )?[A-Z][a-z]+ \d+:\d+)\)/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(Object.entries(counts).filter(([, n]) => n > 3)).toEqual([]);
    expect(stringsOf(MODULE).join(' ')).toMatch(/Weeks 135 and 138 taught nearby ground/);
  });
});
