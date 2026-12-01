// @vitest-environment node
// =============================================================================
// dev9 — the hidden couplings no diagram shows: every quotation is the corpus
// verbatim, the six kinds are taught in every band, the tiers stay apart, and
// every claim about this house is re-measured from the house (DR-1768)
// =============================================================================
// Development lesson 9 is built from a ByteByteGo preview Darrell forwarded with
// a request to review and research it (thread 1a1d0a582dd42e83). Built by
// scripts/dev9-fill.mjs, every verse filled from the KJV on disk.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names and that each number the lesson states about the
// repository is what the repository holds. It cannot prove what the paywalled
// article recommends, nor the home server's real load per service; those are
// the re-review (2026-12-15).
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { DEVELOPMENT_MODULES } from '../lib/development-class.js';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import { fourBandFaults } from './fixtures/four-band-ladder.js';
import {
  lessonGateFaults,
  stringsOf,
  corpusText,
  quotedPairs,
  verbatimFaults,
  voiceFaults,
  adversaryFaults,
  bareQuoteFaults,
  spineFaults,
} from './helpers/living-lesson-gate.js';

const ID = 'dev9-search-out-a-matter-the-hidden-couplings-no-diagram-shows';
const MODULE = DEVELOPMENT_MODULES.find((m) => m.id === ID);
const REPO = join(process.cwd(), '..');
const src = (rel) => {
  const p = join(REPO, rel);
  return existsSync(p) ? readFileSync(p, 'utf8') : '';
};
const clone = () => JSON.parse(JSON.stringify(MODULE));

const BANDS = ['child', 'youth', 'teen', 'senior'];
const READER_PLACES = ['bigIdea', 'inApp', 'lesson', ...BANDS];
const TEACHING_PLACES = ['lesson', ...BANDS];
const place = (M, p) => (BANDS.includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Proverbs 25:2', 'the honour of kings is to search out a matter'],
  ['Amos 3:3', 'Can two walk together, except they be agreed?'],
  ['1 Corinthians 12:26', 'all the members suffer with it'],
  ['Luke 6:39', 'Can the blind lead the blind?'],
  ['Colossians 1:17', 'by him all things consist'],
];
const REVIEW = 're-review: 2026-12-15';
// MEASURED 2026-12-01 on the spliced module: 14 anchor references.
const ANCHOR_COUNT = 14;
const QUOTED_FLOOR = 40;

describe('dev9 is in the course, after dev8, and is the whole lesson', () => {
  it('the module exists once, follows dev8, and carries all four bands that name it', () => {
    expect(MODULE, `${ID} is in DEVELOPMENT_MODULES`).toBeTruthy();
    expect(DEVELOPMENT_MODULES.filter((m) => /^dev9-/.test(m.id))).toHaveLength(1);
    const i = DEVELOPMENT_MODULES.indexOf(MODULE);
    expect(DEVELOPMENT_MODULES[i - 1].id).toMatch(/^dev8-/);
    for (const b of BANDS) expect(MODULE.levels[b].startsWith('Search out a matter'), b).toBe(true);
  });
});

describe('the shared Living Lesson gate, check by check', () => {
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
    L.lesson = L.lesson.replace('Can two walk together, except they be agreed?', 'Can two walk together, unless they be agreed?');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: a spine verse dropped from one band is caught', () => {
    const L = clone();
    L.levels.teen = L.levels.teen.split('"Can two walk together, except they be agreed?" (Amos 3:3)').join('');
    expect(spineFaults(L, SPINE).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: an unreferenced quote, the generic name and a capitalised adversary are caught', () => {
    const L = clone();
    L.lesson += ' The article said "diagrams lie"';
    expect(bareQuoteFaults(L).length).toBe(1);
    L.levels.youth += ' God holds the server. Satan cuts the tunnel.';
    expect(voiceFaults(L).length).toBeGreaterThan(0);
    expect(adversaryFaults(L)).toEqual(['Satan']);
  });

  it('passes the house four-band ladder', () => {
    expect(fourBandFaults(MODULE)).toEqual([]);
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

  it(`the anchor carries exactly ${ANCHOR_COUNT} references, Proverbs 25:2 first, each resolving in the corpus`, () => {
    expect(refs.length).toBe(ANCHOR_COUNT);
    expect(refs[0]).toBe('Proverbs 25:2');
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
  });

  it('both ways: nothing on the anchor a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].filter((r) => !refs.includes(r))).toEqual([]);
    expect(refs.filter((r) => !quoted.has(r))).toEqual([]);
  });
});

describe('the six kinds are taught in every teaching place, each with its verse', () => {
  const KINDS = [
    [/temporal|waiting/i, '(Proverbs 25:2)'],
    [/semantic|same words|same meaning/i, '(Amos 3:3)'],
    [/deploy|going out together|shipping together/i, '(Proverbs 25:2)'],
    [/shared (file|list|schemas|thing)|sharing one thing/i, '(Matthew 6:24)'],
    [/observability|watcher|witness/i, '(Luke 6:39)'],
    [/shared incidents|getting sick together|failing together/i, '(1 Corinthians 12:26)'],
  ];
  it('every place names all six and quotes the verse that carries each', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const [re, ref] of KINDS) {
        expect(t, `${p} ${re}`).toMatch(re);
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('every place teaches the four moves and the bright line', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} search`).toMatch(/search|look/i);
      expect(t, `${p} write it down`).toMatch(/write|name/i);
      expect(t, `${p} watch from outside`).toMatch(/outside|somewhere else|different place/i);
      expect(t, `${p} Lamb of Yahweh`).toMatch(/Lamb of Yahweh/);
      expect(t, p).toContain('(Colossians 1:17)');
    }
  });

  it('a chosen coupling is a joint: the deploy lock is taught as deliberate, not as a defect', () => {
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/on purpose|chosen|deliberate/i);
  });
});

describe('one teaching, one lesson, and the bright lines held', () => {
  it('Sovereign A.I. week seventy (coupled teams) exists and is named, not re-taught', () => {
    expect(SOVEREIGN_AI_MODULES.find((m) => /^sov70-every-one-over-against-his-house/.test(m.id))).toBeTruthy();
    expect(MODULE.lesson).toMatch(/Sovereign A\.I\. week seventy/);
    expect(MODULE.anchor.ref).not.toMatch(/Nehemiah 3|Genesis 11/);
  });

  it('no decision record recited at a reader, no link, and the paywalled body is never claimed', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}|https?:|www\./);
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/preview|only saw the start/i);
  });

  it('every teaching place carries the dated re-review and what is still open', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toContain(REVIEW);
      expect(place(MODULE, p), p).toMatch(/still open|open question/i);
    }
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the repository changed: edit the
// lesson's words and rebuild (node scripts/dev9-fill.mjs --rebuild) so the page
// keeps telling the truth, in either direction (DR-0100).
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
  it('every path the lesson names exists', () => {
    const paths = [
      'app/functions/_lib/funnel-proxy.js',
      'app/functions/n8n/[[path]].js',
      'app/src/lib/feedback-sync.js',
      'app/src/lib/member-inspect-sync.js',
      'app/src/lib/feedback-loop.js',
      '.github/workflows/deploy-cloudflare-pages.yml',
      'docs/decisions/INDEX.md',
      'app/src/lib/ai-usage-ledger.json',
      'app/src/lib/church-classes.js',
      '.github/workflows/site-health.yml',
    ];
    for (const p of paths) {
      expect(existsSync(join(REPO, p)), p).toBe(true);
      expect(MODULE.lesson, `the lesson names ${p}`).toContain(p);
    }
  });

  it('twenty-three route files are built from the one proxy factory, and its fetch carries no time limit of its own', () => {
    const users = walk(join(REPO, 'app', 'functions'), (n) => n.endsWith('.js')).filter(
      (p) => !p.includes('_lib') && readFileSync(p, 'utf8').includes('makeFunnelProxy')
    );
    expect(users.length).toBe(23);
    const proxy = src('app/functions/_lib/funnel-proxy.js');
    expect(proxy).toMatch(/upstream unreachable/);
    expect(proxy).not.toMatch(/AbortSignal|signal:|setTimeout/);
    expect(MODULE.lesson).toMatch(/twenty-three route files/);
  });

  it('three library files read the feedback table', () => {
    const readers = walk(join(REPO, 'app', 'src', 'lib'), (n) => /\.jsx?$/.test(n)).filter((p) => /\.from\('feedback'\)/.test(readFileSync(p, 'utf8')));
    expect(readers.length).toBe(3);
  });

  it('one deploy lock that never cancels a deploy midway', () => {
    const wf = src('.github/workflows/deploy-cloudflare-pages.yml');
    expect(wf).toMatch(/group: cf-pages-deploy\n\s+cancel-in-progress: false/);
  });

  it('forty-nine course files import church-classes.js', () => {
    const n = walk(join(REPO, 'app', 'src', 'lib'), (x) => x.endsWith('.js')).filter((p) =>
      readFileSync(p, 'utf8').includes("from './church-classes.js'")
    ).length;
    // Grows as courses are added; the lesson's number is the measure of 2026-12-01.
    expect(n).toBeGreaterThanOrEqual(49);
    expect(MODULE.lesson).toMatch(/forty-nine course files/);
  });

  it('the outside witness runs on GitHub every ten minutes', () => {
    expect(src('.github/workflows/site-health.yml')).toMatch(/cron: '\*\/10 \* \* \* \*'/);
  });

  it('thirty-six home-server service directories under infra/, each named nas-', () => {
    // MEASURED 2026-12-01. infra/ holds other directories too (a Cloudflare
    // worker, GPU nodes, a church runner) that do NOT run on the home server,
    // so the lesson counts only the nas- ones. The first draft said 53, a count
    // that included a file and those off-server directories; this pin is the fix.
    const nas = readdirSync(join(REPO, 'infra')).filter((d) => d.startsWith('nas-') && statSync(join(REPO, 'infra', d)).isDirectory());
    expect(nas.length).toBeGreaterThanOrEqual(36);
    expect(MODULE.lesson).toMatch(/thirty-six home-server directories under infra\/ \(each named nas-\)/);
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).not.toMatch(/fifty-three/);
  });

  it('the index-churn number is the one measured, stated with its window', () => {
    // 63 of 132 first-parent merges to main, 2026-11-24T00:00Z to 2026-12-01T13:00Z, changed
    // docs/decisions/INDEX.md. Checked live only where the history reaches back.
    expect(MODULE.lesson).toMatch(/of the 132 merges from November 24 to December 1, 63 changed the index/);
    // THE CLAIM IS ABOUT MAIN'S LINE, SO THE RECOUNT MUST WALK MAIN'S (2026-12-01).
    // This read `--first-parent HEAD` and skipped only when HEAD could not reach
    // the window. On a branch, HEAD's first-parent line is the BRANCH's, which is
    // a different history: measured here, 75 merges against main's 132 — so a
    // full-history branch clone turned a skipped check into a wrong one. It now
    // walks main's own ref, and skips unless THAT ref reaches back, which a
    // branch clone (origin/main grafted at one commit) does not.
    const reach = (ref) => {
      try {
        const first = execFileSync('git', ['log', '--format=%cs', '--reverse', '--since=2026-11-20', ref], { cwd: REPO })
          .toString()
          .split('\n')[0];
        return first && first <= '2026-11-24' ? first : '';
      } catch {
        return '';
      }
    };
    const ref = ['origin/main', 'main'].find((r) => reach(r));
    if (ref) {
      const window = ['--first-parent', '--since=2026-11-24T00:00:00Z', '--until=2026-12-01T13:00:00Z', ref];
      const count = (extra) =>
        execFileSync('git', ['log', '--format=%H', ...window, ...extra], { cwd: REPO })
          .toString()
          .trim()
          .split('\n')
          .filter(Boolean).length;
      expect(count([]), `recounted on ${ref}`).toBe(132);
      expect(count(['--', 'docs/decisions/INDEX.md']), `recounted on ${ref}`).toBe(63);
    }
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, and measures before it splices', () => {
    const g = src('scripts/dev9-fill.mjs');
    expect(g).toMatch(/1a1d0a582dd42e83/);
    expect(g).toMatch(/import \{ kjvText \} from '\.\/lib\/kjv\.mjs'/);
    expect(g.indexOf('fourBandFaults(ordered)')).toBeGreaterThan(0);
    expect(g.indexOf('fourBandFaults(ordered)')).toBeLessThan(g.indexOf('writeFileSync(CATALOG'));
  });
});
