// @vitest-environment node
// =============================================================================
// sov111 — every quotation is the corpus verbatim, the Word frames the hour,
// the newsletter's figures stay its report, the house is traced to its real
// files, and the lesson is whole in every band (DR-1791)
// =============================================================================
// Sovereign A.I. week 111, "Every great matter they shall bring unto thee", is
// built from an A.I. newsletter's deep dive on people and agents working in one
// shared project that Darrell forwarded with one word, Lessons (thread
// 1a1f0900a5a908e1). Built by scripts/sov111-fill.mjs, every verse filled from
// the KJV on disk.
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the rule book, the
// merge lane's hold, the stop points and the dead-claim release is what those
// files say. It cannot prove the newsletter's three reported figures, nor the
// day's count of open pull requests (read from the repository's pull requests
// on 2026-12-07, a fact about that day), nor whether this way of working has
// made the person's work better; that last is the re-review.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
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

const ID = 'sov111-every-great-matter-they-shall-bring-unto-thee';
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
  ['Exodus 18:22', 'every great matter they shall bring unto thee'],
  ['Judges 7:2', 'The people that are with thee are too many'],
];
const REVIEW = 're-review: 2027-01-15';

// MEASURED 2026-12-07 on the spliced module (scripts/sov111-fill.mjs output):
// 22 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 22;
const QUOTED_FLOOR = 90;

describe('sov111 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 111, with all four bands', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov111-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('every great matter they shall bring unto thee', 'every great matter they shall send unto thee');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "Agreement isn’t validation."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God divides the work. Satan scatters it.';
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
    expect(refs.slice(0, 2)).toEqual(['Exodus 18:22', 'Judges 7:2']);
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
    expect(earlier).not.toContain('Exodus 18:22');
    expect(earlier).not.toContain('Judges 7:2');
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Exodus 18:22 is quoted before the first word about agents', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(agents?|A\.I\.|computer|software|program)s?\b/);
      expect(tech, `${p} teaches the agents`).toBeGreaterThan(0);
      expect(body.indexOf('(Exodus 18:22)'), `${p}: the Word stands before the machines`).toBeLessThan(tech);
      expect(body.indexOf('(Judges 7:2)'), `${p}: Gideon stands before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place teaches the four things a teammate needs', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} shared context`).toMatch(/shared context|know what is going on|shared understanding/i);
      expect(t, `${p} ownership`).toMatch(/ownership|one job and one boss/i);
      expect(t, `${p} bounded authority`).toMatch(/not (unrestricted|unlimited|total|all the) (authority|power)|not every key|keys to everything|no more/i);
      expect(t, `${p} continuity`).toMatch(/continuity|list of what is done/i);
    }
  });

  it('every teaching place tells preparation from commitment: an agent drafts, a person approves the promise', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} draft`).toMatch(/draft/i);
      expect(t, `${p} approval of the promise`).toMatch(/approve[s]? the promise|okays the promise|says yes to the promise|approve the promise it contains/i);
      expect(t, `${p} money`).toMatch(/spend(ing)? money|spending power|entrusted with the purse|spend freely/i);
    }
  });

  it('every teaching place says more agents do not mean better results, and names the real test', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} more is not better`).toMatch(/more (agents|helpers|hands)[^.]{0,40}(not|always)|MORE (AGENTS|IS NOT)/i);
      expect(t, `${p} the real test`).toMatch(/real test/i);
      expect(t, `${p} the people better`).toMatch(/people (can )?work better|people are better off|people work better|people are better for it/i);
    }
  });

  it('every teaching place carries the tent, the counsel, the army, the steward, Joseph, Ezra, the vow and the peace', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(Exodus 18:14)',
        '(Exodus 18:18)',
        '(Exodus 18:20)',
        '(Exodus 18:21)',
        '(Exodus 18:22)',
        '(Exodus 18:23)',
        '(Exodus 18:26)',
        '(Judges 7:2)',
        '(Luke 16:2)',
        '(Genesis 39:8)',
        '(Genesis 39:9)',
        '(Ezra 8:34)',
        '(Proverbs 20:25)',
        '(Zechariah 4:6)',
        '(John 15:15)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('agreement-is-not-proof is NAMED with its two earlier weeks, not re-taught', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      expect(place(MODULE, p), p).toMatch(/twenty-three|twenty-third/);
      expect(place(MODULE, p), p).toMatch(/forty-five|forty-fifth/);
    }
  });

  it('THE BRIGHT LINE: every teaching place says the team is not the hand that saves', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Not by might, nor by power, but by my spirit/);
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

  it('no decision record is recited at a reader, no link, and the advertised product is never named', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/https?:|www\.|subscribe|sponsor|beehiiv|notion|slack|teams app/i);
    }
  });

  it('the parallel lessons keep their own angles: no workplace devotional, cell-response model or three-hard-examples teaching', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).not.toMatch(/\bcell[- ]response|single[- ]cell|three hard examples|virtual cell/i);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review and what is still open', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is still open`).toMatch(/still open|remain open/i);
    }
  });

  it("the three figures are introduced as the newsletter's report, never as measured", () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/newsletter (also )?(reports|tells|told)|letter told us|reported by the newsletter|The essay (further )?reports|essay reports/i);
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      const t = place(MODULE, p);
      for (const n of ['275', '791', '260']) expect(t, `${p} ${n}`).toContain(n);
    }
  });

  it('the launch story is called an illustration in the adult lesson', () => {
    expect(MODULE.lesson).toMatch(/ILLUSTRATION, NOT A REPORT/);
    expect(MODULE.lesson).toMatch(/illustrative, not a documented company/);
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the rule book, the merge lane,
// the lesson pipeline or the builder changed: edit the words in
// scripts/sov111-fill.mjs and run it with --rebuild so the page keeps telling
// the truth, in either direction (DR-0100).
// -----------------------------------------------------------------------------
describe('our own house: every claim the lesson makes is still true of the repository', () => {
  it('shared context: one rule book every agent loads first', () => {
    expect(src('CLAUDE.md')).toMatch(/Layer 0 is the global identity file that every agent loads first/);
  });

  it('ownership: one lesson is one branch, one pull request and one record, the number reserved on origin first', () => {
    const nl = src('scripts/new-lesson.mjs');
    const flat = nl.replace(/\n\/\/\s*/g, ' ');
    expect(flat).toMatch(/One lesson = one file/);
    expect(flat).toMatch(/one branch \(claude\/lesson-llNNN\) \+ one PR \+ one decision record reserved on origin/);
    expect(src('scripts/lib/reserve-ref.mjs')).toMatch(/force-with-lease=refs\/heads\/reserve\//);
    expect(existsSync(join(REPO, 'scripts/one-thread-one-record-guard.mjs'))).toBe(true);
  });

  it('bounded authority: the merge lane honors a hold, and the August slip was closed', () => {
    const am = src('.github/workflows/auto-merge.yml');
    expect(am).toMatch(/HOLD OPT-OUT: a PR labeled `hold` is skipped/);
    expect(am).toMatch(/PR #1339 carried\s*\n?\s*#? ?the Governor's hold and merged anyway/);
    expect(am).toMatch(/the hand on the brake wins the race/);
  });

  it('preparation and commitment: the house rules name money, irreversible steps and outside publication as stop points', () => {
    expect(src('CLAUDE.md')).toMatch(/real money moving, a destructive\/irreversible action, a new external-facing publication/);
  });

  it('continuity: a dead claim is released after ninety minutes and given up after three releases', () => {
    const lb = src('infra/nas-lesson-builder/lesson_builder.py');
    expect(lb).toMatch(/DEAD_CLAIM_MINUTES = int\(os\.environ\.get\("LESSON_DEAD_CLAIM_MINUTES", "90"\)\)/);
    expect(lb).toMatch(/DEAD_CLAIM_MAX = int\(os\.environ\.get\("LESSON_DEAD_CLAIM_MAX", "3"\)\)/);
  });

  it('the course lands in order: the contiguity check and its in-flight hold exist', () => {
    const t = src('app/src/__tests__/sovereign-ai-class.test.js');
    expect(t).toMatch(/const HELD_IN_FLIGHT = \[/);
    expect(t).toMatch(/contiguous sov1\.\.sovN/);
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, and measures before it splices', () => {
    const g = src('scripts/sov111-fill.mjs');
    expect(g).toMatch(/1a1f0900a5a908e1/);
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
    // MEASURED 2026-12-07 by scripts/sov111-fill.mjs: adult 2,474 prose words;
    // child 0.511 / youth 0.607 / teen 0.613 / senior 0.772; grades 1.97 <
    // 3.92 < 4.17 < 9.23. Pinned with tolerance.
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
