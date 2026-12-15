// @vitest-environment node
// =============================================================================
// sov121 — every quotation is the corpus verbatim, the Word frames the hour,
// the policy is taught as its own page says, the call for law is carried as
// reported, the honest limit is stated, the house is traced to its real files,
// and the lesson is whole in every band (DR-1865)
// =============================================================================
// Sovereign A.I. week 121, "A battlement for thy roof", is built from an A.I.
// newsletter Darrell forwarded under the word Lessons (Gmail thread
// 1a25aed881b833d1): a model maker writing a code-breaking ban into its own
// usage policy, and a software company asking Congress for a law. Built by
// scripts/sov121-fill.mjs, every verse filled from the KJV on disk, written as
// its own file under app/src/lib/sovereign-ai-lessons/ (DR-1830).
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the household's
// message keys and its automation brakes is what those files say. It cannot
// prove the policy page's text (read on 2026-12-14, a fact about that day), nor
// the software company's proposals (reported; its own page was unreachable
// from the sandbox), nor whether any law will pass; that is the re-review.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov121-a-battlement-for-thy-roof.js';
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

const ID = 'sov121-a-battlement-for-thy-roof';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const REPO = join(process.cwd(), '..');
const src = (rel) => {
  const p = join(REPO, rel);
  return existsSync(p) ? readFileSync(p, 'utf8') : '';
};
const clone = () => JSON.parse(JSON.stringify(MODULE));

const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const TEACHING_PLACES = ['lesson', 'child', 'youth', 'teen', 'senior'];
const OLDER = ['lesson', 'youth', 'teen', 'senior'];
const place = (M, p) => (['child', 'youth', 'teen', 'senior'].includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Deuteronomy 22:8', 'thou shalt make a battlement for thy roof'],
  ['Exodus 21:34', 'The owner of the pit shall make it good'],
  ['Deuteronomy 1:17', 'ye shall hear the small as well as the great'],
  ['Exodus 23:8', 'the gift blindeth the wise'],
  ['Proverbs 21:31', 'safety is of the LORD'],
];
const REVIEW = 're-review: 2027-01-15';
const TECH = /\b(computers?|A\.I\.|encryption|cryptography|crypto|internet|software)\b/;

// MEASURED 2026-12-14 on the written module (scripts/sov121-fill.mjs output):
// 19 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 19;
const QUOTED_FLOOR = 90;

describe('sov121 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 121, its day, and the in-flight hold of 114..120', () => {
    expect(WEEK_FILE.ORDER).toBe(121);
    expect(WEEK_FILE.ADDED).toBe('2026-12-14');
    expect(WEEK_FILE.HELD).toEqual([114, 115, 116, 117, 118, 119, 120]);
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 121, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov121-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('thou shalt make a battlement for thy roof', 'thou shalt make a railing for thy roof');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the policy or the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The page said "Do Not Develop Cryptographic Attacks."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God builds the wall. Satan climbs it.';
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

  it(`the anchor carries exactly ${ANCHOR_COUNT} references, each resolving in the corpus, opening on the battlement`, () => {
    expect(refs.length).toBe(ANCHOR_COUNT);
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs[0]).toBe('Deuteronomy 22:8');
  });

  it('both ways: nothing on the anchor that a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].filter((r) => !refs.includes(r))).toEqual([]);
    expect(refs.filter((r) => !quoted.has(r))).toEqual([]);
  });

  it('the battlement is the anchor of no earlier week of this course', () => {
    const earlier = SOVEREIGN_AI_MODULES.filter((m) => m.id !== ID).map((m) =>
      String((m.anchor && m.anchor.ref) || '')
        .split(';')[0]
        .trim()
    );
    expect(earlier).not.toContain('Deuteronomy 22:8');
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Deuteronomy 22:8 and Exodus 21:34 are quoted before the first word about the machines', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(TECH);
      expect(tech, `${p} teaches the machine`).toBeGreaterThan(0);
      expect(body.indexOf('(Deuteronomy 22:8)'), `${p}: the battlement stands before the machines`).toBeLessThan(tech);
      expect(body.indexOf('(Exodus 21:34)'), `${p}: the open pit stands before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place teaches what the policy forbids, what it allows, and that it writes no pass for experts', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} forbids`).toMatch(/new (or (improved|better) )?(ways|methods|attacks)/i);
      expect(t, `${p} allows learning`).toMatch(/learn/i);
      expect(t, `${p} no pass`).toMatch(/no (special pass|exception|carve-out)|grants no exception|do not get a pass/i);
    }
  });

  it('every teaching place discloses that the maker named helped write the lesson', () => {
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/helped write this lesson|assisted in writing this lesson/);
  });

  it('every teaching place carries the call for law as reported, never as the research errand (DR-1689)', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} a law`).toMatch(/\blaw\b/);
      expect(t, `${p} reported`).toMatch(/reported|news (told|outlets)|what the news told/i);
      expect(t, `${p} no research errand`).not.toMatch(/could not (open|be reached)|would not (load|open)|not read at the source|from here/i);
    }
  });

  it('every teaching place carries the judge who hears the small, the gift, and many counselors', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const r of ['(Deuteronomy 1:16)', '(Deuteronomy 1:17)', '(Exodus 23:8)', '(Proverbs 29:4)', '(Proverbs 11:14)']) expect(t, `${p} ${r}`).toContain(r);
    }
  });

  it('every teaching place states the honest limit, and answers it with Nehemiah 4:9 and Proverbs 21:31', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} the limit`).toMatch(/Neither (step|move|measure) (stops|will stop) every attacker|NO WALL STOPS EVERYBODY/);
      expect(t, `${p} pray and watch`).toContain('(Nehemiah 4:9)');
      expect(t, `${p} safety`).toContain('(Proverbs 21:31)');
    }
  });

  it('the earlier weeks are NAMED, not re-taught: one hundred thirteen for the scare, nineteen for the servant under authority', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/week one hundred thirteen/i);
      expect(place(MODULE, p), p).toMatch(/week nineteen/i);
    }
  });

  it('THE BRIGHT LINE: the fence is a duty, and safety rests on Yahweh', () => {
    for (const p of TEACHING_PLACES)
      expect(place(MODULE, p), p).toMatch(/real safety comes from Yahweh|safety rests on Yahweh|rests on Yahweh|it rests on Yahweh/);
    expect(MODULE.lesson).toMatch(/A fence is a duty, not a savior/);
  });

  it('Jesus is confessed as the Lamb of Yahweh in every teaching place, and the Eternal Son in the lesson and the older bands', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Lamb of Yahweh/);
      expect(place(MODULE, p), p).toContain('(John 1:29)');
      expect(place(MODULE, p), p).toContain('(Colossians 1:17)');
    }
    for (const p of OLDER) expect(place(MODULE, p), p).toMatch(/Eternal Son/);
  });

  it('no decision record is recited, no link is printed, and the newsletter’s other stories are left out', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/https?:|www\.|\.com\b/i);
      expect(s).not.toMatch(/Nvidia|Nano Banana|Canva|dwarf planet|DoorDash|Grok|OpenRouter/);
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

  it('what checking changed is carried: the page never names post-quantum', () => {
    for (const p of OLDER)
      expect(place(MODULE, p), p).toMatch(
        /(never|not|nowhere) (names?|name|say)s? (post-quantum|the newer quantum|quantum)|does not name (them|the newer)|does not say that|page does not/i
      );
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), `${p} Proverbs 18:17`).toContain('(Proverbs 18:17)');
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the records changed: edit the
// words in scripts/sov121-fill.mjs and run it with --rebuild so the page keeps
// telling the truth, in either direction (DR-0100).
// -----------------------------------------------------------------------------
describe('our own house: every claim the lesson makes is still true of the repository', () => {
  it('the direct-message keys are still classical: ECDH P-256 agreement and AES-256-GCM, no post-quantum algorithm', () => {
    const s = src('app/src/lib/dm-encryption.js');
    expect(s).toMatch(/name: 'ECDH', namedCurve: 'P-256'/);
    expect(s).toMatch(/name: 'AES-GCM', length: 256/);
    expect(s).not.toMatch(/ML-KEM|Kyber|post-quantum/i);
  });

  it('the date to plan the move is already set in the record that found them', () => {
    const dir = join(REPO, 'docs/decisions');
    const f = readdirSync(dir).find((n) => n.startsWith('DR-1798-'));
    expect(f).toBeTruthy();
    expect(readFileSync(join(dir, f), 'utf8')).toMatch(/re-review: 2027-01-15/);
  });

  it('the house fences its own automation with a written budget and lock', () => {
    const c = src('CLAUDE.md');
    expect(c).toMatch(/## Autonomous Automation Requires Three Brakes/);
    expect(c).toMatch(/\*\*A budget\*\*/);
    expect(c).toMatch(/\*\*A concurrency lock\*\*/);
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, measures before it writes, and writes its own file', () => {
    const g = src('scripts/sov121-fill.mjs');
    expect(g).toMatch(/1a25aed881b833d1/);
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
    // MEASURED 2026-12-15 by scripts/sov121-fill.mjs: adult 1,809 prose words;
    // child 0.510 / youth 0.617 / teen 0.699 / senior 0.847; grades 2.70 <
    // 3.67 < 4.60 < 9.51; worst overlap 0.122. Pinned with tolerance.
    expect(words(MODULE.lesson)).toBeGreaterThanOrEqual(1700);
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
