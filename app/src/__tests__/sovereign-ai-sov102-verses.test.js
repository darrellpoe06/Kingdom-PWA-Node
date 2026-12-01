// @vitest-environment node
// =============================================================================
// sov102 — every quotation is the corpus verbatim, the Word frames the hour,
// the house is traced to its real files, the newsletter's judgments stay its
// own, and the lesson is whole in every band (DR-1738)
// =============================================================================
// Sovereign A.I. week 102, "So it became one tabernacle", is built from a system
// design newsletter (monolith, modular monolith, microservices, the distributed
// monolith) that Darrell forwarded with one word, Lessons (thread
// 1a17dbdec3732fb1). Built by scripts/sov102-fill.mjs, every verse filled from
// the KJV on disk.
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the app's shape, the
// boundary gate, the proxy and the GPU node is what those files say. It cannot
// prove that features keep out of one another's insides (the gate does not
// check it), nor how long the proxy waits on a silent server; those are the
// re-review.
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
import { scan, SHELL_IMPORT_BASELINE } from '../../../scripts/module-boundary-guard.mjs';

const ID = 'sov102-so-it-became-one-tabernacle';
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
  ['Exodus 36:13', 'so it became one tabernacle'],
  ['Numbers 32:1', 'the place was a place for cattle'],
];
const REVIEW = 're-review: 2027-01-15';

// MEASURED 2026-12-01 on the spliced module (scripts/sov102-fill.mjs output):
// 19 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 19;
const QUOTED_FLOOR = 80;

describe('sov102 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 102, with all four bands', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov102-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('so it became one tabernacle', 'so it became one tent');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "Microservices don’t remove complexity."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God draws the boundary. Satan crosses it.';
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
    expect(refs.slice(0, 2)).toEqual(['Exodus 36:13', 'Numbers 32:1']);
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
    expect(earlier).not.toContain('Exodus 36:13');
    expect(earlier).not.toContain('Numbers 32:1');
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Exodus 36:13 is quoted before the first word about software', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(program|monolith|software|microservice|network)s?\b/i);
      expect(tech, `${p} teaches the software`).toBeGreaterThan(0);
      expect(body.indexOf('(Exodus 36:13)'), `${p}: the Word stands before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place teaches all four shapes and the cost of distance', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} monolith`).toMatch(/monolith/i);
      expect(t, `${p} modular / fences`).toMatch(/modular monolith|parts with fences/i);
      expect(t, `${p} split far apart`).toMatch(/microservices|far apart/i);
      expect(t, `${p} the worst mix`).toMatch(/distributed monolith|worst (way|mix|outcome|arrangement)/i);
      expect(t, `${p} a message can be lost, late or twice`).toMatch(/time(s)? out|timeout|get lost|unanswered/i);
      expect(t, `${p} undo a finished step`).toMatch(/compensat|undo|carried back|take it back|carry it back/i);
    }
  });

  it('every teaching place says folders are not fences: a line is real when it is enforced', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      expect(place(MODULE, p), p).toMatch(/folders are not (fences|boundaries)|only as folders are not divisions/i);
      expect(place(MODULE, p), p).toMatch(/enforce/i);
    }
    expect(place(MODULE, 'child')).toMatch(/a checker can watch the fences/i);
  });

  it('every teaching place carries the tabernacle, the loops, Gilead, the promise, the landmark, the runner, the agreement, the sacks, the full hands and the cost', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(Exodus 36:13)',
        '(Exodus 26:5)',
        '(Numbers 32:1)',
        '(Numbers 32:17)',
        '(Proverbs 22:28)',
        '(2 Samuel 18:29)',
        '(Amos 3:3)',
        '(Genesis 43:12)',
        '(Ecclesiastes 4:6)',
        '(Luke 14:28)',
        '(Psalms 127:1)',
        '(Ephesians 4:16)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('microservices are never taught as the grown-up shape', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      expect(place(MODULE, p), p).toMatch(/not (grades|levels|maturity)|not levels you graduate|not grades of maturity|not maturity levels/i);
    }
    for (const s of stringsOf(MODULE)) expect(s).not.toMatch(/microservices are (better|the mature|the modern way)/i);
  });

  it('THE BRIGHT LINE: every teaching place says no architecture builds the house', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Yahweh builds the house|Yahweh who builds the house|for the Builder/);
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

  it('no decision record is recited at a reader, no link, and the sponsor is left out', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/https?:|www\.|subscribe|sponsor/i);
    }
  });

  it('the sibling forwards keep their own angles: no management move, failing AI project, legacy integration, language flaw, pay or jobs teaching', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).not.toMatch(/middle manag|failing AI|legacy integration|\bPHP\b|coordinated disclosure|jobs outlook|salar/i);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review and what is not verified', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is not verified`).toMatch(/not verified|not yet check|unexamined|not been sorted/i);
    }
  });

  it("the distributed-monolith verdict is introduced as the newsletter's judgment, not measured", () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      expect(place(MODULE, p), p).toMatch(/newsletter('s)? (own )?(judgments?|view|opinion|calls)|In the newsletter's judgment/i);
    }
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the app's shape, the boundary
// gate, the proxy or the GPU node changed: edit the words in
// scripts/sov102-fill.mjs and run it with --rebuild so the page keeps telling
// the truth, in either direction (DR-0100).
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
  it('the June decision chose a small shell plus feature modules and refused both one monolith and pure silos', () => {
    const dr = src('docs/decisions/DR-0078-hybrid-modular-shell-plus-feature-modules.md');
    expect(dr).toMatch(/Adopt \*\*Hybrid Modular\*\*/);
    expect(dr).toMatch(/Rejected: \*\*monolith\*\*[\s\S]{0,80}\*\*pure-siloed\*\*/);
    expect(dr).toMatch(/^date: 2026-06-17$/m);
    expect(MODULE.lesson).toMatch(/In June this house wrote down its shape/);
  });

  it('the app ships as one build', () => {
    expect(JSON.parse(src('app/package.json')).scripts.build).toBe('vite build');
    expect(MODULE.lesson).toMatch(/This app is built and shipped as one unit/);
  });

  it('the boundary gate passes over more than fifteen hundred feature files, with two named exceptions', () => {
    const r = scan();
    expect(r.ok, r.violations.join(' | ')).toBe(true);
    expect(r.featureFileCount).toBeGreaterThan(1500);
    expect([...SHELL_IMPORT_BASELINE].sort()).toEqual(['components/Rentals.jsx', 'lib/financial-calcs.js']);
    expect(r.staleBaseline).toEqual([]);
    expect(MODULE.lesson).toMatch(/checks more than fifteen hundred feature files/);
    expect(MODULE.lesson).toMatch(/two old exceptions/);
  });

  it('the shell shrank from more than nine thousand lines to about five thousand', () => {
    const lines = src('app/src/poe-financial-mvp-v28.jsx').split('\n').length;
    // MEASURED 2026-12-01: 5,172 lines (9,481 when the June decision was written).
    expect(lines).toBeGreaterThan(4500);
    expect(lines).toBeLessThan(5800);
    expect(src('docs/decisions/DR-0078-hybrid-modular-shell-plus-feature-modules.md')).toMatch(/is 9,481 lines/);
    expect(MODULE.lesson).toMatch(/from more than nine thousand lines when that decision was written to about five thousand today/);
  });

  it('more than twenty routes reach the home server through one shared proxy, which answers a silent server with an honest 502', () => {
    const routes = filesUnder(join(REPO, 'app', 'functions'), /\.js$/).filter(
      (p) => !p.includes(`${join('functions', '_lib')}`) && /makeFunnelProxy/.test(readFileSync(p, 'utf8'))
    );
    expect(routes.length).toBeGreaterThan(20);
    const proxy = src('app/functions/_lib/funnel-proxy.js');
    expect(proxy).toMatch(/proxy upstream unreachable/);
    expect(proxy).toMatch(/status: 502/);
    expect(MODULE.lesson).toMatch(/More than twenty doors in the app lead to them, all through one shared doorway/);
  });

  it('NOT VERIFIED, and said so: the proxy sets no wait limit of its own', () => {
    const proxy = src('app/functions/_lib/funnel-proxy.js');
    // If a timeout is ever added, this fails: rebuild the lesson to say so.
    expect(proxy).not.toMatch(/AbortSignal|AbortController|setTimeout/);
    expect(MODULE.lesson).toMatch(/the shared doorway sets no time limit of its own/);
  });

  it('four services on the GPU node each reserve a graphics card', () => {
    const compose = src('infra/church-gpu-node/docker-compose.yml');
    const gpu = [];
    let svc = null;
    for (const line of compose.split('\n')) {
      if (/^\s*#/.test(line)) continue;
      const m = /^ {2}([a-z][a-z0-9-]*):\s*$/.exec(line);
      if (m) svc = m[1];
      if (/driver:\s*nvidia/.test(line)) gpu.push(svc);
    }
    expect(gpu.sort()).toEqual(['avatar-studio', 'ollama', 'voice-studio', 'whisper-gpu']);
    expect(MODULE.lesson).toMatch(/Four services on the graphics machine/);
  });

  it('more than thirty home-server service folders', () => {
    const n = readdirSync(join(REPO, 'infra')).filter((d) => /^nas-/.test(d)).length;
    expect(n).toBeGreaterThan(30);
    expect(MODULE.lesson).toMatch(/More than thirty folders of services live there/);
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, and measures before it splices', () => {
    const g = src('scripts/sov102-fill.mjs');
    expect(g).toMatch(/1a17dbdec3732fb1/);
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
    // MEASURED 2026-12-01 by scripts/sov102-fill.mjs: adult 2,513 prose words;
    // child 0.520 / youth 0.606 / teen 0.602 / senior 0.739; grades 1.74 <
    // 4.45 < 5.35 < 9.43. Pinned with tolerance.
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
