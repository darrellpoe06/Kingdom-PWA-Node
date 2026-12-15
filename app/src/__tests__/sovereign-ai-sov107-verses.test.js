// @vitest-environment node
// =============================================================================
// sov107 — every quotation is the corpus verbatim, the Word frames the hour,
// the house is traced to its real code, the newsletter stays reported, and the
// lesson is whole in every band (DR-1764)
// =============================================================================
// Sovereign A.I. week 107, "Better not to vow than to vow and not pay", is
// built from a system design newsletter post on service level indicators,
// objectives and agreements that Darrell forwarded with one word, Lessons
// (thread 1a1c626ac65d010a). Built by scripts/sov107-fill.mjs, every verse
// filled from the KJV on disk.
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, that the lesson's arithmetic is right, and that what
// the lesson says of the outside witness is what site-health.yml and
// site-health.js say. It cannot prove how reliable the app is against a
// target, because no target exists; the pin below fails the day one is added,
// so the lesson is rewritten to match.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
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

const ID = 'sov107-better-not-to-vow-than-to-vow-and-not-pay';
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
  ['Ecclesiastes 5:5', 'Better is it that thou shouldest not vow, than that thou shouldest vow and not pay.'],
  ['Matthew 5:41', 'go with him twain'],
];
const REVIEW = 're-review: 2027-01-15';

// MEASURED 2026-12-01 on the spliced module (scripts/sov107-fill.mjs output):
// 25 anchor references. The anchor exact; the quoted floor set a little low.
const ANCHOR_COUNT = 25;
const QUOTED_FLOOR = 100;

describe('sov107 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 107, with all four bands', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov107-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('go with him twain', 'go with him thrice');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "All three can be true at the same time."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God sets the target. Satan spends the budget.';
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

  it(`the anchor carries exactly ${ANCHOR_COUNT} references, each resolving in the corpus, the spine first`, () => {
    expect(refs.length).toBe(ANCHOR_COUNT);
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs.slice(0, 2)).toEqual(['Ecclesiastes 5:5', 'Matthew 5:41']);
  });

  it('both ways: nothing on the anchor that a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].filter((r) => !refs.includes(r))).toEqual([]);
    expect(refs.filter((r) => !quoted.has(r))).toEqual([]);
  });

  it('neither spine verse is the anchor of an earlier week of this course', () => {
    const earlier = SOVEREIGN_AI_MODULES.filter((m) => m.id !== ID).map((m) =>
      String((m.anchor && m.anchor.ref) || '')
        .split(';')[0]
        .trim()
    );
    expect(earlier).not.toContain('Ecclesiastes 5:5');
    expect(earlier).not.toContain('Matthew 5:41');
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Ecclesiastes 5:5 and Matthew 5:41 are quoted before the first word about the numbers', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(SLI|SLO|SLA|indicators?|objectives?|percent|dashboard|requests?|servers?)\b/);
      expect(tech, `${p} teaches the numbers`).toBeGreaterThan(0);
      expect(body.indexOf('(Ecclesiastes 5:5)'), `${p}: the vow before the numbers`).toBeLessThan(tech);
      expect(body.indexOf('(Matthew 5:41)'), `${p}: the second mile before the numbers`).toBeLessThan(tech);
    }
  });

  it('every teaching place names all three, the budget, the burn rate and the deliberate gap', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} SLI`).toMatch(/\bSLI\b/);
      expect(t, `${p} SLO`).toMatch(/\bSLO\b/);
      expect(t, `${p} SLA`).toMatch(/\bSLA\b/);
      expect(t, `${p} budget`).toMatch(/budget/i);
      expect(t, `${p} burn or speed`).toMatch(/burn|how fast/i);
      expect(t, `${p} the gap`).toMatch(/second mile/i);
    }
  });

  it('the lesson and the older bands teach where you measure, the tail, and the agreement terms', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      const t = place(MODULE, p);
      expect(t, `${p} server logs`).toMatch(/server('s own)? (logs|records)/i);
      expect(t, `${p} browser probes`).toMatch(/like a browser|browser-style|behave like a browser/i);
      expect(t, `${p} percentile`).toMatch(/percentile|p99/i);
      expect(t, `${p} exclusions`).toMatch(/exclu/i);
      expect(t, `${p} remedy or credits`).toMatch(/remedy|credits|what you get/i);
    }
  });

  it('every teaching place carries the vow, the mile, the measure, the store, the remedy and the faithful One', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(Ecclesiastes 5:4)',
        '(Ecclesiastes 5:5)',
        '(Matthew 5:41)',
        '(Proverbs 20:10)',
        '(Proverbs 18:17)',
        '(Luke 15:4)',
        '(Luke 14:28)',
        '(Genesis 41:36)',
        '(James 1:22)',
        '(Psalms 15:4)',
        '(Proverbs 25:19)',
        '(Ecclesiastes 4:12)',
        '(Deuteronomy 19:15)',
        '(Matthew 23:23)',
        '(Lamentations 3:22)',
        '(Lamentations 3:23)',
        '(2 Corinthians 1:20)',
        '(Hebrews 7:22)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('the two tables the newsletter drew as pictures are named as missing, never invented', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      expect(place(MODULE, p), p).toMatch(/did not (come through|arrive)/i);
      expect(place(MODULE, p), `${p} the burn figures are ours`).toMatch(/our own (arithmetic|math|numbers)|our numbers/i);
    }
  });

  it('THE BRIGHT LINE: every teaching place says our targets fall short and Yahweh does not', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Yahweh does not|Yahweh is perfect/);
    }
  });

  it('Jesus is confessed as the Lamb of Yahweh in every teaching place, and the Eternal Son in the lesson and the older bands', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Lamb of Yahweh/);
      expect(place(MODULE, p), p).toContain('(John 1:29)');
      expect(place(MODULE, p), p).toContain('(Colossians 1:17)');
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/Eternal Son/);
  });

  it('no decision record is recited at a reader, and no link, sponsor or subscribe line came through', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) expect(s).not.toMatch(/https?:|www\.|subscribe|sponsor/i);
  });

  it('failure containment is pointed to once, never re-taught: week one hundred four named, breaker words absent', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/week one hundred four|Another lesson taught how to keep one small problem from spreading/i);
      expect(place(MODULE, p), p).not.toMatch(/circuit breaker|half-open|fail fast/i);
    }
  });
});

describe('the arithmetic is right, worked again here', () => {
  it('the indicator, the budgets, the burn and the tight target', () => {
    expect((9_994_000 / 10_000_000) * 100).toBeCloseTo(99.94, 10);
    expect(Math.round(10_000_000 * 0.001)).toBe(10_000);
    expect(6_000 / 10_000).toBe(0.6);
    expect(Math.round(3_000_000 * 0.001)).toBe(3_000);
    const minutes = 30 * 24 * 60;
    expect(minutes).toBe(43_200);
    expect(minutes * 0.001).toBeCloseTo(43.2, 10);
    // burn rate N spends a 30-day budget in 30 / N days; a total outage on a
    // 99.9% target burns at 1 / 0.001 = 1000.
    expect(30 / 2).toBe(15);
    expect(30 / 10).toBe(3);
    expect(Math.round(1 / 0.001)).toBe(1000);
    expect((30 * 24 * 60) / 1000).toBeCloseTo(43.2, 10);
    expect(30 * 24 * 3600 * 0.00001).toBeCloseTo(25.92, 10);
    const t = MODULE.lesson;
    for (const s of [
      '9,994,000',
      '99.94 percent',
      'ten thousand failures',
      'sixty percent',
      'three thousand',
      '43,200 minutes',
      'forty-three minutes',
      'At ten, three days',
      'one thousand',
      'twenty-six seconds',
      '99.93',
    ]) {
      expect(t, s).toContain(s);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review, what was told to us, and what is not yet measured', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is not yet measured`).toMatch(/not yet measured/i);
      expect(t, `${p} marks the newsletter as reported`).toMatch(/reported|told to us|not tested/i);
    }
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the outside witness changed:
// rebuild the lesson's words (node scripts/sov107-fill.mjs --rebuild after
// editing them) so the page keeps telling the truth, in either direction
// (DR-0100).
// -----------------------------------------------------------------------------
function codeFiles(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '__tests__' || (name.startsWith('.') && name !== '.github')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...codeFiles(p));
    else if (/\.(js|jsx|mjs|yml|yaml|py)$/.test(name)) out.push(p);
  }
  return out;
}

describe('our own house: every claim the lesson makes is still true of the code', () => {
  const wf = src('.github/workflows/site-health.yml');
  const sh = src('app/src/lib/site-health.js');

  it('the witness checks the live site from outside, in a browser shape', () => {
    expect(wf).toMatch(/# WHAT IT MEASURES \(all against the LIVE domain, browser-shaped requests\):/);
    expect(MODULE.lesson).toMatch(/visits the live site as a browser would/);
  });

  it('asked for every ten minutes; its own comment records about an hour, 38 to 154 minutes', () => {
    expect(wf).toMatch(/- cron: '\*\/10 \* \* \* \*'/);
    expect(wf).toMatch(/MEASURED cadence is ~67 min \(range 38–154 across\s*#\s*28 scheduled runs, 2026-08-14\)/);
    expect(MODULE.lesson).toMatch(
      /asked to run every ten minutes, but its own comment records about once an hour, between thirty-eight minutes and two and a half hours/
    );
  });

  it('one retry before a failure counts', () => {
    expect(wf).toMatch(/# One retry, so a single dropped connection is not an outage\./);
    expect(MODULE.lesson).toMatch(/tries once more before it counts a failure/);
  });

  it('each run is up or down, and today is counted', () => {
    expect(sh).toMatch(/verdict: r\.conclusion === 'success' \? 'up' : 'down',/);
    expect(sh).toMatch(/checksToday: todays\.length,/);
    expect(sh).toMatch(/downToday: downToday\.length,/);
    expect(src('app/src/components/OpsBoard.jsx')).toMatch(/outside-in checks, \{probe\.downToday\} failing/);
    expect(MODULE.lesson).toMatch(/Each run is recorded as up or down, and the operations board shows today's checks and failures/);
  });

  it('THE GAP, pinned: no file in the house names an objective, an agreement, an error budget or a burn rate', () => {
    const roots = ['app/src', 'app/functions', '.github', 'scripts', 'infra'].map((r) => join(REPO, r));
    // Lesson generators (scripts/sovNNN-fill.mjs) carry lesson prose, not the
    // house's own targets: sov104's says it leaves objectives to their own week.
    const self = /scripts\/sov\d+-fill\.mjs$/;
    const hits = roots
      .flatMap(codeFiles)
      .filter((p) => !self.test(p))
      .filter((p) => !/sovereign-ai-class\.js$/.test(p))
      // 2026-12-14 (DR-1864): weeks from 119 on are written as their own files
      // under sovereign-ai-lessons/ (DR-1830), so the course's lesson prose now
      // lives there too. sov122 teaches the SLO by name, as this week does; it
      // is lesson prose like the class file above, not a house target.
      .filter((p) => !/app\/src\/lib\/sovereign-ai-lessons\/sov\d+-[a-z0-9-]+\.js$/.test(p))
      .filter((p) => /\bSLO\b|\bSLA\b|error[ _-]?budget|burn[ _-]?rate|service level (objective|agreement)/i.test(readFileSync(p, 'utf8')))
      .map((p) => p.slice(REPO.length + 1));
    // When this fails, a target or a promise has been written into the house:
    // read it, then rewrite the lesson's FOUND, NOT CHANGED to match.
    expect(hits).toEqual([]);
    expect(MODULE.lesson).toMatch(/No file names a target, an error budget or a burn rate, and nothing has been promised in an agreement/);
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, and measures before it splices', () => {
    const g = src('scripts/sov107-fill.mjs');
    expect(g).toMatch(/1a1c626ac65d010a/);
    expect(g).toMatch(/import \{ kjvText \} from '\.\/lib\/kjv\.mjs'/);
    expect(g).toMatch(/return `"\$\{t\}" \(\$\{r\}\)`/);
    expect(g.indexOf('fourBandFaults(filled)')).toBeGreaterThan(0);
    expect(g.indexOf('fourBandFaults(filled)')).toBeLessThan(g.indexOf('writeFileSync(CATALOG'));
  });
});

describe('the four bands, measured on this tree', () => {
  it('passes the house four-band ladder with no faults', () => {
    expect(fourBandFaults(MODULE)).toEqual([]);
  });

  it('the measurements are what the record says they are', () => {
    // MEASURED 2026-12-01 by scripts/sov107-fill.mjs: adult 2,274 prose words;
    // child 0.520 / youth 0.609 / teen 0.622 / senior 0.715; grades 1.51 <
    // 4.08 < 5.76 < 9.71. Pinned with tolerance.
    expect(words(MODULE.lesson)).toBeGreaterThanOrEqual(2100);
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
