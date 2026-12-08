// @vitest-environment node
// =============================================================================
// sov118 — every quotation is the corpus verbatim, the Word frames the hour,
// the house is traced to its real files, the newsletter's research stays its
// own report, and the lesson is whole in every band (DR-1821)
// =============================================================================
// Sovereign A.I. week 118, "A wise man scaleth the city of the mighty", is built
// from an engineering newsletter (how a small language model can outdo a bigger
// one) that Darrell forwarded with one word, Lesson (thread 1a2568ac2b32a466).
// Built by scripts/sov118-fill.mjs, every verse filled from the KJV on disk.
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// WHAT IS NEW, AND WHAT IS HELD OFF (DR-0610). Week 76 owns Proverbs 30:24-28
// and 1 Samuel 17:39-40 (the small model in your hand); week 84 owns the
// teacher and the smaller student; week 2 owns size against hardware. This
// week's spine is fresh to the course, and the file proves it.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the model register,
// the router, the advisory review and the test suite is what those files say.
// It cannot prove the research the newsletter names (none was read at its
// source); the lesson calls it reported, and this file holds it to that. And
// the house has made no fair comparison of its code model against a vendor
// model; the lesson says so and claims nothing. re-review: 2027-01-19.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import { SEED_PROVIDERS } from '../lib/llm-providers.js';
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

const ID = 'sov118-a-wise-man-scaleth-the-city-of-the-mighty';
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
  ['Proverbs 21:22', 'A wise man scaleth the city of the mighty'],
  ['Proverbs 24:5', 'a man of knowledge increaseth strength'],
];
const REVIEW = 're-review: 2027-01-19';

// MEASURED 2026-12-08 on the spliced module (scripts/sov118-fill.mjs output):
// 19 anchor references and 98 referenced quotations. The anchor exact; the
// quoted floor a little low.
const ANCHOR_COUNT = 19;
const QUOTED_FLOOR = 95;

describe('sov118 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 118, with all four bands', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov118-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('a man of knowledge increaseth strength', 'a man of knowledge increaseth size');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "capacity alone does not tell us how effectively that capacity has been developed."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God gives the skill. Satan boasts of size.';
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

  it(`the anchor carries exactly ${ANCHOR_COUNT} references, each resolving in the corpus`, () => {
    expect(refs.length).toBe(ANCHOR_COUNT);
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs.slice(0, 2)).toEqual(['Proverbs 21:22', 'Proverbs 24:5']);
  });

  it('both ways: nothing on the anchor that a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].filter((r) => !refs.includes(r))).toEqual([]);
    expect(refs.filter((r) => !quoted.has(r))).toEqual([]);
  });

  it('no spine verse is quoted by any earlier week of this course, and week 76 keeps Proverbs 30 and David’s armor', () => {
    const spineRefs = [
      '(Proverbs 21:22)',
      '(Proverbs 24:5)',
      '(Isaiah 28:27)',
      '(1 Chronicles 12:2)',
      '(Proverbs 25:4)',
      '(Jeremiah 6:29)',
      '(Ezekiel 45:10)',
      '(Exodus 17:12)',
    ];
    for (const m of SOVEREIGN_AI_MODULES.filter((x) => x.id !== ID)) {
      const all = JSON.stringify(m);
      for (const r of spineRefs) expect(all.includes(r), `${m.id} already quotes ${r}`).toBe(false);
    }
    expect(MODULE.anchor.ref).not.toMatch(/Proverbs 30:2[4-8]|1 Samuel 17:(39|40)|Luke 6:40/);
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Proverbs 21:22 and Proverbs 24:5 are quoted before the first word about models', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(models?|computers?|A\.I\.|parameters?|tokens?)\b/);
      expect(tech, `${p} teaches the machinery`).toBeGreaterThan(0);
      expect(body.indexOf('(Proverbs 21:22)'), `${p}: the wall stands before the machines`).toBeLessThan(tech);
      expect(body.indexOf('(Proverbs 24:5)'), `${p}: knowledge stands before the machines too`).toBeLessThan(tech);
    }
  });

  it('every teaching place says the verses are about people and a model has no wisdom of its own', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/about people|concern people/);
      expect(t, p).toMatch(/has no wisdom|is not wise|possesses no wisdom/);
    }
  });

  it('every teaching place carries the four new teachings: training over size, a real checker, the help around the model, and a fair comparison', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} room is not skill`).toMatch(/[Rr]oom is not (skill|the same as being taught)|capacity is not of itself greater skill/);
      expect(t, `${p} a real checker`).toMatch(/check(er|s)? |answer key|grader|true test/i);
      expect(t, `${p} the help gets its share`).toMatch(/part of (that|the) win belongs|portion of that success belongs|say(s)? who helped/i);
      expect(t, `${p} a fair comparison`).toMatch(/fair (race|test|setup|comparison|way|account|scale)|just balance/i);
    }
  });

  it('every teaching place carries the wall, the field, the band, the furnace, the self-measure, the hands, the balance and the gift', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(Proverbs 21:22)',
        '(Proverbs 24:5)',
        '(Isaiah 28:26)',
        '(Isaiah 28:27)',
        '(1 Chronicles 12:2)',
        '(Proverbs 25:4)',
        '(Jeremiah 6:29)',
        '(2 Corinthians 10:12)',
        '(Exodus 17:12)',
        '(Ezekiel 45:10)',
        '(Isaiah 28:29)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('week two is named in every teaching place, and the lesson declares weeks seventy-six and eighty-four', () => {
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/[Ww]eek two/);
    expect(MODULE.lesson).toMatch(/Week seventy-six taught the small model in your hand/);
    expect(MODULE.lesson).toMatch(/Week eighty-four taught the teacher and the smaller student/);
    for (const p of ['youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/[Ww]eek eighty-four/);
  });

  it('THE BRIGHT LINE: every teaching place names the skill a gift and the safety Yahweh’s, never a model’s', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/gift/);
      expect(place(MODULE, p), p).toMatch(/Yahweh/);
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/not (in|with) any model|leave the outcome with Yahweh/);
  });

  it('Jesus is confessed as the Lamb of Yahweh in every teaching place, and the Eternal Son in the lesson and the older bands', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Lamb of Yahweh/);
      expect(place(MODULE, p), p).toContain('(John 1:29)');
      expect(place(MODULE, p), p).toContain('(Colossians 1:17)');
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/Eternal Son/);
  });

  it('no decision record is recited at a reader, no link, no sponsor, no address, and no named product or person from the newsletter', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/https?:|www\.|subscribe|sponsor/i);
      expect(s).not.toMatch(/ByteByteGo|DeepMind|Chinchilla|Gopher|Phi-3|Microsoft|LoRA|HELM|qwen|\bnomic\b|\b100\.\d+\.\d+\.\d+/i);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review and what is still open', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is open`).toMatch(/still open|remains open/i);
    }
  });

  it('the named research is introduced as the newsletter’s report, never as measured', () => {
    for (const p of ['lesson', 'youth', 'teen']) expect(place(MODULE, p), p).toMatch(/As the newsletter reports it/);
    expect(place(MODULE, 'senior')).toMatch(/The newsletter reports that one research team/);
    expect(place(MODULE, 'child')).toMatch(/We did not run those tests ourselves/);
    for (const p of ['lesson', 'senior']) expect(place(MODULE, p), p).toMatch(/taught (here )?as reported/);
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the register, the router, the
// review or the suite changed: edit the words in scripts/sov118-fill.mjs and
// run it with --rebuild so the page keeps telling the truth (DR-0100).
// -----------------------------------------------------------------------------
describe('our own house: every claim the lesson makes is still true of the repository', () => {
  it('the register: two kinds of fourteen-billion-parameter local model, one a coder first for code; a local search model; three vendors', () => {
    const local = SEED_PROVIDERS.filter((p) => p.kind === 'local' && p.sovereign === true);
    const fourteen = [...new Set(local.map((p) => p.ollamaModel).filter((m) => /:14b/.test(String(m))))];
    expect(fourteen).toHaveLength(2);
    const coder = local.find((p) => /coder/.test(String(p.ollamaModel)));
    expect(coder, 'a local coder model').toBeTruthy();
    expect(coder.notes).toMatch(/first choice for code/);
    expect(local.some((p) => p.capabilities.includes('embedding'))).toBe(true);
    expect(SEED_PROVIDERS.filter((p) => p.kind === 'vendor')).toHaveLength(3);
    expect(MODULE.lesson).toMatch(/two kinds of fourteen-billion-parameter model kept on the church's own machines/);
    expect(MODULE.lesson).toMatch(/one trained for code that the register marks as the first choice for code work/);
    expect(MODULE.lesson).toMatch(/three vendor models/);
  });

  it('the router: plain code decides, no model call routes, and private work stays local', () => {
    const r = src('app/src/lib/llm-router.js');
    expect(r).toMatch(/routing is PLAIN CODE — no model call decides\s*\n?\/\/\s*routing/);
    expect(r).toMatch(/PRIVATE specs => local-only candidate set/);
    expect(MODULE.lesson).toMatch(
      /The choice of which model runs is made by plain code; no model is asked to decide, and private work never leaves our machines/
    );
  });

  it('the local review is advice, never the gate; the gate is the lint and the test suite', () => {
    const r = src('app/src/lib/llm-review.js');
    expect(r).toMatch(/ADVISORY ONLY\. This is a flagged-concerns view, never a gate/);
    expect(r).toMatch(/The merge gate is deterministic CI \(lint \+\s*\n?\/\/\s*vitest\)/);
    expect(MODULE.lesson).toMatch(/its findings are advice, shown on a board and never allowed to pass or block the work/);
  });

  it('more than two thousand test files stand as the gate (2,239 measured 2026-12-08; the suite only grows)', () => {
    const n = readdirSync(join(process.cwd(), 'src', '__tests__')).filter((f) => /\.test\.jsx?$/.test(f)).length;
    expect(n).toBeGreaterThan(2000);
    expect(MODULE.lesson).toMatch(/more than two thousand test files that run on every change/);
  });

  it('the open gap is named, not painted: no fair comparison made, so no claim that small beats big here', () => {
    expect(MODULE.lesson).toMatch(/We have never weighed our code model against a vendor model on a fair, held-apart set of our own tasks/);
    expect(MODULE.lesson).toMatch(/this lesson does not claim that our small model beats a big one here/);
    for (const p of ['child', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/never (raced|tested|weighed)/);
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, and measures before it splices', () => {
    const g = src('scripts/sov118-fill.mjs');
    expect(g).toMatch(/1a2568ac2b32a466/);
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
    // MEASURED 2026-12-08 by scripts/sov118-fill.mjs: adult 2,521 prose words;
    // child 0.525 / youth 0.647 / teen 0.682 / senior 0.791; grades 1.77 <
    // 4.35 < 5.58 < 9.65. Pinned with tolerance.
    expect(words(MODULE.lesson)).toBeGreaterThanOrEqual(2300);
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
