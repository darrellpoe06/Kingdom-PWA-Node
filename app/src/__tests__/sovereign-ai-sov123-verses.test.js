// @vitest-environment node
// =============================================================================
// sov123 — every quotation is the corpus verbatim, the Word frames the hour,
// the seller's survey stays the seller's report, the three false weights and
// what scale does are carried in every band, the house is traced to its real
// files, and the lesson is whole in every band (DR-1866)
// =============================================================================
// Sovereign A.I. week 123, "Divers weights in the bag", is built from a
// sponsored message in a CIO newsletter that Darrell forwarded with one word,
// Lesson (Gmail thread 1a25af58e06225b7). Built by scripts/sov123-fill.mjs,
// every verse filled from the KJV on disk, written as its own file under
// app/src/lib/sovereign-ai-lessons/ (DR-1830).
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of our quotation gate,
// our thread-to-record key and our freshness rules is what those files say. It
// cannot prove the vendor's survey figures (the vendor's own report, read only
// as the sponsored message printed them on 2026-12-08), nor that every place
// the app speaks from a stored contact record has been checked; that last is
// the re-review.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov123-divers-weights-in-the-bag.js';
import { fourBandFaults, fk, words, overlapOf, FOUR_BANDS } from './fixtures/four-band-ladder.js';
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

const ID = 'sov123-divers-weights-in-the-bag';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const REPO = join(process.cwd(), '..');
const src = (rel) => {
  const p = join(REPO, rel);
  return existsSync(p) ? readFileSync(p, 'utf8') : '';
};
const clone = () => JSON.parse(JSON.stringify(MODULE));

const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const TEACHING_PLACES = ['lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (['child', 'youth', 'teen', 'senior'].includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Deuteronomy 25:15', 'a perfect and just weight'],
  ['Proverbs 20:10', 'Divers weights, and divers measures'],
  ['Proverbs 14:5', 'A faithful witness will not lie'],
];
const REVIEW = 're-review: 2027-01-25';

// MEASURED 2026-12-14 on the written module (scripts/sov123-fill.mjs output):
// 17 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 17;
const QUOTED_FLOOR = 80;

describe('sov123 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 123, its day, and the in-flight hold of 114..122', () => {
    expect(WEEK_FILE.ORDER).toBe(123);
    expect(WEEK_FILE.ADDED).toBe('2026-12-14');
    expect(WEEK_FILE.HELD).toEqual([114, 115, 116, 117, 118, 119, 120, 121, 122]);
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 123, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov123-/.test(m.id))).toHaveLength(1);
    for (const b of FOUR_BANDS) {
      expect(typeof MODULE.levels[b]).toBe('string');
      expect(MODULE.levels[b].startsWith(MODULE.title), b).toBe(true);
    }
  });
});

describe('the shared Living Lesson gate, run on this week check by check', () => {
  it('every check is empty', () => {
    const all = lessonGateFaults(MODULE, { spine: SPINE });
    for (const [name, faults] of Object.entries(all)) expect(faults, name).toEqual([]);
  });

  it(`at least ${QUOTED_FLOOR} referenced quotations are swept, so the sweep is not vacuous`, () => {
    const n = stringsOf(MODULE).reduce((a, t) => a + quotedPairs(t).filter((p) => p.ref).length, 0);
    expect(n).toBeGreaterThanOrEqual(QUOTED_FLOOR);
  });

  it('PROVEN-TO-CATCH: one altered word inside a quotation is caught', () => {
    const L = clone();
    L.lesson = L.lesson.replace('a perfect and just weight', 'a mostly just weight');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the sponsored message quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The message said "mostly confident creates real risk."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God weighs the bag. Satan swaps the weights.';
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

  it(`the anchor carries exactly ${ANCHOR_COUNT} references, each resolving in the corpus, opening on the perfect weight`, () => {
    expect(refs.length).toBe(ANCHOR_COUNT);
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs.slice(0, 3)).toEqual(['Deuteronomy 25:15', 'Proverbs 20:10', 'Proverbs 14:5']);
  });

  it('both ways: nothing on the anchor that a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].filter((r) => !refs.includes(r))).toEqual([]);
    expect(refs.filter((r) => !quoted.has(r))).toEqual([]);
  });

  it('the opening spine verse is not the anchor of an earlier week of this course', () => {
    const earlier = SOVEREIGN_AI_MODULES.filter((m) => m.id !== ID).map((m) =>
      String((m.anchor && m.anchor.ref) || '')
        .split(';')[0]
        .trim()
    );
    expect(earlier).not.toContain('Deuteronomy 25:15');
    expect(earlier).not.toContain('Proverbs 20:10');
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place the perfect weight and the two weights are quoted before the first word about machines', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(computer|A\.I\.|software|data|bot|machine|technology)s?\b/);
      expect(tech, `${p} teaches the machine`).toBeGreaterThan(0);
      expect(body.indexOf('(Deuteronomy 25:15)'), `${p}: the perfect weight stands before the machines`).toBeLessThan(tech);
      expect(body.indexOf('(Proverbs 20:10)'), `${p}: the two weights stand before the machines`).toBeLessThan(tech);
      expect(body.indexOf('(Proverbs 14:5)'), `${p}: the faithful witness stands before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place names the three false weights: old, missing a part, and one person kept as two', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} outdated`).toMatch(/outdated|out of date|It can be old|Old records/i);
      expect(t, `${p} incomplete`).toMatch(/incomplete|missing (a )?part/i);
      expect(t, `${p} doubled`).toMatch(/as two|twice/i);
      expect(t, `${p} divers weights in one bag`).toMatch(/(two (stones|weights)|divers weights) in (one|a single) bag/i);
    }
  });

  it('every teaching place carries what scale does, with James 3:5, and calls the sum arithmetic or plain math', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} James 3:5`).toContain('(James 3:5)');
      expect(t, `${p} a hundred a day`).toMatch(/(a|about a|roughly a|about) hundred|about 100|100 (people|wrong)/i);
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/arithmetic, not a measure(d fact|ment)/i);
  });

  it('every teaching place weighs the messenger: the survey is the seller’s report, with Proverbs 14:15', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} Proverbs 14:15`).toContain('(Proverbs 14:15)');
      expect(t, `${p} sells the fix`).toMatch(/sells (the|its) (fix|cure|remedy)/i);
      expect(t, `${p} 29`).toMatch(/29/);
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/week one hundred thirteen/);
  });

  it('the earlier runner is NAMED with week eighty-two, not re-taught', () => {
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/[Ww]eek eighty-two/);
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).not.toContain('(2 Samuel 18:22)');
  });

  it('THE BRIGHT LINE: every teaching place refuses mostly and returns to the perfect weight', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/THE (BRIGHT LINE|MOST IMPORTANT PART)/);
      expect(t, `${p} says I do not know`).toMatch(/I do not know/);
      expect(t.split('(Deuteronomy 25:15)').length - 1, `${p} returns to the perfect weight`).toBeGreaterThanOrEqual(2);
    }
  });

  it('Jesus is confessed as the Lamb of Yahweh and the true witness in every teaching place, and the Eternal Son in the lesson and the older bands', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Lamb of Yahweh/);
      expect(place(MODULE, p), p).toContain('(John 1:29)');
      expect(place(MODULE, p), p).toContain('(Colossians 1:17)');
      expect(place(MODULE, p), p).toContain('(Revelation 3:14)');
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/Eternal Son/);
  });

  it('the seller is never named, no decision record is recited, and no link is printed', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/https?:|www\.|\.com\b/i);
      expect(s).not.toMatch(/Melissa|TechTarget|Informa|CIO Dive/);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review and what is still open', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is still open`).toMatch(/still open|remains an open question/i);
    }
  });

  // The reader is told WHO counted and what that one sells, which is the
  // knowledge. The writer's errand (what we did or did not read) is kept out of
  // the lesson by the house gate, lessons-carry-no-process-language (DR-1877).
  it('the survey is taught as reported or told to us, never as our measurement, and as the count of the one who sells the fix', () => {
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/REPORTED|Reported|only told to us|reported/);
    for (const p of ['lesson', 'youth', 'teen', 'senior'])
      expect(place(MODULE, p), p).toMatch(/seller['’]s own count|that ran the survey sells the (fix|remedy)/);
  });

  it('our own measured figures are carried in every teaching place', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} 25,192`).toContain('25,192');
      expect(t, `${p} 18`).toMatch(/\b18\b/);
    }
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the records changed: edit the
// words in scripts/sov123-fill.mjs and run it with --rebuild so the page keeps
// telling the truth, in either direction (DR-0100).
// -----------------------------------------------------------------------------
describe('our own house: every claim the lesson makes is still true of the repository', () => {
  it('the quotation gate read 25,192 spans on its first run and found 18 that were not the verse they named, all repaired', () => {
    const s = src('app/src/__tests__/quoted-verse-is-the-verse.test.js');
    expect(s).toMatch(/25,192 referenced spans/);
    expect(s).toMatch(/18 spans\s*\n\/\/ were not the verse they named, and all 18 were repaired the same session/);
  });

  it('one thread is the key to one record, and two records naming one thread fail unless the pair is recorded', () => {
    expect(src('scripts/one-thread-one-record-guard.mjs')).toMatch(/fails when two records\s*\n\/\/ name the same one UNLESS the pair is recorded/);
  });

  it('Layer 0 says a remembered file is verified before it is relied on, and unknown freshness never reads as fresh', () => {
    const s = src('CLAUDE.md');
    expect(s).toMatch(/verify it still exists before relying on it; memories reflect what was true when written/);
    expect(s).toMatch(/Unknown freshness NEVER reads as fresh/);
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, measures before it writes, and writes its own file', () => {
    const g = src('scripts/sov123-fill.mjs');
    expect(g).toMatch(/1a25af58e06225b7/);
    expect(g).toMatch(/import \{ kjvText \} from '\.\/lib\/kjv\.mjs'/);
    expect(g).toMatch(/return `"\$\{t\}" \(\$\{r\}\)`/);
    expect(g.indexOf('fourBandFaults(filled)')).toBeGreaterThan(0);
    expect(g.indexOf('fourBandFaults(filled)')).toBeLessThan(g.indexOf('writeSovLessonFile({'));
    expect(g).not.toMatch(/writeFileSync\(CATALOG/);
  });
});

describe('the four bands, measured on this tree', () => {
  it('passes the house four-band ladder with no faults', () => {
    expect(fourBandFaults(MODULE)).toEqual([]);
  });

  it('the measurements are what the record says they are', () => {
    // MEASURED 2026-12-14 by scripts/sov123-fill.mjs: adult 1,572 prose words;
    // child 0.513 / youth 0.622 / teen 0.669 / senior 0.911; grades 2.32 <
    // 4.31 < 4.98 < 7.83; worst overlap 0.147. Pinned with tolerance.
    expect(words(MODULE.lesson)).toBeGreaterThanOrEqual(1450);
    const g = Object.fromEntries(FOUR_BANDS.map((b) => [b, fk(MODULE.levels[b])]));
    expect(g.child).toBeLessThanOrEqual(5.0);
    expect(g.teen).toBeLessThanOrEqual(6.0);
    expect(g.senior).toBeLessThanOrEqual(10.0);
    let worst = 0;
    for (let i = 0; i < FOUR_BANDS.length; i += 1) {
      for (let j = i + 1; j < FOUR_BANDS.length; j += 1) worst = Math.max(worst, overlapOf(MODULE.levels[FOUR_BANDS[i]], MODULE.levels[FOUR_BANDS[j]]));
      worst = Math.max(worst, overlapOf(MODULE.levels[FOUR_BANDS[i]], MODULE.lesson));
    }
    expect(worst).toBeLessThan(0.25);
  });
});
