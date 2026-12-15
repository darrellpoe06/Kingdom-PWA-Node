// @vitest-environment node
// =============================================================================
// sov120 — every quotation is the corpus verbatim, the Word frames the hour,
// the developer's speeds stay his report, what checking changed is carried in
// every band, the house is traced to its real files, and the lesson is whole in
// every band (DR-1842)
// =============================================================================
// Sovereign A.I. week 120, "The word is very nigh unto thee", is built from a
// video link Darrell sent through the Research page (row
// c671009b-04ee-4482-b5ef-921cb7f50d67) about Betelgeuse, an experimental
// llama.cpp fork that pages mixture-of-experts weights in from an NVMe drive.
// Built by scripts/sov120-fill.mjs, every verse filled from the KJV on disk,
// written as its own file under app/src/lib/sovereign-ai-lessons/ (DR-1830).
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the household card,
// the deferred purchase and the voice studio's lock is what those files say. It
// cannot prove the makers' published figures (read from their own pages on
// 2026-12-09, a fact about that day), nor the developer's reported speeds, nor
// whether paging would help our own card; that last is the re-review.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov120-the-word-is-very-nigh-unto-thee.js';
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

const ID = 'sov120-the-word-is-very-nigh-unto-thee';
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
  ['Deuteronomy 30:14', 'the word is very nigh unto thee'],
  ['Genesis 41:48', 'laid up the food in the cities'],
  ['Isaiah 28:20', 'the bed is shorter than that a man can stretch himself on it'],
];
const REVIEW = 're-review: 2027-01-20';

// MEASURED 2026-12-09 on the written module (scripts/sov120-fill.mjs output):
// 22 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 22;
const QUOTED_FLOOR = 90;

describe('sov120 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 120, its day, and the in-flight hold of 112..119', () => {
    expect(WEEK_FILE.ORDER).toBe(120);
    expect(WEEK_FILE.ADDED).toBe('2026-12-09');
    expect(WEEK_FILE.HELD).toEqual([112, 113, 114, 115, 116, 117, 118, 119]);
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 120, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov120-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('the word is very nigh unto thee', 'the word is very near unto thee');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the video quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The video said "the SSD is replacing your GPU."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God keeps it near. Satan scatters it.';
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

  it(`the anchor carries exactly ${ANCHOR_COUNT} references, each resolving in the corpus, opening on the near Word`, () => {
    expect(refs.length).toBe(ANCHOR_COUNT);
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs.slice(0, 2)).toEqual(['Deuteronomy 30:14', 'Genesis 41:48']);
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
    expect(earlier).not.toContain('Deuteronomy 30:14');
    expect(earlier).not.toContain('Genesis 41:48');
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Deuteronomy 30:14 and Genesis 41:48 are quoted before the first word about computers', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(computer|graphics card|A\.I\.|software|llama\.cpp|Betelgeuse|machine)s?\b/);
      expect(tech, `${p} teaches the machine`).toBeGreaterThan(0);
      expect(body.indexOf('(Deuteronomy 30:14)'), `${p}: the near Word stands before the machines`).toBeLessThan(tech);
      expect(body.indexOf('(Genesis 41:48)'), `${p}: Joseph's cities stand before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place teaches the three tiers, the victim cache or nearby shelf, and that nothing was thrown away', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} three places`).toMatch(/three (places|tiers)/i);
      expect(t, `${p} the middle tier`).toMatch(/victim cache|shelf nearby/i);
      expect(t, `${p} nothing lost`).toMatch(/nothing (was )?(thrown away|pruned|deleted|discarded)|Nothing is thrown away|Nor was anything discarded/i);
    }
  });

  it('every teaching place carries the catch: a context of about a page, and paging does not fix it', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} a page`).toMatch(/(about|one|a) page|scarcely a page/i);
      expect(t, `${p} the short bed`).toContain('(Isaiah 28:20)');
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      expect(place(MODULE, p), p).toMatch(/512/);
      expect(place(MODULE, p), `${p} paging does not fix the memory`).toMatch(
        /does not fix|did not fix|does nothing|does not solve|leaves the second untouched/i
      );
    }
  });

  it('every teaching place carries what checking changed: the speed is the builder’s, and the version is out of date', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} the builder's number`).toMatch(/builder's own number|builder's numbers|developer's (numbers|claims|figures|report)/i);
      expect(t, `${p} deprecated`).toMatch(/deprecated|out of date/i);
      expect(t, `${p} Proverbs 18:17`).toContain('(Proverbs 18:17)');
      expect(t, `${p} Isaiah 40:8`).toContain('(Isaiah 40:8)');
    }
  });

  it('every teaching place carries the landmark and the lock', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} Proverbs 22:28`).toContain('(Proverbs 22:28)');
      expect(t, `${p} the lock`).toMatch(/lock|authentication/i);
    }
  });

  it('the mixture of experts is NAMED with week eighty-four, not re-taught', () => {
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/week eighty-four/);
  });

  it('THE BRIGHT LINE: every teaching place says the Word is kept nearer than any store', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/THE (BRIGHT LINE|MOST IMPORTANT PART)/);
      expect(t.split('(Deuteronomy 30:14)').length - 1, `${p} returns to the near Word`).toBeGreaterThanOrEqual(2);
    }
  });

  it('Jesus is confessed as the Lamb of Yahweh in every teaching place, and the Eternal Son in the lesson and the older bands', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Lamb of Yahweh/);
      expect(place(MODULE, p), p).toContain('(John 1:29)');
      expect(place(MODULE, p), p).toContain('(Colossians 1:17)');
      expect(place(MODULE, p), p).toContain('(Hebrews 13:8)');
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/Eternal Son/);
  });

  it('nothing tells a reader to install it, no decision record is recited, and no link is printed', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) expect(s).not.toMatch(/https?:|www\.|youtu|huggingface\.co|github\.com/i);
    for (const p of TEACHING_PLACES)
      expect(place(MODULE, p), p).toMatch(/not (installing|putting|install)|installs nothing|nothing is installed|Nothing here installs/i);
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review and what is still open', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is still open`).toMatch(/still open|remains an open question/i);
    }
  });

  it('the established figures are carried in the adult lesson and the older bands', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      const t = place(MODULE, p);
      for (const n of ['125 billion|125B|125-billion', '24,576', '68']) expect(t, `${p} ${n}`).toMatch(new RegExp(n));
    }
    for (const p of ['lesson', 'teen', 'senior']) {
      for (const n of ['262,144', '22.03', '16.80', '68.05']) expect(place(MODULE, p), `${p} ${n}`).toContain(n);
    }
  });

  it('the captions are called a machine’s hearing, never quoted as the speaker', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      expect(place(MODULE, p), p).toMatch(/machine's hearing|Machine transcription/);
    }
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the records changed: edit the
// words in scripts/sov120-fill.mjs and run it with --rebuild so the page keeps
// telling the truth, in either direction (DR-0100).
// -----------------------------------------------------------------------------
describe('our own house: every claim the lesson makes is still true of the repository', () => {
  it('the household card is an RTX 4070 with 12 GB', () => {
    expect(src('docs/decisions/DR-0053-cuda-box-decoupled-from-r4-no-purchase-yet.md')).toMatch(/RTX 4070 \(12 GB\)/);
  });

  it('a GPU purchase was deferred until workload data proves VRAM is binding', () => {
    expect(src('docs/decisions/DR-0053-cuda-box-decoupled-from-r4-no-purchase-yet.md')).toMatch(
      /GPU purchase deferred until workload data proves VRAM binding/
    );
  });

  it('the voice studio has no auth of its own, and its public road is gated on the family bearer', () => {
    const s = src('infra/nas-loops/services.json');
    expect(s).toMatch(/the studio has no auth of its own on a PUBLIC route -- it gates \/speak on the family bridge bearer/);
  });
});

describe('provenance: the generator', () => {
  it('names the row, fills every verse from the KJV on disk, measures before it writes, and writes its own file', () => {
    const g = src('scripts/sov120-fill.mjs');
    expect(g).toMatch(/c671009b-04ee-4482-b5ef-921cb7f50d67/);
    expect(g).toMatch(/import \{ kjvText \} from '\.\/lib\/kjv\.mjs'/);
    expect(g).toMatch(/return `"\$\{t\}" \(\$\{r\}\)`/);
    expect(g.indexOf('fourBandFaults(filled)')).toBeGreaterThan(0);
    expect(g.indexOf('fourBandFaults(filled)')).toBeLessThan(g.indexOf('writeSovLessonFile({'));
    expect(g).not.toMatch(/writeFileSync\(CATALOG/);
  });
});

describe('the four bands, measured on this tree', () => {
  it('passes the house four-band ladder with no faults', () => {
    expect(fourBandFaults(MODULE)).toEqual([]);
  });

  it('the measurements are what the record says they are', () => {
    // MEASURED 2026-12-09 by scripts/sov120-fill.mjs: adult 1,783 prose words;
    // child 0.527 / youth 0.666 / teen 0.730 / senior 0.994; grades 1.98 <
    // 4.24 < 5.43 < 8.71; worst overlap 0.093. Pinned with tolerance.
    expect(words(MODULE.lesson)).toBeGreaterThanOrEqual(1650);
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
