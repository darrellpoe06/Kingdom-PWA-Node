// @vitest-environment node
// =============================================================================
// sov124 — every quotation is the corpus verbatim, the Word frames the hour,
// Jethro's counsel and the book that outlasts every model are carried in every
// band, every figure stays the newsletter's, the house is traced to its real
// files, and the lesson is whole in every band (DR-1867)
// =============================================================================
// Sovereign A.I. week 124, "The grass withereth, the book remains", is built
// from an A.I. newsletter Darrell forwarded with one word, Lessons (Gmail
// thread 1a274a0e4ffef8ea). Built by scripts/sov124-fill.mjs, every verse
// filled from the KJV on disk, written as its own file under
// app/src/lib/sovereign-ai-lessons/ (DR-1830).
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, that our arithmetic on the reported figures is right,
// and that what the lesson says of our own register, router, gates and verse
// filling is what those files say. It cannot prove the gateway company's
// figures: its report and the companies' own pages were refused by the
// sandbox's network on 2026-12-14, so every figure is taught as reported.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov124-the-grass-withereth-the-book-remains.js';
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

const ID = 'sov124-the-grass-withereth-the-book-remains';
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
  ['Isaiah 40:8', 'The grass withereth, the flower fadeth'],
  ['Joshua 1:8', 'This book of the law shall not depart out of thy mouth'],
  ['Exodus 18:22', 'every great matter they shall bring unto thee, but every small matter they shall judge'],
  ['Deuteronomy 1:17', 'the cause that is too hard for you, bring it unto me'],
  ['Proverbs 24:4', 'by knowledge shall the chambers be filled'],
];
const REVIEW = 're-review: 2027-01-25';

// MEASURED 2026-12-14 on the written module (scripts/sov124-fill.mjs output):
// 22 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 22;
const QUOTED_FLOOR = 100;

describe('sov124 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 124, its day, and the in-flight hold of 114..123', () => {
    expect(WEEK_FILE.ORDER).toBe(124);
    expect(WEEK_FILE.ADDED).toBe('2026-12-14');
    expect(WEEK_FILE.HELD).toEqual([114, 115, 116, 117, 118, 119, 120, 121, 122, 123]);
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 124, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov124-/.test(m.id))).toHaveLength(1);
    for (const b of FOUR_BANDS) {
      expect(typeof MODULE.levels[b]).toBe('string');
      expect(MODULE.levels[b].startsWith(MODULE.title), b).toBe(true);
    }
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

  it(`at least ${QUOTED_FLOOR} referenced quotations are swept, so the sweep is not vacuous`, () => {
    const n = stringsOf(MODULE).reduce((a, t) => a + quotedPairs(t).filter((p) => p.ref).length, 0);
    expect(n).toBeGreaterThanOrEqual(QUOTED_FLOOR);
  });

  it('PROVEN-TO-CATCH: one altered word inside a quotation is caught', () => {
    const L = clone();
    L.lesson = L.lesson.replace('the flower fadeth', 'the flower falleth');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "in AI, six months counts as staying power."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God keeps the book. Satan sells the grass.';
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

  it(`the anchor carries exactly ${ANCHOR_COUNT} references, each resolving in the corpus, opening on the grass and the book`, () => {
    expect(refs.length).toBe(ANCHOR_COUNT);
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs.slice(0, 2)).toEqual(['Isaiah 40:8', 'Joshua 1:8']);
  });

  it('both ways: nothing on the anchor that a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].filter((r) => !refs.includes(r))).toEqual([]);
    expect(refs.filter((r) => !quoted.has(r))).toEqual([]);
  });

  it('the opening verse is the anchor of no earlier week of this course', () => {
    const earlier = SOVEREIGN_AI_MODULES.filter((m) => m.id !== ID).map((m) =>
      String((m.anchor && m.anchor.ref) || '')
        .split(';')[0]
        .trim()
    );
    expect(earlier).not.toContain('Isaiah 40:8');
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Isaiah 40:8 and Joshua 1:8 are quoted before the first word about models or computers', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(computer|server|software|A\.I\.|program|machine|model|router)s?\b/);
      expect(tech, `${p} teaches the machine`).toBeGreaterThan(0);
      expect(body.indexOf('(Isaiah 40:8)'), `${p}: the grass stands before the machines`).toBeLessThan(tech);
      expect(body.indexOf('(Joshua 1:8)'), `${p}: the book stands before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place routes as Jethro did: small matters down, the hard cause up, the helper proved', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const r of ['Exodus 18:18', 'Exodus 18:21', 'Exodus 18:22', 'Deuteronomy 1:17']) expect(t, `${p} ${r}`).toContain(`(${r})`);
      expect(t, `${p} Jethro named`).toMatch(/Jethro/);
      expect(t, `${p} cheap is not the test`).toMatch(/Cheap (is not|is never|was never)|Cheapness was never|Cheap is not enough/i);
    }
  });

  it('every teaching place teaches before delegating, and keeps what outlasts every model', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} Exodus 18:20`).toContain('(Exodus 18:20)');
      expect(t, `${p} Proverbs 24:3`).toContain('(Proverbs 24:3)');
      expect(t, `${p} Proverbs 24:4`).toContain('(Proverbs 24:4)');
      expect(t, `${p} the hard cases kept`).toMatch(/hard (cases|problems)/i);
      expect(t, `${p} the tests kept`).toMatch(/tests?\b/i);
      expect(t, `${p} an honest price`).toContain('(Leviticus 25:14)');
    }
  });

  it('every teaching place keeps the Word and private matters from ever being routed down', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} no model writes a verse`).toMatch(
        /no (model|helper) (writes|composes) a (Bible )?verse|never let a model write a verse|never lets a model write a verse/i
      );
      expect(t, `${p} private stays home`).toMatch(/private/i);
    }
  });

  it('the earlier weeks are NAMED, not re-taught', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const w of ['week seventeen', 'week thirty-five']) expect(t, `${p} ${w}`).toMatch(new RegExp(w, 'i'));
    }
  });

  it('our own house is answered in every teaching place, and nothing is changed', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} the house`).toMatch(/OUR (OWN )?(HOUSE|STACK)/);
      expect(t, `${p} nothing changed`).toMatch(
        /did not change|Neither is (changed|altered)|Nothing is changed|Not changed in a lesson|No worker (was |is )?(changed|altered)|changed no worker|No worker changed/i
      );
    }
  });

  it('THE BRIGHT LINE: every model wears out, and He remains', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/THE (BRIGHT LINE|MOST IMPORTANT PART)/);
      expect(t, `${p} Hebrews 1:11`).toContain('(Hebrews 1:11)');
    }
  });

  it('Jesus is confessed as the Lamb of Yahweh in every teaching place, and the Eternal Son in the lesson and the older bands', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Lamb of Yahweh/);
      expect(place(MODULE, p), p).toContain('(John 1:29)');
      expect(place(MODULE, p), p).toContain('(Colossians 1:17)');
      expect(place(MODULE, p), p).toContain('(Hebrews 13:8)');
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/Eternal Son/);
  });

  it('no decision record is recited, no link is printed, and the sponsors are left out', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) expect(s).not.toMatch(/https?:|www\.|\.com\b/i);
    for (const s of stringsOf(MODULE)) expect(s).not.toMatch(/share offer|webinar|character-IP|Nano Banana|encryption/i);
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review and what is still open', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is still open`).toMatch(/still open|remains open/i);
    }
  });

  it('every figure is taught as reported, and the blocked read is said', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/only told to us|Only reported|Reported by the newsletter only|REPORTED|presented as the newsletter's own/);
      expect(place(MODULE, p), `${p} the read was blocked`).toMatch(/could not open|blocked|closed to our tools|could not be reached/i);
    }
  });

  it('our arithmetic on the reported figures is correct, and carried where it is taught', () => {
    const perTokenRatio = 0.31 / 0.62 / (0.69 / 0.38);
    expect(Math.round(perTokenRatio * 100) / 100).toBe(0.28);
    const marketGrowth = (8 * 0.69) / 0.4;
    expect(Math.round(marketGrowth)).toBe(14);
    for (const p of ['lesson', 'teen', 'senior']) {
      expect(place(MODULE, p), `${p} 0.28`).toContain('0.28');
      expect(place(MODULE, p), `${p} fourteen`).toMatch(/fourteen/);
    }
    expect(place(MODULE, 'youth'), 'youth: about a quarter').toMatch(/about a quarter/);
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the records changed: edit the
// words in scripts/sov124-fill.mjs and run it with --rebuild so the page keeps
// telling the truth, in either direction (DR-0100).
// -----------------------------------------------------------------------------
describe('our own house: every claim the lesson makes is still true of the repository', () => {
  it('one register lists our own and the hired models, and the gates dispose of what any model proposes', () => {
    const s = src('app/src/lib/llm-providers.js');
    expect(s).toMatch(/the provider-agnostic register of routable "brains"/);
    expect(s).toMatch(/export const PROVIDER_KINDS = \['local', 'vendor'\];/);
    expect(s).toMatch(/deterministic GATES dispose/);
    expect(s).toMatch(/The router trusts the gates, not the model\./);
  });

  it('the router keeps private work local only and otherwise ranks by cost, local first', () => {
    const s = src('app/src/lib/llm-router.js');
    expect(s).toMatch(/PRIVATE specs => local-only candidate set \(vendors dropped\)\. Non-negotiable\./);
    expect(s).toMatch(/cost-ranked candidate list \(sovereign\/free-local first/);
    expect(s).toMatch(/candidates = candidates\.filter\(\(p\) => p\.kind === 'local' && p\.sovereign === true\);/);
  });

  it('verses are filled from the KJV on disk, never written by a model', () => {
    expect(src('scripts/lib/kjv.mjs')).toMatch(/export function kjvText\(ref, dir = KJV_DIR\)/);
    expect(existsSync(join(REPO, 'app/public/bible/kjv'))).toBe(true);
  });

  it('the stated gap: the open-weights evaluation record is still only proposed', () => {
    const dir = join(REPO, 'docs/decisions');
    const f = src('docs/decisions/DR-0105-evaluate-open-weights-model-as-sovereign-fallback.md');
    expect(existsSync(dir)).toBe(true);
    expect(f).toMatch(/^status: proposed$/m);
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, measures before it writes, and writes its own file', () => {
    const g = src('scripts/sov124-fill.mjs');
    expect(g).toMatch(/1a274a0e4ffef8ea/);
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
    // MEASURED 2026-12-14 by scripts/sov124-fill.mjs: adult 1,903 prose words;
    // child 0.520 / youth 0.627 / teen 0.620 / senior 0.785; grades 1.92 <
    // 4.03 < 4.19 < 7.85; worst overlap 0.118. Pinned with tolerance.
    expect(words(MODULE.lesson)).toBeGreaterThanOrEqual(1800);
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
