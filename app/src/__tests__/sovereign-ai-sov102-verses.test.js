// @vitest-environment node
// =============================================================================
// sov102 — every quotation is the corpus verbatim, the Word frames the hour,
// the earlier lesson on the same story is named and not repeated, the reports
// stay reported, and the house is traced to its real files (DR-1739)
// =============================================================================
// Sovereign A.I. week 102, "He shall not be afraid of evil tidings", is built
// from an IT Brew issue Darrell forwarded with one word, Lessons (thread
// 1a182d6b6a581622). Built by scripts/sov102-fill.mjs, every verse filled from
// the KJV on disk.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the repository is
// what the repository holds. It cannot prove the newsletter's details against
// the project's own advisories, nor what is packed inside an image someone
// else built, the home server's management pages or the router; those are the
// re-review.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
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

const ID = 'sov102-he-shall-not-be-afraid-of-evil-tidings';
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
  ['Psalms 112:7', 'He shall not be afraid of evil tidings'],
  ['Isaiah 8:12', 'neither fear ye their fear'],
];
const REVIEW = 're-review: 2026-12-15';

// MEASURED 2026-12-01 on the spliced module (scripts/sov102-fill.mjs output):
// 18 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 18;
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
    L.lesson = L.lesson.replace('He shall not be afraid of evil tidings', 'He shall not be afraid of bad tidings');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "There is no need to panic, though!"';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God patches the server. Satan reads its memory.';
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
    expect(refs.slice(0, 2)).toEqual(['Psalms 112:7', 'Isaiah 8:12']);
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
    expect(earlier).not.toContain('Psalms 112:7');
    expect(earlier).not.toContain('Isaiah 8:12');
  });
});

describe('one teaching, one lesson: the earlier lesson on this story is named and not repeated', () => {
  it('week seventy-one exists, teaches the first report of the PHP flaw, and is named in every teaching place', () => {
    const sov71 = SOVEREIGN_AI_MODULES.find((m) => /^sov71-/.test(m.id));
    expect(sov71 && sov71.lesson).toMatch(/PHP/);
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/week seventy-one/i);
  });

  it('the protective-silence teaching stays sov71’s: no Nehemiah 2:12 or Amos 3:7 here', () => {
    expect(MODULE.anchor.ref).not.toMatch(/Nehemiah 2:12|Amos 3:7/);
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Psalms 112:7 is quoted before the first word about PHP', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\bPHP\b/);
      expect(tech, `${p} teaches PHP`).toBeGreaterThan(0);
      expect(body.indexOf('(Psalms 112:7)'), `${p}: the Word stands before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place carries the fixed heart, the finder’s praise, the two witnesses, the prudent man and the bright line', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(Psalms 112:7)',
        '(Isaiah 8:12)',
        '(Isaiah 8:13)',
        '(Proverbs 27:2)',
        '(2 Corinthians 10:18)',
        '(Proverbs 18:17)',
        '(Deuteronomy 19:15)',
        '(Proverbs 14:15)',
        '(Matthew 24:6)',
        '(Proverbs 22:3)',
        '(Proverbs 21:31)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('every teaching place teaches the new step: patch, then change the secrets memory held', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} memory`).toMatch(/memory/i);
      expect(t, `${p} change the locks / passwords`).toMatch(
        /change (the|every) (lock|locks|password|passwords|secret)|rotate|passwords and keys are changed|changes? the passwords/i
      );
    }
  });

  it('neither freeze nor flail: every teaching place names both failures of panic', () => {
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/freeze/i);
    for (const p of ['lesson', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/flail/i);
  });

  it('the real danger is not dismissed as hype', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/serious|grave/i);
  });

  it('Jesus is confessed as the Lamb of Yahweh in every teaching place, and the Eternal Son in the lesson and the older bands', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Lamb of Yahweh/);
      expect(place(MODULE, p), p).toContain('(John 1:29)');
      expect(place(MODULE, p), p).toContain('(Colossians 1:17)');
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/Eternal Son/);
  });

  it('no decision record recited at a reader, no link, no person from the newsletter named, no pay or jobs teaching', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/https?:|www\.|Caponera|Kutcher|Osman|Robert Half|McKinsey|Dataminr/i);
      expect(s).not.toMatch(/salary|salaries|36 million|40 million/i);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review, what was told to us, and what is not verified', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is still open`).toMatch(/still open|open question/i);
      expect(t, `${p} marks the newsletter as reported`).toMatch(/reported|told (to )?us/i);
    }
  });

  it('the percentage appears only as the newsletter’s, and the disagreement between witnesses is stated', () => {
    for (const p of ['lesson', 'teen', 'senior']) {
      const t = place(MODULE, p);
      expect(t, p).toContain('69.3');
      expect(t, `${p} differ / do not agree`).toMatch(/differ|do not agree|does not agree|do not line up|part on/i);
    }
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the repository changed: edit the
// lesson's words and rebuild (node scripts/sov102-fill.mjs --rebuild) so the
// page keeps telling the truth, in either direction (DR-0100).
// -----------------------------------------------------------------------------
function walk(dir, keep) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p, keep));
    else if (keep(name)) out.push(p);
  }
  return out;
}

describe('our own house: every claim the lesson makes is still true of the repository', () => {
  const ROOTS = ['app/src', 'app/functions', 'app/public', 'infra', 'scripts', 'supabase'].map((r) => join(REPO, r));

  it('not one PHP file and no PHP package list', () => {
    const hits = ROOTS.flatMap((r) => walk(r, (n) => /\.(php|phtml)$/i.test(n) || /^composer\.(json|lock)$/i.test(n))).map((p) => relative(REPO, p));
    expect(hits).toEqual([]);
    expect(MODULE.lesson).toMatch(/not one PHP file and no PHP package list/);
  });

  it('fifteen container recipes, and none names a PHP image or a common PHP application', () => {
    const compose = walk(join(REPO, 'infra'), (n) => /^(docker-)?compose[\w.-]*\.ya?ml$/.test(n)).map((p) => readFileSync(p, 'utf8'));
    expect(compose.length).toBe(15);
    const images = compose.flatMap((t) =>
      [
        ...t
          .split('\n')
          .filter((l) => !/^\s*#/.test(l))
          .join('\n')
          .matchAll(/^\s*image:\s*(\S+)/gm),
      ].map((m) => m[1])
    );
    expect(images.length).toBeGreaterThan(20);
    expect(images.filter((i) => /php|wordpress|nextcloud|drupal|joomla|laravel|matomo|mediawiki|moodle/i.test(i))).toEqual([]);
    expect(MODULE.lesson).toMatch(/fifteen container recipes, and none of them names a PHP image/);
  });

  it('the lesson names the gap inside third-party images and our own gear, and does not claim it closed', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(
        /inside (every box|them|it|images)|carries inside|carry inside|router|management pages|without showing their contents/i
      );
    }
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, and measures before it splices', () => {
    const g = src('scripts/sov102-fill.mjs');
    expect(g).toMatch(/1a182d6b6a581622/);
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
    // MEASURED 2026-12-01 by scripts/sov102-fill.mjs: adult 2,270 prose words;
    // child 0.510 / youth 0.614 / teen 0.613 / senior 0.683; grades 1.72 <
    // 3.93 < 4.29 < 7.98. Pinned with tolerance.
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
