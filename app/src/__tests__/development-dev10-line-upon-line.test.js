// @vitest-environment node
// =============================================================================
// dev10 — line upon line: every quotation is the corpus verbatim, every artifact
// of this house it names is really here, and the lesson is whole in every band
// (DR-1766, Gmail thread 1a1c65490e185d13)
// =============================================================================
// The Development course's tenth lesson (it was written as the ninth; dev9
// "search out a matter", DR-1768, landed on main first, so it took the next number), built from a system-design newsletter
// Darrell forwarded with one word, Lessons, and the question of how the
// Development section of education is doing. The newsletter retells a large
// software company's own account of porting a live runtime one component at a
// time with a fleet of agents; those figures are REPORTED and the lesson says
// so. What the lesson says about THIS house is checked here against the files.
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) run on this Development module by name, then the checks particular
// to this lesson, each with a planted break proving it can catch.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names and each cited path and symbol exists. It cannot prove
// the newsletter's numbers, nor that the verse chosen was the right one for the
// point; those are the author's eye and the re-review.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { DEVELOPMENT_MODULES } from '../lib/development-class.js';
import {
  lessonGateFaults,
  stringsOf,
  quotedPairs,
  verbatimFaults,
  voiceFaults,
  adversaryFaults,
  bareQuoteFaults,
  corpusText,
} from './helpers/living-lesson-gate.js';

const ID = 'dev10-line-upon-line-porting-a-live-system-one-piece-at-a-time';
const MODULE = DEVELOPMENT_MODULES.find((m) => m.id === ID);
const REPO = join(process.cwd(), '..');
const src = (rel) => {
  const p = join(REPO, rel);
  return existsSync(p) ? readFileSync(p, 'utf8') : '';
};
const clone = () => JSON.parse(JSON.stringify(MODULE));
const BANDS = ['child', 'youth', 'teen', 'senior'];

// The spans the lesson cannot teach without; each must stand in the adult
// lesson and in every band.
const SPINE = [
  ['Isaiah 28:10', 'line upon line'],
  ['Zechariah 4:10', 'For who hath despised the day of small things?'],
  ['Matthew 6:24', 'No man can serve two masters'],
  ['1 Corinthians 14:40', 'Let all things be done decently and in order.'],
  ['Proverbs 22:28', 'Remove not the ancient landmark, which thy fathers have set.'],
  ['Proverbs 24:27', 'afterwards build thine house'],
  ['Proverbs 11:1', 'a just weight is his delight'],
];

// MEASURED 2026-12-01 on the filled module: 43 referenced quotations. The floor
// sits a little under, so the sweep can never pass empty.
const QUOTED_FLOOR = 40;

describe('dev10 is in the Development course, after dev9, whole in every band', () => {
  it('the module exists once, as the tenth lesson, with all four bands opening on its title', () => {
    expect(MODULE, `${ID} is in DEVELOPMENT_MODULES`).toBeTruthy();
    expect(DEVELOPMENT_MODULES.filter((m) => /^dev10-/.test(m.id))).toHaveLength(1);
    expect(DEVELOPMENT_MODULES.indexOf(MODULE)).toBe(9);
    expect(DEVELOPMENT_MODULES[8].id).toMatch(/^dev9-/);
    for (const b of BANDS) {
      expect(typeof MODULE.levels[b]).toBe('string');
      expect(MODULE.levels[b].slice(0, 80).toLowerCase(), b).toContain('line upon line');
      expect(MODULE.levels[b].slice(0, 200).toLowerCase(), b).toContain('porting a live system');
    }
  });
});

describe('the shared Living Lesson gate, run on this lesson check by check', () => {
  it('every check is empty', () => {
    const all = lessonGateFaults(MODULE, { spine: SPINE });
    for (const [name, faults] of Object.entries(all)) expect(faults, name).toEqual([]);
  });

  it(`at least ${QUOTED_FLOOR} referenced quotations are swept, so the sweep is not vacuous`, () => {
    const n = stringsOf(MODULE).reduce((a, t) => a + quotedPairs(t).filter((p) => p.ref).length, 0);
    expect(n).toBeGreaterThanOrEqual(QUOTED_FLOOR);
  });

  it('every anchor reference resolves in the corpus and is quoted in the lesson body', () => {
    const refs = MODULE.anchor.ref.split(';').map((s) => s.trim());
    expect(refs[0]).toBe('Isaiah 28:10');
    const quoted = new Set(quotedPairs(MODULE.lesson).map((q) => q.ref));
    for (const r of refs) {
      expect(corpusText(r), r).not.toBeNull();
      expect(quoted.has(r), `${r} is on the anchor but not quoted in the lesson`).toBe(true);
    }
  });

  it('PROVEN-TO-CATCH: one altered word inside a quotation is caught', () => {
    const L = clone();
    L.lesson = L.lesson.replace('Remove not the ancient landmark', 'Remove not the modern landmark');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "the tests also needed protection."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God keeps the build. Satan breaks it.';
    expect(voiceFaults(L).length).toBeGreaterThan(0);
    expect(adversaryFaults(L)).toEqual(['Satan']);
  });
});

describe('the Word stands before the machine, and the story is tiered honestly', () => {
  it('in the lesson and every band Isaiah 28:10 is quoted before the first word about code, a program or a port', () => {
    for (const [place, t] of [['lesson', MODULE.lesson], ...BANDS.map((b) => [b, MODULE.levels[b]])]) {
      const verse = t.indexOf('(Isaiah 28:10)');
      expect(verse, `${place} quotes Isaiah 28:10`).toBeGreaterThan(0);
      const tech = t.search(/\b(code|program|runtime|component|compil\w*)\b/i);
      expect(tech, `${place} teaches the machine`).toBeGreaterThan(0);
      expect(verse, `${place}: the Word stands first`).toBeLessThan(tech);
    }
  });

  it('the forwarded figures are called REPORTED in the lesson and every band, never ours', () => {
    expect(MODULE.lesson).toMatch(/Everything in this paragraph is REPORTED/);
    expect(MODULE.lesson).toMatch(/Trust it, and verify it/);
    for (const b of BANDS) expect(MODULE.levels[b], b).toMatch(/report|did not check|not checked/i);
  });

  it('it names the earlier lesson on migration instead of re-teaching it (one teaching, one lesson)', () => {
    expect(MODULE.lesson).toMatch(/Sovereign A\.I\. week 24, Changing the Engine in Flight/);
  });

  it('the lesson keeps its five takings', () => {
    const l = MODULE.lesson;
    expect(l).toMatch(/LINE UPON LINE, NOT ONE BIG SWITCH/);
    expect(l).toMatch(/ONE VERSION ALIVE AT A TIME/);
    expect(l).toMatch(/ONE BUILD AT A TIME/);
    expect(l).toMatch(/DO NOT MOVE THE TESTS/);
    expect(l).toMatch(/TRANSLATE FIRST, REDESIGN LATER/);
  });

  it('two parables are marked as parables, not passed off as events', () => {
    for (const s of MODULE.stories) expect(s.body.startsWith('A PARABLE, NOT A REAL EVENT.'), s.title).toBe(true);
  });
});

describe('every artifact of this house the lesson names is really here', () => {
  it('the deploy holds one lock: the concurrency group and cancel-in-progress false', () => {
    const wf = src('.github/workflows/deploy-cloudflare-pages.yml');
    expect(wf).toMatch(/group: cf-pages-deploy\s*\n\s*cancel-in-progress: false/);
    expect(MODULE.lesson).toContain('.github/workflows/deploy-cloudflare-pages.yml');
    expect(MODULE.lesson).toContain('cf-pages-deploy');
  });

  it('numbers are reserved with a force-with-lease push, by the scripts the lesson names', () => {
    expect(src('scripts/lib/reserve-ref.mjs')).toMatch(/--force-with-lease=/);
    expect(src('scripts/new-lesson.mjs')).toMatch(/reserve-ref\.mjs/);
    expect(MODULE.lesson).toContain('scripts/lib/reserve-ref.mjs');
    expect(MODULE.lesson).toContain('force-with-lease');
  });

  it('the landmark guards the lesson cites say what the lesson says they say', () => {
    expect(src('scripts/re-review-ratchet-guard.mjs')).toMatch(/The baseline may only SHRINK/);
    expect(src('app/src/__tests__/development-course.test.js')).toContain("it('a verse can never hide behind the allowlist'");
    expect(MODULE.lesson).toContain('a verse can never hide behind the allowlist');
  });

  it('the merge waits on every required check, as the lesson claims', () => {
    expect(src('.github/workflows/auto-merge.yml')).toMatch(/auto-merge respects every required check/);
  });

  it('the un-finished cutover the lesson recounts is the record\'s own words', () => {
    const dr = src('docs/decisions/DR-0218-zero-n8n-and-n8n-in-docs-is-historical-warning-only.md');
    expect(dr).toMatch(/it is an un-finished cutover/);
    expect(dr).toMatch(/Each cutover is its OWN verified, tested commit/);
    expect(MODULE.lesson).toMatch(/un-finished cutover/);
  });
});
