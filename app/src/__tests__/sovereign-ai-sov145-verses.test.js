// @vitest-environment node
// =============================================================================
// sov145 — every quotation is the corpus verbatim; nothing covered stays covered,
// honest in the sight of men, the one who does truth comes to the light, the
// golden rule and testing all things are in every band; every reader place opens
// with the issue and what King Jesus says; the report stays reported; no company,
// app, product or payment company is named; evasion is never taught; every band is
// weighed by the Word and answers why He allows it (DR-2507)
// =============================================================================
// Sovereign A.I. week 145, "There is nothing covered, that shall not be revealed",
// is built from a video and a pasted news summary on a hidden device check in an
// AI company's desktop app, which Darrell sent through the app's lesson door (app
// row 728e8c72-8655-4ab6-8987-17504b838530). Built by scripts/sov145-fill.mjs,
// every verse filled from the KJV.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names. It cannot prove what the check asked, the bans, the
// engineers' words or the field counts; they are taught as reported.
import { describe, it, expect } from 'vitest';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov145-there-is-nothing-covered.js';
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

const ID = 'sov145-there-is-nothing-covered';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const clone = () => JSON.parse(JSON.stringify(MODULE));
const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (FOUR_BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Luke 12:2', 'there is nothing covered, that shall not be revealed'],
  ['2 Corinthians 8:21', 'Providing for honest things, not only in the sight of the Lord, but also in the sight of men'],
  ['John 3:21', 'he that doeth truth cometh to the light'],
  ['Matthew 7:12', 'whatsoever ye would that men should do to you, do ye even so to them'],
  ['1 Thessalonians 5:21', 'Prove all things; hold fast that which is good'],
];
const REVIEW = 're-review: 2027-03-28';

describe('sov145 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 145 and its day, with nothing held', () => {
    expect(WEEK_FILE.ORDER).toBe(145);
    expect(WEEK_FILE.ADDED).toBe('2026-12-28');
    expect(WEEK_FILE.HELD).toBeUndefined();
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 145, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov145-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('he that doeth truth cometh to the light', 'he that doeth truth cometh to the door');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the speaker quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The engineer said "it did not read your chats."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God sees the check. Satan hides it.';
    expect(voiceFaults(L).length).toBeGreaterThan(0);
    expect(adversaryFaults(L)).toEqual(['Satan']);
  });
});

describe('every reader place opens with the issue, then what King Jesus says (DR-2382)', () => {
  it('the paragraph after the title is THE ISSUE, and WHAT DOES KING JESUS SAY? follows it with His own words', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) {
      const text = place(MODULE, p);
      const parts = text.split(/\n+/);
      expect(parts[1], p).toMatch(/^THE ISSUE\. /);
      expect(parts[1].split(/\s+/).length, p).toBeLessThanOrEqual(46);
      expect(parts[2], p).toMatch(/^WHAT DOES KING JESUS SAY\? /);
      expect(parts[2], p).toMatch(/\((Luke|Matthew) \d+:\d+\)/);
      expect(text, p).not.toMatch(/\nWHAT WAS SENT\b/);
    }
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

  it('every anchor reference resolves and the anchor opens on nothing covered', () => {
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs[0]).toBe('Luke 12:2');
  });

  it('both ways: nothing on the anchor a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].sort()).toEqual([...refs].sort());
  });
});

describe('the report stays reported, the scale stays even, and evasion is never taught', () => {
  it('every reader place carries the facts paragraph, its re-review date and the disclosure that the lesson had AI help', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain(REVIEW);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/not verified here|not checked|have not checked/);
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toMatch(/made with help from that|built with help from that/);
  });

  it('every reader place is weighed by the Word and answers why He allows it', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).toContain('WEIGHED BY THE WORD');
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toContain('WHY HE ALLOWS IT');
    expect(MODULE.levels.child).toContain('WHY DOES YAHWEH LET');
  });

  it('no company, app, product or payment company is named, and the engineers are named by role', () => {
    for (const p of READER_PLACES)
      expect(place(MODULE, p), p).not.toMatch(/OpenAI|Anthropic|Claude|ChatGPT|Microsoft|GitHub|Gemini|Google|Stripe|Umber|Osmani|WJZP|Windows|Mac\b|Apple/);
  });

  it('never teaches evasion: every band that names a plugin to fool a check warns against it', () => {
    for (const p of ['lesson', ...FOUR_BANDS]) expect(place(MODULE, p), p).not.toMatch(/how to (spoof|evade|fool)/i);
    expect(MODULE.lesson).toMatch(/Never install a plugin that promises to fool a fraud check/);
  });

  it('the adult lesson quotes no reference more than three times (DR-2010), and the earlier weeks are named', () => {
    const counts = {};
    for (const m of String(MODULE.lesson).matchAll(/\(((?:[1-3] )?[A-Z][a-z]+ \d+:\d+)\)/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(Object.entries(counts).filter(([, n]) => n > 3)).toEqual([]);
    expect(MODULE.lesson).toMatch(/week 143.*week 139.*week 121/);
  });
});
