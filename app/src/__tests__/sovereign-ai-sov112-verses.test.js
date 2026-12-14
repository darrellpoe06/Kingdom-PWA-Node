// @vitest-environment node
// =============================================================================
// sov112 — every quotation is the corpus verbatim, the Word frames the hour,
// the maker's claim stays the maker's, the house is traced to its real files,
// and the lesson is whole in every band (DR-1794)
// =============================================================================
// Sovereign A.I. week 112, "Bring them down unto the water", is built from a daily
// A.I. newsletter Darrell forwarded with one word, Lesson (thread
// 1a236dd234c4583b). One teaching from two of its stories: test a helper on
// hard cases, written first, against the lazy guess, judged from outside, and
// kept for every change. Built by scripts/sov112-fill.mjs, every verse filled
// from the KJV on disk.
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the house's tests is
// still true of its files (as floors, since the suite only grows). It cannot
// prove the cell model's claim; that is the maker's, and the re-review.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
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

const ID = 'sov112-bring-them-down-unto-the-water';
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
  ['Judges 7:4', 'bring them down unto the water, and I will try them for thee there'],
  ['Ecclesiastes 11:6', 'thou knowest not whether shall prosper'],
];
const REVIEW = 're-review: 2027-03-01';

// The maker's claim must stay the maker's (DR-0100 tiers): a teaching place
// that names the claim must attribute it and say no numbers were shared.
function makerTierFaults(t) {
  const out = [];
  if (!/makers? (say|says|claim|state)|maker['’]s (own )?claim|their (own )?(claim|statement)/i.test(t)) out.push('no maker attribution');
  if (!/no (numbers|figures)|not shown (the|their) numbers|without published numbers|no numbers published|published no (numbers|figures)/i.test(t))
    out.push('no missing-numbers caveat');
  return out;
}

// MEASURED 2026-12-07 on the spliced module (scripts/sov112-fill.mjs output):
// 17 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 17;
const QUOTED_FLOOR = 70;

describe('sov112 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 112, with all four bands on the ladder', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov112-/.test(m.id))).toHaveLength(1);
    for (const b of FOUR_BANDS) expect(MODULE.levels[b].startsWith(MODULE.title), b).toBe(true);
    expect(fourBandFaults(MODULE)).toEqual([]);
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
    L.lesson = L.lesson.replace('Prove thy servants, I beseech thee, ten days', 'Prove thy servants, I beseech thee, seven days');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "Think faster first draft, not finished manuscript."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God gives the gift. Satan moves the goalposts.';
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
    expect(refs.slice(0, 2)).toEqual(['Judges 7:4', 'Ecclesiastes 11:6']);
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
    expect(earlier).not.toContain('Judges 7:4');
    expect(earlier).not.toContain('Ecclesiastes 11:6');
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Judges 7:4 is quoted before the first word about machines', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(A\.I\.|model|computer|genes?|baseline)\b/i);
      expect(tech, `${p} teaches the machines`).toBeGreaterThan(0);
      expect(body.indexOf('(Judges 7:4)'), `${p}: the Word stands before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place teaches all five habits: hard cases, written first, the lazy guess, an outside judge, the kept test', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} hard cases`).toMatch(/hard (cases|ones|meetings|words)|difficult cases/i);
      expect(t, `${p} written first`).toMatch(
        /write (it|down|the (expectation|rubric))[^.]{0,40}(first|before|beforehand)|written (first|before)|before (you run|anything is run|running)/i
      );
      expect(t, `${p} the lazy guess`).toMatch(/lazy (guess|answer|model|helper|bot)|careless (guess|answer|model)|baseline/i);
      expect(t, `${p} not its own judge`).toMatch(/only (judge|one who checks|one grading)|grade itself|judge itself|its own judge|not (Daniel|its own)/i);
      expect(t, `${p} kept and rerun`).toMatch(/(same|your) three|same cases|rerun|run (all three|them) again/i);
    }
  });

  it('every teaching place carries Daniel, the Preacher, the water, the plain writing, the trying of our ways and healing', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(Daniel 1:12)',
        '(Daniel 1:13)',
        '(Daniel 1:14)',
        '(Daniel 1:15)',
        '(Daniel 1:17)',
        '(Ecclesiastes 11:6)',
        '(Psalms 103:3)',
        '(Judges 7:4)',
        '(Habakkuk 2:2)',
        '(Lamentations 3:40)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('the cell model is a triage tool, never a cure, in every teaching place', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/triage|not a cure|not healing|does not heal|not a remedy|NOT A CURE|choose what to try first/i);
      expect(t, `${p} dishes`).toMatch(/dishes/i);
    }
    for (const s of stringsOf(MODULE)) expect(s).not.toMatch(/(cures|cured) cancer|proven to (work|beat)/i);
  });

  it('THE BRIGHT LINE: every teaching place says the gift is Yahweh’s', () => {
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/gift (is|was) (His|Yahweh['’]s)|Yahweh did|Yahweh gave it|gift comes from Yahweh/);
  });

  it('Jesus is confessed as the Lamb of Yahweh in every teaching place, and the Eternal Son in the lesson and the older bands', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Lamb of Yahweh/);
      expect(place(MODULE, p), p).toContain('(John 1:29)');
      expect(place(MODULE, p), p).toContain('(Colossians 1:17)');
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/Eternal Son/);
  });

  it('no decision record is recited at a reader, no link, no sponsor, no product name', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/https?:|www\.|subscribe|sponsor|Hugging Face|Colab/i);
    }
  });

  it('the rest of the issue keeps to its own lessons: no gadget, courtroom, festival, permits or testimony taught', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).not.toMatch(/Charm|courtroom|Next Fest|fuel cells|gigawatt|House committee|IPO/i);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review and what is still open', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is still open`).toMatch(/still open|remain open|we will look again|we wait and see/i);
    }
  });

  it("the 32-evaluations claim is introduced as the maker's, with no numbers shared", () => {
    for (const p of TEACHING_PLACES) expect(makerTierFaults(place(MODULE, p)), p).toEqual([]);
  });

  it('the forwarded source is read as a lead, not as the citation, in the adult lesson and the senior band', () => {
    expect(MODULE.lesson).toMatch(/forwarded source we read as a lead/);
    expect(MODULE.levels.senior).toMatch(/forwarded source read here as a lead/);
  });

  it('PROVEN-TO-CATCH: a band that states the 32 evaluations as plain fact, with no maker and no missing numbers, is caught', () => {
    const flat = 'A new model beat the baseline on all 32 evaluations. It works.';
    expect(makerTierFaults(flat)).toEqual(['no maker attribution', 'no missing-numbers caveat']);
  });
});

// -----------------------------------------------------------------------------
// Our own house. If a count below drops, edit the words in
// scripts/sov112-fill.mjs and run it with --rebuild so the page keeps telling
// the truth, in either direction (DR-0100). The suite only grows, so these are
// floors at the measured values of 2026-12-07.
// -----------------------------------------------------------------------------
function filesUnder(dir, re) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...filesUnder(p, re));
    else if (re.test(name)) out.push(p);
  }
  return out;
}

describe('our own house: every claim the lesson makes is still true of the repository', () => {
  const tests = filesUnder(join(REPO, 'app', 'src'), /\.test\.jsx?$/);

  it('at least 2,221 test files stand under app/src, as the lesson says', () => {
    expect(tests.length).toBeGreaterThanOrEqual(2221);
    expect(MODULE.lesson).toContain('2,221 test files');
  });

  it('at least 917 of them carry a proven-to-catch case', () => {
    const n = tests.filter((f) => /PROVEN-TO-CATCH|proven-to-catch|proven to catch/i.test(readFileSync(f, 'utf8'))).length;
    expect(n).toBeGreaterThanOrEqual(917);
    expect(MODULE.lesson).toContain('917 of those files');
  });

  it('every push runs the whole suite, sharded, every shard required', () => {
    const ci = src('.github/workflows/ci.yml');
    expect(ci).toMatch(/A push to ANY branch of this repository runs/);
    expect(ci).toMatch(/vitest --shard=i\/N/);
    expect(ci).toMatch(/every shard must pass/);
  });

  it('the four-band measure is one fixed test, read by at least 96 files', () => {
    const readers = [...filesUnder(join(REPO, 'app', 'src', '__tests__'), /\.jsx?$/), ...filesUnder(join(REPO, 'scripts'), /\.mjs$/)].filter((f) =>
      readFileSync(f, 'utf8').includes('four-band-ladder')
    );
    expect(readers.length).toBeGreaterThanOrEqual(96);
  });

  it('the earlier record that many agents agreeing is no proof still stands', () => {
    const dir = join(REPO, 'docs', 'decisions');
    const dr = readdirSync(dir).find((n) => n.startsWith('DR-0505-'));
    expect(dr).toBeTruthy();
    expect(readFileSync(join(dir, dr), 'utf8')).toMatch(/plumbline held from outside the wall/);
  });
});
