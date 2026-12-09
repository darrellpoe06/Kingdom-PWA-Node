// @vitest-environment node
// =============================================================================
// sov119 — every quotation is the corpus verbatim, the Word frames the hour,
// the video stays its report, what we measured is measured again here, and the
// lesson is whole in every band (DR-1836)
// =============================================================================
// Sovereign A.I. week 119, "Words easy to be understood", is built from a
// beginner's coding video Darrell sent through the app's research door (app row
// 2e7ef925-2f1c-4029-9b2f-fcd11d4a215e). We read machine captions of it; we
// did not hear it. Built by scripts/sov119-fill.mjs as its own file
// (DR-1830), every verse filled from the KJV on disk.
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. week by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file re-measures the
// floating-point sum, the text-plus-number join and the locked constant in the
// test's own runtime, and re-counts the app's JSX and TypeScript files. It
// cannot prove what the video reported about Chrome's engine, nor whether every
// money path in our app stores whole cents; that last is the re-review.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import WEEK, { ORDER, ADDED, HELD } from '../lib/sovereign-ai-lessons/sov119-words-easy-to-be-understood.js';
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

const ID = 'sov119-words-easy-to-be-understood';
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
  ['Nehemiah 8:8', 'gave the sense, and caused them to understand the reading'],
  ['1 Corinthians 14:9', 'words easy to be understood'],
];
const REVIEW = 're-review: 2027-01-20';

// MEASURED 2026-12-09 on the written week (scripts/sov119-fill.mjs output):
// 22 anchor references.
const ANCHOR_COUNT = 22;
const QUOTED_FLOOR = 100;

describe('sov119 is its own file, in the catalog, and is the whole lesson', () => {
  it('the week file keeps the per-file contract (DR-1830)', () => {
    expect(ORDER).toBe(119);
    expect(ADDED).toBe('2026-12-09');
    expect(HELD).toEqual([112, 113, 114, 115, 116, 117, 118]);
    expect(WEEK.id).toBe(ID);
  });

  it('the module exists once, as week 119, with all four bands opening on its title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov119-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('caused them to understand the reading', 'caused them to hear the reading');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the video quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The video said "The client shows, the server decides."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.child += ' God made the computer. Satan broke it.';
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
    expect(refs.slice(0, 2)).toEqual(['Nehemiah 8:8', '1 Corinthians 14:9']);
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
    expect(earlier).not.toContain('Nehemiah 8:8');
    expect(earlier).not.toContain('1 Corinthians 14:9');
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place the spine is quoted before the first word about code', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(code|computer|program|programming|machine code|software)\b/i);
      expect(tech, `${p} teaches the code`).toBeGreaterThan(0);
      expect(body.indexOf('(Nehemiah 8:8)'), `${p}: the Water Gate stands before the machines`).toBeLessThan(tech);
      expect(body.indexOf('(1 Corinthians 14:9)'), `${p}: words easy to be understood stand before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place teaches the whole chain the video builds', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const term of [
        /machine code|ones and zeros/i,
        /syntax/i,
        /string/i,
        /integer|whole number/i,
        /float/i,
        /boolean/i,
        /variable/i,
        /constant/i,
        /function/i,
        /object/i,
        /array/i,
        /compiler/i,
        /interpreter/i,
        /transpiler/i,
        /client/i,
        /server/i,
      ]) {
        expect(t, `${p} ${term}`).toMatch(term);
      }
    }
  });

  it('every teaching place says money is kept in whole cents and that the server decides', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} cents`).toMatch(/whole cents/);
      expect(t, `${p} 450`).toMatch(/450/);
      expect(t, `${p} the server decides`).toMatch(/(server|shop) decides/i);
      expect(t, `${p} one cent`).toMatch(/one cent/i);
    }
  });

  it('every teaching place carries the gate, the tongues, the weight, the constant, the pattern, the burden, the order, the body, the interpreter, the balances, the prudent, the secret and the framing', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(Nehemiah 8:8)',
        '(1 Corinthians 14:9)',
        '(Acts 2:8)',
        '(Deuteronomy 25:15)',
        '(Malachi 3:6)',
        '(Exodus 25:9)',
        '(Galatians 6:5)',
        '(1 Corinthians 14:40)',
        '(1 Corinthians 12:12)',
        '(Genesis 42:23)',
        '(Amos 8:5)',
        '(Proverbs 14:15)',
        '(Proverbs 11:13)',
        '(Hebrews 11:3)',
        '(Proverbs 24:3)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('THE BRIGHT LINE: every teaching place says code does what it is told and only His Word framed the worlds', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/the worlds were framed by the word of God/);
      expect(t, p).toMatch(/only (does|do)es? what it is told|does exactly what it is told|obeys\. It does not understand|performs what it is instructed/i);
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

  it('the Resources are capitalized in our voice where named', () => {
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/Wisdom/);
  });

  it('no decision record is recited at a reader, no link, and the video channel is never named or sent to', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/https?:|www\.|youtu|subscrib/i);
    }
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

  it('every teaching place says we did not hear the video', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/did not hear|never heard/i);
    }
  });

  it('the measured results are named in every teaching place, and the video-only claim is reported, not measured', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain('0.30000000000000004');
      expect(t, p).toMatch(/twenty-two|\b22\b/);
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      expect(place(MODULE, p), p).toMatch(
        /Reported by the video|REPORTED by the video|What the video reported|video (also )?claims|video further asserts|The video reports/i
      );
    }
  });
});

// -----------------------------------------------------------------------------
// What the lesson says we measured, measured again. If one of these fails, the
// runtime or the app changed: edit the words in scripts/sov119-fill.mjs and run
// it with --rebuild so the page keeps telling the truth (DR-0100).
// -----------------------------------------------------------------------------
describe('what we measured, measured again', () => {
  it('0.1 plus 0.2 is not 0.3 in floating point, and prints as the lesson says', () => {
    const sum = 0.1 + 0.2;
    expect(sum === 0.3).toBe(false);
    expect(String(sum)).toBe('0.30000000000000004');
  });

  it('the text two joined to the number two gives twenty-two', () => {
    expect('2' + 2).toBe('22');
  });

  it('changing a constant stops the program with an error', () => {
    expect(() => new Function('const tax = 8; tax = 9;')()).toThrow(TypeError);
  });

  it('our app: more than a thousand JSX files, no TypeScript, and a build that transpiles JSX', () => {
    const count = (dir, re) => {
      let n = 0;
      for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) n += count(p, re);
        else if (re.test(name)) n += 1;
      }
      return n;
    };
    const appSrc = join(REPO, 'app', 'src');
    expect(count(appSrc, /\.jsx$/)).toBeGreaterThan(1000);
    expect(count(appSrc, /\.tsx?$/)).toBe(0);
    expect(src('app/vite.config.js')).toMatch(/import react from '@vitejs\/plugin-react'/);
  });

  it('our app keeps server code in its own folder: the same-origin transport runs on the server', () => {
    expect(existsSync(join(REPO, 'app', 'functions', 'n8n', '[[path]].js'))).toBe(true);
  });
});

describe('provenance: the generator', () => {
  it('names the row, fills every verse from the KJV on disk, measures before it writes, and writes its own file', () => {
    const g = src('scripts/sov119-fill.mjs');
    expect(g).toMatch(/2e7ef925-2f1c-4029-9b2f-fcd11d4a215e/);
    expect(g).toMatch(/import \{ kjvText \} from '\.\/lib\/kjv\.mjs'/);
    expect(g).toMatch(/return `"\$\{t\}" \(\$\{r\}\)`/);
    expect(g.indexOf('fourBandFaults(filled)')).toBeGreaterThan(0);
    expect(g.indexOf('fourBandFaults(filled)')).toBeLessThan(g.indexOf('writeSovLessonFile({'));
  });
});

describe('the four bands, measured on this tree', () => {
  it('passes the house four-band ladder with no faults', () => {
    expect(fourBandFaults(MODULE)).toEqual([]);
  });

  it('the measurements are what the record says they are', () => {
    // MEASURED 2026-12-09 by scripts/sov119-fill.mjs: adult 2,345 prose words;
    // child 0.525 / youth 0.667 / teen 0.625 / senior 0.622; grades 2.35 <
    // 3.33 < 4.97 < 9.21. Pinned with tolerance.
    expect(words(MODULE.lesson)).toBeGreaterThanOrEqual(2200);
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
