// @vitest-environment node
// =============================================================================
// sov117 — every quotation is the corpus verbatim, the Word frames the hour,
// the advertiser's claims stay the advertiser's, the house is traced to its
// real files, and the lesson is whole in every band (DR-1820)
// =============================================================================
// Sovereign A.I. week 117, "Set a watch before my mouth", is built from a short
// advertisement for a paid A.I. governance course that Darrell forwarded with
// one word, Lesson (thread 1a256eb9352adbf8). One teaching: the three things
// one worker decides BEFORE one prompt is sent - which tool is approved, what
// is left out, and when a person steps in. Built by scripts/sov117-fill.mjs,
// every verse filled from the KJV on disk.
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the house is still
// true of its files. The advertiser's claims were never checked against a
// primary source; the lesson says so in every reader place, and this file pins
// that it keeps saying so.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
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

const ID = 'sov117-set-a-watch-before-my-mouth';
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
  ['Judges 16:17', 'he told her all his heart'],
  ['Genesis 42:23', 'they knew not that Joseph understood them'],
];
const REVIEW = 're-review: 2027-01-20';

// The heart of the week: three decisions, made before the prompt. A band that
// only says "be careful with A.I." has not taught them.
function threeDecisionFaults(t) {
  const out = [];
  if (!/approved/i.test(t)) out.push('no approved tool');
  if (!/ask before you paste|ask first|ask before using another/i.test(t)) out.push('no ask-before-paste');
  if (!/leave (out|it out)|withh(e|o)ld|strip what/i.test(t)) out.push('no leaving out');
  if (!/names?\b/i.test(t) || !/password|key/i.test(t)) out.push('no names or keys');
  if (
    !/person (steps in|checks|reads|must review|must intervene|'s review)|a real person|reviewer|human steps in|bilingual (person|deacon)|you read (all of it|it whole|in full)/i.test(
      t
    )
  )
    out.push('no person who steps in');
  if (!/before you (hit )?send|before (the|you|any) prompt|decided before|decide before|choose before/i.test(t)) out.push('not decided before');
  return out;
}

// The quick task carries the whole text: what comes out is short, what went in was all of it.
function wholeTextFaults(t) {
  const out = [];
  if (!/translat/i.test(t) || !/summar/i.test(t) || !/(final )?edit|polish|fix the last spelling|clean up/i.test(t)) out.push('not the three quick tasks');
  if (!/whole (letter|text|file|paper|report|message|document|thing)|entire (letter|message|file|document|report|text)|full (text|document|report)/i.test(t))
    out.push('not the whole text');
  return out;
}

// MEASURED 2026-12-08 on the spliced module (scripts/sov117-fill.mjs output):
// 20 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 20;
const QUOTED_FLOOR = 70;

describe('sov117 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 117, with all four bands on the ladder', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov117-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('That he told her all his heart', 'That he told her all his mind');
    expect(L.lesson).not.toBe(MODULE.lesson);
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the advertisement quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The advertisement said "good governance starts before you hit send."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God keeps the watch. Satan reads the prompt.';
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
    expect(refs.slice(0, 2)).toEqual(['Judges 16:17', 'Genesis 42:23']);
  });

  it('both ways: nothing on the anchor that a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].filter((r) => !refs.includes(r))).toEqual([]);
    expect(refs.filter((r) => !quoted.has(r))).toEqual([]);
  });

  it('no spine verse, nor Judges 16:18 or Proverbs 29:11, is quoted by any earlier week of this course', () => {
    // EARLIER weeks only, as the title says. A later week may open a verse this
    // week opened first: week 119 teaches Genesis 42:23 again, and that is no
    // fault of this week (DR-1877, found when 116 to 124 landed in order).
    const week = (x) => Number(x.id.match(/^sov(\d+)-/)?.[1]);
    for (const m of SOVEREIGN_AI_MODULES.filter((x) => week(x) < week(MODULE))) {
      const all = stringsOf(m).join(' ');
      for (const r of ['(Judges 16:17)', '(Judges 16:18)', '(Genesis 42:23)', '(Proverbs 29:11)']) expect(all, `${m.id} ${r}`).not.toContain(r);
    }
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Judges 16:17 and Genesis 42:23 are quoted before the first word about a tool', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(software|A\.I\.|computer|program|engineer(s|ing)?|code|app|tools?|prompt)\b/);
      expect(tech, `${p} teaches the tool`).toBeGreaterThan(0);
      expect(body.indexOf('(Judges 16:17)'), `${p}: Judges 16:17 stands before the tool`).toBeLessThan(tech);
      expect(body.indexOf('(Genesis 42:23)'), `${p}: Genesis 42:23 stands before the tool`).toBeLessThan(tech);
      expect(body.indexOf('(Psalms 141:3)'), `${p}: Psalms 141:3 stands before the tool`).toBeLessThan(tech);
    }
  });

  it('every teaching place teaches the three decisions, made before the prompt', () => {
    for (const p of TEACHING_PLACES) expect(threeDecisionFaults(place(MODULE, p)), p).toEqual([]);
  });

  it('every teaching place teaches that the quick task sends the whole text', () => {
    for (const p of TEACHING_PLACES) expect(wholeTextFaults(place(MODULE, p)), p).toEqual([]);
  });

  it('PROVEN-TO-CATCH: a band that only says be careful with A.I. is caught by both', () => {
    const thin = 'Be careful with A.I., and think about your privacy.';
    expect(threeDecisionFaults(thin)).toEqual([
      'no approved tool',
      'no ask-before-paste',
      'no leaving out',
      'no names or keys',
      'no person who steps in',
      'not decided before',
    ]);
    expect(wholeTextFaults(thin)).toEqual(['not the three quick tasks', 'not the whole text']);
  });

  it('every teaching place carries Sorek, Egypt, the watch, the fire, the confidence and the line drawn before', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(Judges 16:17)',
        '(Judges 16:18)',
        '(Genesis 42:23)',
        '(Psalms 141:3)',
        '(Proverbs 29:11)',
        '(Proverbs 13:3)',
        '(Leviticus 10:1)',
        '(Proverbs 11:13)',
        '(Exodus 18:22)',
        '(Ecclesiastes 5:2)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('the neighbors are named, not re-taught: weeks six, nineteen, forty, forty-six, fifty-five, fifty-six and one hundred eleven', () => {
    expect(MODULE.lesson).toMatch(/Week six of this course teaches which mind fits which work/);
    expect(MODULE.lesson).toMatch(/Week nineteen teaches the servant under authority/);
    expect(MODULE.lesson).toMatch(/Week forty teaches that the leaders use it more than the led/);
    expect(MODULE.lesson).toMatch(/Week forty-six teaches the helper that asks to see everything/);
    expect(MODULE.lesson).toMatch(/Week fifty-six teaches that oversight is a charge/);
    expect(MODULE.lesson).toMatch(/Week fifty-five of this course teaches the desk above the desk/);
    expect(MODULE.facilitator.howToRun).toMatch(/Do not re-teach the desk above the desk/);
    expect(MODULE.facilitator.howToRun).toMatch(/Do not re-teach the helper that asks to see everything/);
    expect(MODULE.lesson).toMatch(/Week one hundred eleven teaches what an agent needs to join a team/);
    expect(MODULE.facilitator.howToRun).toMatch(/Do not re-teach agents joining a team/);
    for (const n of [6, 19, 40, 46, 55, 56, 111])
      expect(
        SOVEREIGN_AI_MODULES.some((m) => m.id.startsWith(`sov${n}-`)),
        `sov${n}`
      ).toBe(true);
  });

  it('THE BRIGHT LINE: every teaching place says nothing is hidden from Him, the watch is kept by a person, and Psalms 139:4', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/[Nn]othing is hidden from Him/);
      expect(t, p).toMatch(/kept by a person/);
      expect(t, p).toContain('(Psalms 139:4)');
    }
  });

  it('Jesus is confessed as the Lamb of Yahweh in every teaching place, and the Eternal Son in the lesson and the older bands', () => {
    for (const p of TEACHING_PLACES) {
      for (const ref of ['(John 2:24)', '(John 2:25)', '(John 1:29)', '(John 3:16)', '(Hebrews 1:8)', '(Colossians 1:17)'])
        expect(place(MODULE, p), `${p} ${ref}`).toContain(ref);
      expect(place(MODULE, p), p).toMatch(/Lamb of Yahweh/);
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/Eternal Son/);
  });

  it('no decision record is recited at a reader, no link, no product or vendor name, no endorsement', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/https?:|www\.|subscribe|certified|certification body|ISACA|AIGP|IAPP|we recommend|sign up today/i);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review and what is still open', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is still open`).toMatch(/still open|remains open|[Oo]ne part is still open/i);
    }
  });

  it('the advertiser’s claims are carried in every teaching place as its own claim, not as our measure', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/the ad's own report|[Rr]eported by the ad|the advertiser's own claims/);
      expect(t, `${p} its claim, not our measure`).toMatch(/(taught|teach) as its claim, not as our measure|the ad's word, not our measure/);
    }
    expect(MODULE.lesson).toMatch(/forwarded advertisement we read as a lead and teach as its claim/);
    expect(MODULE.levels.senior).toMatch(/forwarded source read here as a lead/);
  });
});

// -----------------------------------------------------------------------------
// Our own house. If a fact below stops being true, edit the words in
// scripts/sov117-fill.mjs and run it with --rebuild so the page keeps telling
// the truth, in either direction (DR-0100).
// -----------------------------------------------------------------------------
describe('our own house: every claim the lesson makes is still true of the repository', () => {
  it('the secret scan runs over every tracked text file on every push, in CI, and was born of one real credential', () => {
    const guard = src('scripts/secret-scan-guard.mjs');
    expect(guard).toMatch(/one real credential committed/);
    expect(guard).toMatch(/run over every tracked text file on every push/);
    expect(src('.github/workflows/ci.yml')).toMatch(/secret-scan-guard\.mjs/);
    expect(MODULE.lesson).toMatch(/one real sign-in code written into the house's own files/);
    expect(MODULE.lesson).toMatch(/more than eight thousand files on every push/);
  });

  it('more than eight thousand tracked text files are there to read', () => {
    // The guard's own count on 2026-12-08 was 8,406 text files; it reads from the
    // tracked files, so there must be more than eight thousand for the claim to hold.
    const ls = execFileSync('git', ['ls-files'], { cwd: REPO, encoding: 'utf8' }).split('\n').filter(Boolean);
    expect(ls.length).toBeGreaterThan(8000);
  });

  it('the lane teaches a personal forward without names, and the app stays vendor-independent', () => {
    expect(src('docs/decisions/DR-1790-rejoice-and-be-exceeding-glad-l370.md')).toMatch(/The forward is personal, so it is taught generically/);
    expect(src('docs/decisions/DR-0062-local-llm-source-of-truth-vendor-evaluated-against-it.md')).toMatch(/The app is vendor-LLM-independent/);
    expect(MODULE.lesson).toMatch(/a personal forward is taught without names, places or dates/);
  });
});
