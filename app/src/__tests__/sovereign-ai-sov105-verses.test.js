// @vitest-environment node
// =============================================================================
// sov105 — every quotation is the corpus verbatim, the Word frames the hour,
// the house is traced to its real code, the newsletter stays reported, and the
// lesson is whole in every band (DR-1763)
// =============================================================================
// Sovereign A.I. week 105, "Describe the land into seven parts", is built from a
// system design newsletter post on database sharding that Darrell forwarded
// with one word, Lessons (thread 1a1b1676a5e5c147). Built by
// scripts/sov105-fill.mjs, every verse filled from the KJV on disk.
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the decision list's
// placement is what scripts/ai-usage-ledger.mjs computes TODAY, re-measured
// here, not copied. It cannot prove how much data or traffic the main database
// carries (nothing here measures it, and the cloud sandbox has no route to the
// home server); that is the re-review.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import { placementIndex, TAIL_GUARD } from '../../../scripts/ai-usage-ledger.mjs';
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

const ID = 'sov105-describe-the-land-into-seven-parts';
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
  ['Numbers 11:17', 'they shall bear the burden of the people with thee, that thou bear it not thyself alone'],
  ['Joshua 18:6', 'Ye shall therefore describe the land into seven parts'],
];
const REVIEW = 're-review: 2027-01-15';

// MEASURED 2026-12-01 on the spliced module (scripts/sov105-fill.mjs output):
// 21 anchor references. The anchor exact; the quoted floor set a little low.
const ANCHOR_COUNT = 21;
const QUOTED_FLOOR = 100;

describe('sov105 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 105, with all four bands', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov105-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('that thou bear it not thyself alone', 'that thou bear it not thyself at all');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "One database becomes many."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God picks the shard key. Satan floods the hot shard.';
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
    expect(refs.slice(0, 2)).toEqual(['Numbers 11:17', 'Joshua 18:6']);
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
    expect(earlier).not.toContain('Numbers 11:17');
    expect(earlier).not.toContain('Joshua 18:6');
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Numbers 11:17 and Joshua 18:6 are quoted before the first word about databases or shards', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(databases?|shards?|sharding|servers?|computers?|queries|hash\w*)\b/i);
      expect(tech, `${p} teaches sharding`).toBeGreaterThan(0);
      expect(body.indexOf('(Numbers 11:17)'), `${p}: the burden shared before the machines`).toBeLessThan(tech);
      expect(body.indexOf('(Joshua 18:6)'), `${p}: the land described before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place teaches simple-first, copy against piece, both splits, the key and the hot spot', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} simple first`).toMatch(/simple (things|fixes|remedies)|easy fixes|simpler (options|measures|remedies)|cheaper moves/i);
      expect(t, `${p} copy against piece`).toMatch(/cop(y|ies)/i);
      expect(t, `${p} by rows`).toMatch(/\brows?\b/i);
      expect(t, `${p} by kind or table`).toMatch(/by kind|by tables?|splits? tables|divides by tables/i);
      expect(t, `${p} the key`).toMatch(/\bkey\b/i);
      expect(t, `${p} the hot spot`).toMatch(/hot ?spot|hot box|hot shard/i);
    }
  });

  it('every teaching place teaches cross-shard cost, rebalancing and watching each shard', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} across`).toMatch(/three (boxes|shards)|several shards|cross-shard|Cross-shard/i);
      expect(t, `${p} moving`).toMatch(/mov(e|es|ing)|relocated|rebalanc/i);
      expect(t, `${p} each one`).toMatch(/each (shard|box|one)|every shard/i);
    }
  });

  it('the older places name replicas, the growing key, and consistent hashing', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      const t = place(MODULE, p);
      expect(t, `${p} replicas`).toMatch(/replicas?/i);
      expect(t, `${p} growing key`).toMatch(/timestamp|only (ever )?(grows|goes up|increases)/i);
      expect(t, `${p} consistent hashing`).toMatch(/consistent hashing/i);
    }
  });

  it('every teaching place carries the burden, the land, the lot, the hot portion, the wall, the rebalance, the flock and the bright line', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(Numbers 11:14)',
        '(Numbers 11:17)',
        '(Joshua 18:6)',
        '(Numbers 33:54)',
        '(Proverbs 24:27)',
        '(Luke 14:28)',
        '(Numbers 4:49)',
        '(Joshua 17:14)',
        '(Nehemiah 4:19)',
        '(Nehemiah 4:20)',
        '(Joshua 19:9)',
        '(Proverbs 27:23)',
        '(Proverbs 16:33)',
        '(1 Corinthians 12:12)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('THE BRIGHT LINE: every teaching place says the key is not the One who decides', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Yahweh decides|belongs to Yahweh|The outcome is His|Neither is the One who decides/);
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

  it('no decision record is recited at a reader, and no link, sponsor or subscribe line came through', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) expect(s).not.toMatch(/https?:|www\.|subscribe|sponsor/i);
  });

  it('the sibling weeks are pointed to once, never re-taught: no service levels, no monolith words, no breaker states', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/week one hundred three|Another lesson taught how the parts of a computer are kept apart/i);
      expect(t, p).not.toMatch(/service level|\bSL[IOA]s?\b|error budget|monolith|microservice|circuit breaker|half-open/i);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review, what was told to us, and what is not yet measured', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is not yet measured`).toMatch(/not yet measured/i);
      expect(t, `${p} marks the newsletter as reported`).toMatch(/reported|told to us|not tested|did not test/i);
    }
  });

  it('the house is never said to need sharding or to be near a limit', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/does not (shard|split)|do not shard|shards no database/i);
      expect(t, p).not.toMatch(/we (must|need to|will) shard|near (its|the|a) limit(?! is)/i);
    }
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the placement changed: rebuild
// the lesson's words (node scripts/sov105-fill.mjs --rebuild after editing
// them) so the page keeps telling the truth, in either direction (DR-0100).
// -----------------------------------------------------------------------------
const fnvOnly = (id, length) => {
  let h = 0x811c9dc5;
  for (const ch of String(id)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h % (length - 40 + 1);
};
const adjacentAt = (n, placeFn) => {
  let adjacent = 0;
  for (let k = 1602; k < 1802; k++) if (Math.abs(placeFn(`DR-${k}`, n) - placeFn(`DR-${k + 1}`, n)) <= 1) adjacent++;
  return adjacent;
};

describe('our own house: every claim the lesson makes is still true of the code', () => {
  const ledger = src('scripts/ai-usage-ledger.mjs');

  it('new rows are placed by a hash of their own number, mixed, never among the last forty', () => {
    expect(TAIL_GUARD).toBe(40);
    expect(ledger).toMatch(/let h = 0x811c9dc5; \/\/ FNV-1a, 32-bit/);
    expect(ledger).toMatch(/h = Math\.imul\(h, 0x85ebca6b\) >>> 0;/);
    expect(ledger).toMatch(/return \(h >>> 0\) % \(length - guard \+ 1\);/);
    expect(src('scripts/index-row.mjs')).toMatch(/placementIndex\(`DR-\$\{m\[1\]\}`, rows\)/);
    expect(MODULE.lesson).toMatch(/a slot read from a hash of its own number, never among the last forty rows/);
  });

  it('RE-MEASURED: the unmixed hash clumps 29 of 200 at 745 rows; mixed, the worst from 300 to 3000 is 7', () => {
    expect(adjacentAt(745, fnvOnly)).toBe(29);
    let worst = 0;
    for (let n = 300; n <= 3000; n++) worst = Math.max(worst, adjacentAt(n, placementIndex));
    expect(worst).toBe(7);
    expect(MODULE.lesson).toMatch(/twenty-nine of two hundred consecutive numbers/);
    expect(MODULE.lesson).toMatch(/the worst is now seven/);
  });

  it('RE-MEASURED: growing the list from 745 to 746 rows moves 998 of 1,000 slots (the modulo rebalancing cost)', () => {
    let moved = 0;
    for (let k = 1; k <= 1000; k++) if (placementIndex(`DR-${k}`, 745) !== placementIndex(`DR-${k}`, 746)) moved++;
    expect(moved).toBe(998);
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/nine hundred ninety-eight|almost every spot/i);
  });

  it('FOUND: three separate Postgres databases declared, one per job, and none declares a read replica or a shard', () => {
    const files = ['infra/nas-supabase/docker-compose.yml', 'infra/nas-immich/docker-compose.yml', 'infra/ai-orchestrator/registry/docker-compose.yml'];
    expect(src(files[0])).toMatch(/image: supabase\/postgres:15\.8\.1\.060/);
    expect(src(files[1])).toMatch(/image: ghcr\.io\/immich-app\/postgres:14/);
    expect(src(files[2])).toMatch(/image: pgvector\/pgvector:pg16/);
    for (const f of files) {
      expect(src(f), f).not.toMatch(/shard|citus|read[-_ ]replica|hot_standby|primary_conninfo/i);
    }
    expect(MODULE.lesson).toMatch(/three separate databases, each for its own job/);
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, and measures before it splices', () => {
    const g = src('scripts/sov105-fill.mjs');
    expect(g).toMatch(/1a1b1676a5e5c147/);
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
    // MEASURED 2026-12-01 by scripts/sov105-fill.mjs: adult 2,139 prose words;
    // child 0.517 / youth 0.629 / teen 0.611 / senior 0.758; grades 1.31 <
    // 3.67 < 3.97 < 7.81. Pinned with tolerance.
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
