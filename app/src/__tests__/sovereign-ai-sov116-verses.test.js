// @vitest-environment node
// =============================================================================
// sov116 — every quotation is the corpus verbatim, the Word frames the hour,
// the newsletter's report stays the newsletter's, the house is traced to its
// real files, and the lesson is whole in every band (DR-1803)
// =============================================================================
// Sovereign A.I. week 116, "Therefore watch", is built from the lead story of
// a daily A.I. newsletter that Darrell forwarded with one word, Lessons
// (thread 1a2510d7c7611f3e). One teaching: the person who knows the work turns
// their judgment into the tool's rules, including the rule to ask before
// advising, and the real test comes after the helper leaves, when the people
// of the field must catch the new kind of mistake no rule foresaw. Built by
// scripts/sov116-fill.mjs, every verse filled from the KJV on disk.
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the house is still
// true of its files. The newsletter's figures were never checked against a
// primary source; the lesson says so in every reader place, and this file pins
// that it keeps saying so.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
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

const ID = 'sov116-therefore-watch-when-the-helper-leaves';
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
  ['Acts 20:29', 'after my departing'],
  ['Acts 20:31', 'Therefore watch'],
];
const REVIEW = 're-review: 2027-01-19';

// The heart of the week: the rule to ask before advising, written from the
// field knower's judgment. A band that says only "experts help" has not taught it.
function askRuleFaults(t) {
  const out = [];
  if (!/yellow(ed)? leaf/i.test(t)) out.push('no yellow leaf');
  if (!/ask[^.]{0,40}(first|before)|ask a question first|ask before advising/i.test(t)) out.push('no ask-first rule');
  if (!/farmer (knows|does|can)|only someone who knows (the field|crops)|none but one who knows the field/i.test(t)) out.push('no field knower');
  return out;
}

// The test after the helper leaves: a NEW kind of mistake, one no rule foresaw.
function afterLeavingFaults(t) {
  const out = [];
  if (!/(helper|engineer)[^.]{0,30}(leaves|left|is gone|goes home|departs|will be gone)|after the (helper|engineer) (leaves|departs)|after he left/i.test(t))
    out.push('no leaving');
  if (!/(new|brand new) kind of (mistake|error)|new mistake|new error|err in a new way/i.test(t)) out.push('no new kind of mistake');
  if (!/(no|nobody wrote a|not every|no existing) rule|rule (cannot|can not|did not) catch|rule was never told/i.test(t)) out.push('no rule that misses it');
  return out;
}

// MEASURED 2026-12-08 on the spliced module (scripts/sov116-fill.mjs output):
// 17 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 17;
const QUOTED_FLOOR = 70;

describe('sov116 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 116, with all four bands on the ladder', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov116-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('after my departing shall grievous wolves', 'after my departing shall hungry wolves');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "the test comes after the two years are up."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God keeps the field. Satan breaks the tool.';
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
    expect(refs.slice(0, 2)).toEqual(['Acts 20:29', 'Acts 20:31']);
  });

  it('both ways: nothing on the anchor that a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].filter((r) => !refs.includes(r))).toEqual([]);
    expect(refs.filter((r) => !quoted.has(r))).toEqual([]);
  });

  it('no spine verse, nor Acts 20:30 or 20:32, is quoted by any earlier week of this course', () => {
    for (const m of SOVEREIGN_AI_MODULES.filter((x) => x.id !== ID)) {
      const all = stringsOf(m).join(' ');
      for (const r of ['(Acts 20:29)', '(Acts 20:30)', '(Acts 20:31)', '(Acts 20:32)']) expect(all, `${m.id} ${r}`).not.toContain(r);
    }
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Acts 20:29 and 20:31 are quoted before the first word about software', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(software|A\.I\.|computer|program|engineer(s|ing)?|code|app)\b/);
      expect(tech, `${p} teaches the tool`).toBeGreaterThan(0);
      expect(body.indexOf('(Acts 20:29)'), `${p}: Acts 20:29 stands before the tool`).toBeLessThan(tech);
      expect(body.indexOf('(Acts 20:31)'), `${p}: Acts 20:31 stands before the tool`).toBeLessThan(tech);
    }
  });

  it('every teaching place teaches the ask-first rule from the field knower: the yellow leaf, ask before advising, the farmer knows', () => {
    for (const p of TEACHING_PLACES) expect(askRuleFaults(place(MODULE, p)), p).toEqual([]);
  });

  it('every teaching place teaches the test after leaving: the helper goes, a new kind of mistake, no rule that foresaw it', () => {
    for (const p of TEACHING_PLACES) expect(afterLeavingFaults(place(MODULE, p)), p).toEqual([]);
  });

  it('PROVEN-TO-CATCH: a band that only praises experts is caught by both', () => {
    const thin = 'Experts are helpful, and engineers should listen to them.';
    expect(askRuleFaults(thin)).toEqual(['no yellow leaf', 'no ask-first rule', 'no field knower']);
    expect(afterLeavingFaults(thin)).toEqual(['no leaving', 'no new kind of mistake', 'no rule that misses it']);
  });

  it('every teaching place teaches what makes a tool yours: plain rules, review on a set day, the fix turned into a rule, and practice while the helper only watches', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} plain rules`).toMatch(/plain (words|language)/i);
      expect(t, `${p} set day`).toMatch(/(set|appointed) day|scheduled? review|review(s)? real/i);
      expect(t, `${p} fix becomes rule`).toMatch(/new rule/i);
      expect(t, `${p} practice`).toMatch(/(only watches|just watches|only observes|helper only watch)/i);
    }
  });

  it('every teaching place carries Paul at Miletus, the farmer, and the counsel drawn out', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(Acts 20:28)',
        '(Acts 20:29)',
        '(Acts 20:30)',
        '(Acts 20:31)',
        '(Acts 20:32)',
        '(Isaiah 28:24)',
        '(Isaiah 28:26)',
        '(Isaiah 28:29)',
        '(Proverbs 20:5)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('the neighbors are named, not re-taught: sitting where they sit (pm15), the handover runbook (spm10), the tool that forgets (week 20)', () => {
    expect(MODULE.lesson).toMatch(/The Project Management course already teaches sitting where the people sit/);
    expect(MODULE.lesson).toMatch(/The Software Project Management course teaches the handover runbook/);
    expect(MODULE.lesson).toMatch(/Week twenty of this course teaches the tool that forgets/);
    expect(MODULE.facilitator.howToRun).toMatch(/Do not re-teach sitting where the people sit/);
    expect(MODULE.facilitator.howToRun).toMatch(/Do not re-teach the handover runbook/);
    expect(SOVEREIGN_AI_MODULES.some((m) => /^sov20-/.test(m.id))).toBe(true);
  });

  it('THE BRIGHT LINE: every teaching place says every helper leaves, no tool keeps a field alone, and Hebrews 13:5', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/[Ee]very helper (leaves|departs)/);
      expect(t, p).toMatch(/no tool can keep a field/i);
      expect(t, p).toContain('(Hebrews 13:5)');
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

  it('no decision record is recited at a reader, no link, no sponsor, no vendor tool list, no endorsement', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/https?:|www\.|subscribe|Molmo|Transcribe|Qwen|Tax Checkup|Emergent|Pillowfort|Gentlr|Palantir|we recommend/i);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review and what is still open', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is still open`).toMatch(/still open|open questions|remains open/i);
    }
  });

  it('the foundation’s program is the newsletter’s report, and every teaching place says its figures were not checked by us', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/[Rr]eported by the newsletter|newsletter (says|reports)|news letter said|[Pp]er the newsletter/);
      expect(t, `${p} unverified`).toMatch(
        /(did not|not) (check|checked)[^.]{0,60}(numbers|figures|original|primary|by us|ourselves|them)|unverified by us|not checked by us/i
      );
    }
    expect(MODULE.lesson).toMatch(/forwarded source we read as a lead/);
    expect(MODULE.levels.senior).toMatch(/forwarded source read here as a lead/);
  });
});

// -----------------------------------------------------------------------------
// Our own house. If a fact below stops being true, edit the words in
// scripts/sov116-fill.mjs and run it with --rebuild so the page keeps telling
// the truth, in either direction (DR-0100).
// -----------------------------------------------------------------------------
describe('our own house: every claim the lesson makes is still true of the repository', () => {
  it('more than two thousand two hundred test files guard the app', () => {
    const n = readdirSync(join(REPO, 'app', 'src', '__tests__')).filter((f) => /\.test\.jsx?$/.test(f)).length;
    expect(n).toBeGreaterThan(2200);
    expect(MODULE.lesson).toContain('more than two thousand two hundred test files');
  });

  it('the adversary rule had no machine check, and the check found twelve shipped slips of one unlisted shape', () => {
    const gate = src('app/src/__tests__/adversary-is-never-capitalized.test.js');
    expect(gate).toMatch(/It had no machine check/);
    expect(gate).toMatch(/TWELVE live violations in shipped lesson content/);
    expect(gate).toMatch(/a sentence that happened to BEGIN with the term/);
    expect(MODULE.lesson).toMatch(/twelve live slips already shipped in lessons/);
  });

  it('the house rules say the helper loses its memory, and the rule file is loaded first', () => {
    const layer0 = src('CLAUDE.md');
    expect(layer0).toMatch(/purges its memory/);
    expect(layer0).toMatch(/loads first, every session/);
  });
});
