// @vitest-environment node
// =============================================================================
// sov110 — every quotation is the corpus verbatim, the Word frames the hour,
// the company's figures stay reported, the house's own search is traced to its
// real files, and the lesson is whole in every band (DR-1785)
// =============================================================================
// Sovereign A.I. week 110, "If his son ask bread", is built from a system design
// newsletter on how a grocery company's search learns what a shopper means
// (query understanding, a teacher model and its student, caching), forwarded
// by Darrell with one word, Lesson (thread 1a1e53a1dd8a94e0). Built by
// scripts/sov110-fill.mjs, every verse filled from the KJV on disk.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of Learn's own search
// (no model, no network, reads only the index and the words typed, 29 concepts,
// 57 hand-read situations, a slip of spelling corrected, an honest empty
// result) is what those files do. It cannot prove that rare everyday questions
// reach the best lesson: no graded query set exists. That is the re-review.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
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
import { CONCEPTS } from '../lib/learn-discover-concepts.js';
import { SITUATIONS } from '../lib/learn-discover-situations.js';
import { prepareIndex, discoverSearch, correctQuery } from '../lib/learn-discover-search.js';

const ID = 'sov110-if-his-son-ask-bread';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const REPO = join(process.cwd(), '..');
const src = (rel) => readFileSync(join(REPO, rel), 'utf8');
const clone = () => JSON.parse(JSON.stringify(MODULE));

const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const TEACHING_PLACES = ['lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (FOUR_BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Matthew 7:9', 'if his son ask bread, will he give him a stone'],
  ['Isaiah 55:2', 'spend money for that which is not bread'],
];
const REVIEW = 're-review: 2027-01-18';

// MEASURED 2026-12-07 on the spliced module (scripts/sov110-fill.mjs output):
// 20 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 20;
const QUOTED_FLOOR = 80;

describe('sov110 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 110, with all four bands', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov110-/.test(m.id))).toHaveLength(1);
    for (const b of FOUR_BANDS) {
      expect(typeof MODULE.levels[b]).toBe('string');
      expect(MODULE.levels[b].startsWith(MODULE.title), b).toBe(true);
    }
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
    L.lesson = L.lesson.replace('will he give him a stone', 'will he give him a rock');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "Query understanding is the first step."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God hears the ask. Satan sells the stone.';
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
    expect(refs.slice(0, 2)).toEqual(['Matthew 7:9', 'Isaiah 55:2']);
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
    expect(earlier).not.toContain('Matthew 7:9');
    expect(earlier).not.toContain('Isaiah 55:2');
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Matthew 7:9 is quoted before the first word about software', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(search|model|catalog|query|computer|software)s?\b/i);
      expect(tech, `${p} teaches the software`).toBeGreaterThan(0);
      expect(body.indexOf('(Matthew 7:9)'), `${p}: the Word stands before the machines`).toBeLessThan(tech);
      expect(body.indexOf('(Isaiah 55:2)'), `${p}: Isaiah 55:2 stands before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place teaches understanding, checking, the named substitute, the teacher and student, and whose errand', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} understanding the ask`).toMatch(/understand/i);
      expect(t, `${p} checked against the record`).toMatch(/check/i);
      expect(t, `${p} a swap named as a swap`).toMatch(/substitute|swap/i);
      expect(t, `${p} teacher and student`).toMatch(/teacher/i);
      expect(t, `${p} teacher and student`).toMatch(/student/i);
      expect(t, `${p} whose errand`).toMatch(/errand|who is the search for/i);
    }
  });

  it('every teaching place carries the table, the money, the sense, the ask, the check, the ant, the faithful, the disciple, the haste, the merchandise, the others and the Bread', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(Matthew 7:9)',
        '(Matthew 7:10)',
        '(Isaiah 55:2)',
        '(Nehemiah 8:8)',
        '(Mark 10:51)',
        '(Acts 17:11)',
        '(Proverbs 6:8)',
        '(2 Timothy 2:2)',
        '(Luke 6:40)',
        '(Proverbs 19:2)',
        '(2 Peter 2:3)',
        '(Philippians 2:4)',
        '(John 6:35)',
        '(John 1:29)',
        '(Hebrews 1:8)',
        '(Colossians 1:17)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('the company is never accused: the lesson draws no conclusion about how shopper and advertiser are weighed', () => {
    for (const p of ['lesson', 'senior']) expect(place(MODULE, p), p).toMatch(/draws no conclusion/i);
    expect(MODULE.facilitator.howToRun).toMatch(/Do not accuse the company/);
    for (const s of stringsOf(MODULE)) expect(s).not.toMatch(/Instacart (manipulates|tricks|deceives)/i);
  });
});

describe('the tiers: the company figures stay reported, every reader place is dated', () => {
  it('every reader place carries the re-review date', () => {
    for (const p of READER_PLACES.filter((x) => x !== 'inApp')) expect(place(MODULE, p), p).toContain(REVIEW);
  });

  it('wherever a company figure appears, the place also says it was reported', () => {
    for (const p of READER_PLACES) {
      const t = place(MODULE, p);
      if (/95 percent|300 milliseconds|2 percent/.test(t)) expect(t, p).toMatch(/report/i);
    }
  });

  it('no reader place carries research-process wording', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/\bunverified\b|\bnot verified\b/i);
  });
});

describe('our own house, measured: Learn search runs the reader’s errand', () => {
  const SEARCH = 'app/src/lib/learn-discover-search.js';
  const LOCAL_ONLY = /^\.\/learn-(organize|discover-text|discover-concepts|discover-categories|discover-situations)\.js$/;
  // A search that reads anything but the index and the words typed (the network,
  // storage, a vendor, a click log) could be ranking for someone else.
  const reachFaults = (text) => {
    const out = [];
    for (const m of text.matchAll(/^import[^'"]*['"]([^'"]+)['"]/gm)) if (!LOCAL_ONLY.test(m[1])) out.push(`imports ${m[1]}`);
    for (const re of [/\bfetch\s*\(/, /localStorage|sessionStorage|indexedDB/, /supabase/i, /navigator\./, /XMLHttpRequest|WebSocket/])
      if (re.test(text)) out.push(`reaches ${re}`);
    return out;
  };

  it('the search module reaches nothing but its own pure helpers', () => {
    expect(reachFaults(src(SEARCH))).toEqual([]);
  });

  it('PROVEN-TO-CATCH: a planted network call or a planted import is caught', () => {
    expect(reachFaults(`${src(SEARCH)}\nconst r = fetch('/clicks');`).length).toBe(1);
    expect(reachFaults(`import x from './analytics.js';\n${src(SEARCH)}`).length).toBe(1);
  });

  it('the counts the lesson names are the counts in the files: 29 concepts, 57 hand-read situations', () => {
    expect(CONCEPTS.length).toBe(29);
    expect(SITUATIONS.length).toBe(57);
    for (const p of ['lesson', 'teen']) expect(place(MODULE, p)).toMatch(/29|Twenty-nine/);
    for (const p of ['lesson', 'teen']) expect(place(MODULE, p)).toMatch(/57|fifty-seven/i);
  });

  it('a slip of spelling is read as the word meant, and a search that matches nothing returns nothing', () => {
    const P = prepareIndex(JSON.parse(src('app/src/lib/learn-discover-index.json')));
    expect(correctQuery(P, 'stresed').changed).toEqual([['stresed', 'stressed']]);
    expect(discoverSearch(P, 'zzqx')).toEqual([]);
    expect(discoverSearch(P, 'why am I always stressed').length).toBeGreaterThan(0);
  });
});
