// @vitest-environment node
// =============================================================================
// sov109 — every quotation is the corpus verbatim, the Word frames the hour,
// the house is traced to its real files, the newsletter's figures stay its
// own, and the lesson is whole in every band (DR-1783)
// =============================================================================
// Sovereign A.I. week 109, "What meaneth then this bleating", is built from a
// security newsletter (after-action reviews, how little A.I. agent incident
// reports disclose, and false-flag attribution) that Darrell forwarded with one
// word, Lessons (thread 1a1e4ef014f9df7c). Built by scripts/sov109-fill.mjs,
// every verse filled from the KJV on disk.
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RATCHET THIS LESSON ADDED. The lesson tells the reader that only nineteen
// of thirty-seven written incidents in LESSONS-LEARNED.md record how long the
// trouble ran before anyone knew, and that a check now fails any NEW entry that
// omits its root cause or its detection delay. That check is below ("no new
// incident"). The eighteen older entries are not backfilled from memory: a
// delay nobody measured would be a guess (DR-0076).
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the A.I. ledger and
// the incident log is what those files say. It cannot prove the newsletter's
// disclosure figures (they sit behind a link and were not checked against the
// ledger they cite); the lesson calls them reported, and this file holds it to
// that. re-review: 2027-01-18.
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

const ID = 'sov109-what-meaneth-then-this-bleating';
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
  ['1 Samuel 15:14', 'What meaneth then this bleating of the sheep'],
  ['1 Kings 14:6', 'why feignest thou thyself to be another'],
];
const REVIEW = 're-review: 2027-01-18';

// MEASURED 2026-12-07 on the spliced module (scripts/sov109-fill.mjs output):
// 20 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 20;
const QUOTED_FLOOR = 100;

describe('sov109 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 109, with all four bands', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov109-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('What meaneth then this bleating of the sheep', 'What meaneth then this lowing of the sheep');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "only a small portion of a story is fully visible."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God sees the disguise. Satan wears it.';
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
    expect(refs.slice(0, 2)).toEqual(['1 Samuel 15:14', '1 Kings 14:6']);
  });

  it('both ways: nothing on the anchor that a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].filter((r) => !refs.includes(r))).toEqual([]);
    expect(refs.filter((r) => !quoted.has(r))).toEqual([]);
  });

  it('no spine verse is quoted by any earlier week of this course, and week 47 keeps Proverbs 24:30-32', () => {
    for (const m of SOVEREIGN_AI_MODULES.filter((x) => x.id !== ID)) {
      const all = JSON.stringify(m);
      for (const r of ['(1 Samuel 15:14)', '(1 Kings 14:6)', '(1 Kings 14:2)', '(Psalms 32:3)', '(Leviticus 5:5)', '(2 Samuel 14:19)']) {
        expect(all.includes(r), `${m.id} already quotes ${r}`).toBe(false);
      }
    }
    expect(MODULE.anchor.ref).not.toMatch(/Proverbs 24:3[0-4]/);
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place 1 Samuel 15:14 is quoted before the first word about computers', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      // The framing phrase that opens the adult section is not a word about machines.
      const body = t.slice(at).replace('Before there was a computer', 'Before there was a xxxxxxxx');
      const tech = body.search(/\b(computers?|postmortem|software|A\.I\.|systems?|incidents?)\b/);
      expect(tech, `${p} teaches the machinery`).toBeGreaterThan(0);
      expect(body.indexOf('(1 Samuel 15:14)'), `${p}: the Word stands before the machines`).toBeLessThan(tech);
      expect(body.indexOf('(1 Kings 14:6)'), `${p}: Shiloh stands before the machines too`).toBeLessThan(tech);
    }
  });

  it('every teaching place carries the three debts, blameless-not-nameless, the false flag and the voice', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} all of it`).toMatch(/all of it|whole (account|of it|thing|truth)|completeness/i);
      expect(t, `${p} the exact thing`).toMatch(/exact (thing|model|cause)|exactness|particular wrong/i);
      expect(t, `${p} in time`).toMatch(/seventy days|soon|promptness|on time|in time/i);
      expect(t, `${p} no scapegoat`).toMatch(/scapegoat|blam(e|ing)/i);
      expect(t, `${p} a disguise`).toMatch(/costume|disguise|pretend/i);
      expect(t, `${p} a faked voice`).toMatch(/(fake|computer|machine-made|synthetic) voice/i);
    }
  });

  it('every teaching place carries Gilgal, Shiloh, the silence, the exact thing, the neighbor, the borrowed words and the covering', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(1 Samuel 15:13)',
        '(1 Samuel 15:14)',
        '(1 Samuel 15:15)',
        '(1 Kings 14:2)',
        '(1 Kings 14:4)',
        '(1 Kings 14:5)',
        '(1 Kings 14:6)',
        '(Psalms 32:3)',
        '(Psalms 32:5)',
        '(Leviticus 5:5)',
        '(Ephesians 4:25)',
        '(2 Samuel 14:19)',
        '(Psalms 32:1)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('week 47 is named as where the look back itself is taught, and the neighbors are declared in the lesson', () => {
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/week forty-seven/i);
    expect(MODULE.lesson).toMatch(/week sixty-two/);
    expect(MODULE.lesson).toMatch(/weeks thirty and fifty-four/);
    expect(MODULE.lesson).toMatch(/week ninety-two/);
    expect(MODULE.lesson).toMatch(/Living Lessons course already has a lesson on the bleating of the sheep/);
  });

  it('THE BRIGHT LINE: every teaching place says a report repairs a system and only Yahweh covers', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Only Yahweh covers|belongs to Yahweh alone/);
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

  it('no decision record is recited at a reader, no link, no sponsor, and no person from the newsletter is named', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/https?:|www\.|subscribe|sponsor/i);
      expect(s).not.toMatch(/Pitney|Coveware|Manifold|Thales|RunSafe|APCO|Downdetector/);
    }
  });

  it('the newsletter items left to other lessons stay out: the outage count, high availability, certifications', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).not.toMatch(/five nines|99\.999|seventy-four countries|certification/i);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review and what is not verified', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is not verified`).toMatch(/still open|remains open|did not check|not checked|have not checked|not verified/i);
    }
  });

  it('the disclosure figures are introduced as the newsletter’s report, never as measured', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      expect(place(MODULE, p), p).toMatch(/[Aa]s the newsletter reports it|As reported|newsletter reports figures/);
    }
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const i = t.search(/seventy days/);
      expect(i, `${p} names the seventy days`).toBeGreaterThan(0);
      expect(t, `${p} says we did not check the figures`).toMatch(/did not check|have not checked|not examined by us|as reported,? (and )?not (as )?measured/i);
    }
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the A.I. ledger or the incident
// log changed: edit the words in scripts/sov109-fill.mjs and run it with
// --rebuild so the page keeps telling the truth, in either direction (DR-0100).
// -----------------------------------------------------------------------------
function incidents() {
  const t = src('docs/00-foundations/_root/LESSONS-LEARNED.md');
  const log = t.slice(t.indexOf('## Incident Log'));
  return log
    .split(/\n(?=### 20)/)
    .slice(1)
    .map((body) => ({ date: body.slice(4, 14), body }));
}

/** Entries dated after this lesson that omit a root cause or a detection delay. */
function newIncidentFaults(list) {
  const out = [];
  for (const x of list.filter((e) => e.date > '2026-12-07')) {
    if (!/\*\*Root cause/.test(x.body)) out.push(`${x.date} names no root cause`);
    if (!/\*\*Detection delay/.test(x.body)) out.push(`${x.date} records no detection delay`);
  }
  return out;
}

describe('our own house: every claim the lesson makes is still true of the repository', () => {
  it('the A.I. ledger: a model on every line; more than 300 exact and the rest marked unrecorded with a written reason', () => {
    const j = JSON.parse(src('app/src/lib/ai-usage-ledger.json'));
    const entries = j.entries;
    // MEASURED 2026-12-07: 414 entries before this lesson's own line, 320
    // exact, 94 unrecorded. The ledger only grows, so the floors are pinned.
    expect(entries.length).toBeGreaterThanOrEqual(414);
    expect(entries.every((e) => typeof e.model === 'string' && e.model.trim())).toBe(true);
    const unrecorded = entries.filter((e) => e.model === 'unrecorded').length;
    expect(entries.length - unrecorded).toBeGreaterThanOrEqual(320);
    // 94 when built, 95 after DR-1789 (#3043), 107 after #3038 (2026-12-08):
    // sibling sessions add honest unrecorded lines, so the page never counts
    // them. It says the rest say unrecorded, with the reason; this pins that
    // the reason is written on the ledger, and that no line is left blank.
    expect(unrecorded).toBeGreaterThan(0);
    expect(String(j.models.unrecorded && j.models.unrecorded.note).length).toBeGreaterThan(40);
    expect(String(j.models.unrecorded && j.models.unrecorded.note)).toMatch(/not on this record/);
    expect(MODULE.lesson).toMatch(/It holds more than four hundred lines, and every one has a model written on it/);
    expect(MODULE.lesson).toMatch(/More than three hundred name the exact model and version/);
    expect(MODULE.lesson).toMatch(/The rest say unrecorded, with the reason written down/);
  });

  it('the house rule that A.I. commits carry a line naming the helper is still written in Layer 0', () => {
    expect(src('CLAUDE.md')).toMatch(/commits DO carry the Claude trailer/);
    expect(MODULE.lesson).toMatch(/every change an A\.I\. helper commits carries a line naming the helper/);
  });

  it('the incident log: thirty-seven entries, thirty-four naming a root cause, nineteen a detection delay (measured 2026-12-07)', () => {
    const all = incidents();
    const old = all.filter((x) => x.date <= '2026-12-07');
    expect(old.length).toBe(37);
    expect(old.filter((x) => /\*\*Root cause/.test(x.body)).length).toBe(34);
    expect(old.filter((x) => /\*\*Detection delay/.test(x.body)).length).toBe(19);
    expect(MODULE.lesson).toMatch(/There are thirty-seven\. Thirty-four name a root cause\. But only nineteen/);
  });

  it('THE RATCHET: no new incident may be written without its root cause and its detection delay', () => {
    expect(newIncidentFaults(incidents())).toEqual([]);
    expect(MODULE.lesson).toMatch(/a check fails if a new incident is written without its root cause or its delay/);
  });

  it('PROVEN-TO-CATCH: the ratchet fails a planted new entry with no delay, and passes an old one', () => {
    const planted = '### 2026-12-08 — A planted entry\n\n**Root cause(s):** a planted cause.\n';
    const older = '### 2026-12-01 — An older entry with no fields\n';
    expect(newIncidentFaults([{ date: planted.slice(4, 14), body: planted }])).toEqual(['2026-12-08 records no detection delay']);
    expect(newIncidentFaults([{ date: older.slice(4, 14), body: older }])).toEqual([]);
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, and measures before it splices', () => {
    const g = src('scripts/sov109-fill.mjs');
    expect(g).toMatch(/1a1e4ef014f9df7c/);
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
    // MEASURED 2026-12-07 by scripts/sov109-fill.mjs: adult 2,197 prose words;
    // child 0.513 / youth 0.620 / teen 0.628 / senior 0.672; grades 1.40 <
    // 3.77 < 4.94 < 8.75. Pinned with tolerance.
    expect(words(MODULE.lesson)).toBeGreaterThanOrEqual(2000);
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
