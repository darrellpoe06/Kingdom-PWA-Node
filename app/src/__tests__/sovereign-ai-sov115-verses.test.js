// @vitest-environment node
// =============================================================================
// sov115 — every quotation is the corpus verbatim, the Word frames the hour,
// the newsletter's counsel stays the newsletter's, the house is traced to its
// real files, and the lesson is whole in every band (DR-1802)
// =============================================================================
// Sovereign A.I. week 115, "Every man unto his own house", is built from a
// system design newsletter post on Git branching that Darrell forwarded with
// one word, Lesson (thread 1a250720e00b0154). One teaching: the cost of a
// branch kept apart too long, the semantic conflict that merges cleanly and
// still breaks, integrating small and often, the shared line kept fit to ship,
// and fixing upstream first. Built by scripts/sov115-fill.mjs, every verse
// filled from the KJV on disk.
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the house's merge
// machinery is still true of its files. The six-file trial merge was measured
// once, against one branch, on 2026-12-08; it is recorded in the generator and
// the record, not re-run here, because the branch it ran against will land.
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

const ID = 'sov115-every-man-unto-his-own-house';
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
  ['Haggai 1:4', 'this house lie waste'],
  ['Haggai 1:9', 'ye run every man unto his own house'],
];
const REVIEW = 're-review: 2027-01-15';

// The semantic conflict must be taught as what it is: a merge with no warning
// that still breaks. A band that says only "conflicts happen" has not taught it.
function semanticFaults(t) {
  const out = [];
  if (!/renam/i.test(t)) out.push('no rename');
  if (!/old name|still adds to score|says Max|former name/i.test(t)) out.push('no call to the old name');
  if (!/(merges?|fit)[^.]{0,60}(clean|no warning|without (a word|complaint)|just fine|nothing is wrong|happily|both)/i.test(t)) out.push('no clean merge');
  if (!/(build|app|work|story)[^.]{0,30}(fails|breaks|mixed up|does nothing)|still breaks/i.test(t)) out.push('no break');
  return out;
}

// MEASURED 2026-12-08 on the spliced module (scripts/sov115-fill.mjs output):
// 14 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 14;
const QUOTED_FLOOR = 60;

describe('sov115 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 115, with all four bands on the ladder', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov115-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('ye run every man unto his own house', 'ye run every man unto his own field');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "Creating a Git branch is easy."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God keeps the line. Satan splits the team.';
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
    expect(refs.slice(0, 2)).toEqual(['Haggai 1:4', 'Haggai 1:9']);
  });

  it('both ways: nothing on the anchor that a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].filter((r) => !refs.includes(r))).toEqual([]);
    expect(refs.filter((r) => !quoted.has(r))).toEqual([]);
  });

  it('neither spine verse is quoted by any earlier week of this course', () => {
    for (const m of SOVEREIGN_AI_MODULES.filter((x) => x.id !== ID)) {
      const all = stringsOf(m).join(' ');
      expect(all, m.id).not.toContain('(Haggai 1:4)');
      expect(all, m.id).not.toContain('(Haggai 1:9)');
    }
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Haggai 1:4 and 1:9 are quoted before the first word about code', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(Git|branch(es)?|merge[sd]?|code|software|app)\b/i);
      expect(tech, `${p} teaches the code`).toBeGreaterThan(0);
      expect(body.indexOf('(Haggai 1:4)'), `${p}: Haggai 1:4 stands before the code`).toBeLessThan(tech);
      expect(body.indexOf('(Haggai 1:9)'), `${p}: Haggai 1:9 stands before the code`).toBeLessThan(tech);
    }
  });

  it('every teaching place teaches the semantic conflict whole: a rename, a call to the old name, a clean merge, a break', () => {
    for (const p of TEACHING_PLACES) expect(semanticFaults(place(MODULE, p)), p).toEqual([]);
  });

  it('PROVEN-TO-CATCH: a band that says only that conflicts happen is caught', () => {
    expect(semanticFaults('Sometimes two people change the same file and Git asks you to choose.')).toEqual([
      'no rename',
      'no call to the old name',
      'no clean merge',
      'no break',
    ]);
  });

  it('every teaching place teaches all five habits: come home often, say what changed, test the whole, keep the line ready, fix upstream', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} often`).toMatch(
        /(small and often|return often|come back often|bring (your|it|them)[^.]{0,30}(often|daily|home often)|at least (daily|once a day))/i
      );
      expect(t, `${p} say what changed`).toMatch(/(say|tell|declare)[^.]{0,40}(rename|changed|what (you|we) (have )?changed)/i);
      expect(t, `${p} test the whole`).toMatch(/(merged (whole|code|result|work)|whole (book|suite|app|thing))/i);
      expect(t, `${p} line ready`).toMatch(/(fit to (ship|release)|ready to (ship|hang)|shippable|fit for use|always (deployable|be ready))/i);
      expect(t, `${p} upstream`).toMatch(/upstream|big (one|quilt) first|main (line )?first|main first/i);
    }
  });

  it('every teaching place carries Haggai, Paul and the order Jesus gave', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of ['(Haggai 1:4)', '(Haggai 1:9)', '(Haggai 1:5)', '(Haggai 1:14)', '(Haggai 1:8)', '(1 Corinthians 1:10)', '(Matthew 5:24)']) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('week twenty-five is named, not re-taught: no teaching place explains feature flags', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} names week 25`).toMatch(/[Ww]eek (twenty-five|25)|twenty-fifth week/);
      expect(t, p).not.toMatch(/feature flags? (keeps?|lets?|turns?)/i);
    }
  });

  it('THE BRIGHT LINE: every teaching place says no tool makes people of one mind', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/(cannot|can not|can't) (make|prove)[^.]{0,40}(one mind|agree|one in heart)|no tool can make/i);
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

  it('no decision record is recited at a reader, no link, no sponsor, no byline', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/https?:|www\.|subscribe|sponsor block is|Retool|ByteByteGo|Level Up/i);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review and what is still open', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is still open`).toMatch(/still open|open questions|still need a (person|hand)|still wait/i);
    }
  });

  it('the branching methods are introduced as the newsletter’s report, not as our measurement', () => {
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/[Rr]eported by the newsletter|newsletter/);
    expect(MODULE.lesson).toMatch(/forwarded source we read as a lead/);
    expect(MODULE.levels.senior).toMatch(/forwarded source read here as a lead/);
  });
});

// -----------------------------------------------------------------------------
// Our own house. If a fact below stops being true, edit the words in
// scripts/sov115-fill.mjs and run it with --rebuild so the page keeps telling
// the truth, in either direction (DR-0100).
// -----------------------------------------------------------------------------
describe('our own house: every claim the lesson makes is still true of the repository', () => {
  const resolver = src('scripts/resolve-ledger-conflicts.mjs');

  it('the discovery index, once one line of millions of characters, now keeps one lesson to a line, and the lesson says both', () => {
    const idx = src('app/src/lib/learn-discover-index.json');
    expect(idx.trimEnd().split('\n').length).toBeGreaterThan(1000);
    expect(MODULE.lesson).toContain('was generated from every lesson and stored as one single line of about 2.7 million characters');
    expect(MODULE.lesson).toContain('The index now keeps one lesson to a line');
  });

  it('the resolver settles the decision index, the file budgets and the discovery index, dropping a branch’s copy of the index rather than picking a side', () => {
    expect(resolver).toMatch(/export const RESOLVED_FILES = \[\.\.\.LEDGER_FILES, USAGE_LEDGER, WORKFLOW_BUDGET, FILE_BUDGETS, LEARN_DISCOVER_INDEX\]/);
    expect(resolver).toMatch(/LEDGER_INDEX = 'docs\/decisions\/INDEX\.md'/);
    expect(resolver).toMatch(/their copy is dropped, never merged/); // since DR-1889 the index is not committed at all
  });

  it('this week is a file of its own, as the lesson says, and is not spliced into the class file (when this fails, the lesson must say so)', () => {
    expect(existsSync(join(REPO, 'app', 'src', 'lib', 'sovereign-ai-lessons', `${ID}.js`))).toBe(true);
    expect(src('app/src/lib/sovereign-ai-class.js')).not.toContain(ID);
    expect(MODULE.lesson).toContain('This very lesson was moved into a file of its own');
    for (const band of ['child', 'youth', 'teen', 'senior']) {
      expect(MODULE.levels[band], band).not.toMatch(/three (still|now)|other three|eleven others/);
    }
  });

  it('a standing job merges main into live branches, and the course holds the weeks still in flight', () => {
    expect(src('.github/workflows/keep-prs-current.yml')).toMatch(/resolve-ledger-conflicts/);
    expect(src('app/src/__tests__/sovereign-ai-class.test.js')).toMatch(/const HELD_IN_FLIGHT = \[/);
  });

  it('the earlier record of the two green lesson PRs losing CI rounds to the index still stands', () => {
    const dir = join(REPO, 'docs', 'decisions');
    const dr = readdirSync(dir).find((n) => n.startsWith('DR-1770-'));
    expect(dr).toBeTruthy();
    expect(resolver).toMatch(/each lost several CI\s*\n?\s*\*?\s*rounds of about two hours/);
  });
});
