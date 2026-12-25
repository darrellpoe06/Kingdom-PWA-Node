// `npm run verify` must actually verify what CI verifies (2026-09-11).
//
// THE FALSE GREEN. Building DR-0361 I ran the whole vitest suite locally -- 910
// files, 13388 tests, green -- and pushed. CI went red in 45 seconds on
// `lessons-gate-coverage`, a gate that had never been part of my local run at
// all: CI executes 13 guard SCRIPTS as separate job steps between lint and
// vitest, and `npm run verify` was `npm run lint && vitest run`. So the
// command the repo documents as the sanctioned lane check (DR-0077 section 2,
// "the real gate", quoted in REVIEWS.md, the resume contract and the
// orchestrator handoff) omitted 13 of the checks that decide whether a push
// goes red.
//
// That is the P52 shape again, one level up: two definitions of "verified"
// living in two files, each self-consistent, never compared. A local green
// that does not predict CI is worse than no local check, because it is
// trusted -- the same reason a gate that always passes is itself a lie
// (DR-0076 section 3).
//
// So the contract is now a test: every guard step CI runs in that job must be
// reachable from `npm run verify`. Adding a step to ci.yml without adding it
// here fails the build, which is the only way this stays true.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');

/**
 * The guard scripts ci.yml runs between `npm run lint` and `npx vitest run`.
 *
 * @param {string} ciYml
 * @param {object} [pkg] package.json, so a `- run: npm run x` step is followed
 *   into the script it names, the way `verifyGuardSteps` already follows them.
 */
export function ciGuardSteps(ciYml, pkg) {
  const afterLint = ciYml.split('- run: npm run lint')[1] || '';
  const job = afterLint.split('- run: npx vitest run')[0] || '';
  // BOTH RUNNERS. `node ../scripts/x.mjs` and `npx vite-node ../scripts/x.mjs`
  // are the same obligation; only one of them needs Vite to import the course
  // modules. Matching `node` alone made `one-teaching-one-lesson-guard`
  // invisible to this scanner in both directions (2026-11-04, DR-1308).
  const out = [...job.matchAll(/- run: (?:node|npx vite-node) \.\.\/scripts\/([a-z0-9-]+)\.mjs/g)]
    .map((m) => m[1]);
  // AND THROUGH AN NPM SCRIPT. The first draft of the reverse direction below
  // reported `derive-lesson-dates` as a guard CI never runs, and that was the
  // SCANNER's fault, not a gap: ci.yml line 93 runs `npm run lesson-dates:check`,
  // which is `vite-node ../scripts/derive-lesson-dates.mjs --check`. The verify
  // side already walked npm scripts; this side did not, so the two sides were
  // asking different questions and the asymmetry read as a finding. A gate that
  // cries wolf is deleted within a day (P46), so it is fixed rather than
  // suppressed.
  if (pkg) {
    const scripts = pkg.scripts || {};
    const seen = new Set();
    const walk = (name, depth = 0) => {
      if (depth > 5 || seen.has(name)) return;
      seen.add(name);
      const body = scripts[name] || '';
      for (const m of body.matchAll(/(?:^|\s)(?:npx )?vite-node \.\.\/scripts\/([a-z0-9-]+)\.mjs/g)) out.push(m[1]);
      for (const m of body.matchAll(/node \.\.\/scripts\/([a-z0-9-]+)\.mjs/g)) out.push(m[1]);
      for (const m of body.matchAll(/npm run ([a-z0-9:_-]+)/g)) walk(m[1], depth + 1);
    };
    for (const m of job.matchAll(/- run: npm run ([a-z0-9:_-]+)/g)) walk(m[1]);
  }
  return out;
}

// =============================================================================
// THE WHOLE OF CI, NOT ONE JOB (2026-12-01, DR-1758)
// =============================================================================
// Both directions above have two blind spots. SPAN: they read the window from
// `- run: npm run lint` (ci.yml:115, the `guards` job) to `- run: npx vitest run`
// (ci.yml:358, the `vitest` job) -- one job out of 23. SHAPE: inside that window
// they still only match the literal `- run: node ../scripts/x.mjs`, so a guard
// invoked inside a `run: |` block, or by a workspace-root path, is invisible.
//
// `format-guard` is how that was found rather than predicted: it went red in CI
// while `npm run lint` and `npm run verify:gates` were both honestly exit 0
// here. It sits INSIDE the window (ci.yml:241) and was missed on shape alone --
// `node scripts/format-guard.mjs` in a `run: |` block. A local green that does
// not predict CI is worse than no local check, because it is trusted (0076 §3).
//
// MEASURED 2026-12-01 on this branch: ci.yml invokes 67 scripts as steps across
// all its jobs; `npm run verify` reached 50 of them. SEVENTEEN were invisible to
// every assertion in this file.
//
// So the question is asked of the WHOLE file. Six of the seventeen run fine from
// a plain checkout and were simply never wired in; they are in `verify:gates`
// now. The eleven that remain cannot run here at all, and each carries its
// written reason below -- an allow-list that must stay true, not a silence.

/** Every repo script ci.yml invokes as a step, in ANY job, with its extension. */
export function ciStepScripts(ciYml, pkg) {
  const scripts = (pkg && pkg.scripts) || {};
  const out = [];
  const seen = new Set();
  let inRun = false;
  for (const raw of ciYml.split('\n')) {
    if (/^\s*-?\s*run:\s/.test(raw)) inRun = true;
    else if (/^\s*-?\s*(?:name|uses|with|if|env|id|needs|outputs|working-directory|shell):/.test(raw)) inRun = false;
    if (!inRun) continue;
    // A `#` comment is not an invocation. The first draft of this scanner read
    // three prose comments naming `scripts/file-budgets.json` and reported
    // `file-budgets.js` as a guard verify never runs -- a gate that cries wolf
    // is deleted within a day (P46), so the comment is stripped, not suppressed.
    const line = raw.replace(/(^|\s)#.*$/, '$1');
    if (!line.trim()) continue;
    for (const m of line.matchAll(SCRIPT_RE)) out.push(m[1]);
    for (const m of line.matchAll(/npm run ([a-z0-9:_-]+)/g)) walkNpmScript(scripts, m[1], out, seen);
  }
  return [...new Set(out)].sort();
}

/** Every repo script `npm run verify` invokes, with its extension. */
export function verifyStepScripts(pkg) {
  const out = [];
  walkNpmScript((pkg && pkg.scripts) || {}, 'verify', out, new Set());
  return [...new Set(out)].sort();
}

// `.json` must not read as `.js`: the lookahead is what keeps the three prose
// mentions of file-budgets.json / monolith-budget.json / the audit allow-list
// out of the answer.
const SCRIPT_RE = /scripts\/([a-zA-Z0-9._-]+?\.(?:mjs|js|py|sh))(?![a-zA-Z0-9])/g;

function walkNpmScript(scripts, name, out, seen, depth = 0) {
  if (depth > 6 || seen.has(name)) return;
  seen.add(name);
  const body = scripts[name] || '';
  for (const m of body.matchAll(SCRIPT_RE)) out.push(m[1]);
  for (const m of body.matchAll(/npm run ([a-z0-9:_-]+)/g)) walkNpmScript(scripts, m[1], out, seen, depth + 1);
}

/**
 * The scripts CI runs that `npm run verify` genuinely CANNOT, each with the
 * reason it cannot. Not a suppression list: the cases below assert every entry
 * is still run by CI and still unreachable, so an entry that stops being true
 * fails the build instead of quietly excusing a guard that now could run.
 */
export const CI_ONLY = {
  'ci-legs.mjs': 'CI plumbing: decides from the changed files which legs a push needs. Not a check — there is nothing for it to assert locally.',
  'ci-psql.sh': 'provisions psql on the runner (apt first, else the postgres:16 image, DR-1435). Infrastructure, not a check.',
  'curriculum-cli.mjs': 'runs inside the "curriculum NAS copy" job against that job\'s live PostgreSQL service; there is no such server here.',
  'curriculum-snapshot.mjs': 'runs inside the same job: imported only for its READ_BACK_SQL, which is then executed against that PostgreSQL service.',
  'nas-py38.sh': "it needs Docker: it fetches the NAS's own Python 3.8.15 image and runs the 3.8 checks in it (DR-2331)",
  'nas-python38-guard.py': 'must run under Python 3.8 (the NAS\'s own) and refuses any other interpreter by design; this checkout has 3.11.',
  'full-db-ci.sh': 'needs the CI PostgreSQL service: it builds the whole database there and joins two made-up accounts on it (DR-2377).',
  'asset-size-guard.mjs': 'measures the built bundle, so it needs `npm run build` to have produced dist/ first — the build job runs it there.',
  'sw-nav-check.mjs': 'needs playwright-core and the built service worker in dist/; neither exists before the build job.',
  'chrome-layout-probe.mjs': 'browser probe: needs Chromium and the built app served over HTTP.',
  'mic-record-probe.mjs': 'browser probe: needs Chromium and the built app served over HTTP.',
  'photo-sharpness-probe.mjs': 'browser probe: needs Chromium and the built app served over HTTP.',
  'read-highlight-probe.mjs': 'browser probe: needs playwright and the built app served over HTTP.',
};

/** The guard scripts `npm run verify` reaches, through any script it chains. */
export function verifyGuardSteps(pkg) {
  const scripts = pkg.scripts || {};
  const seen = new Set();
  const out = [];
  const walk = (name, depth = 0) => {
    if (depth > 5 || seen.has(name)) return;
    seen.add(name);
    const body = scripts[name] || '';
    // `npx vite-node ../scripts/x.mjs` also matches, because `vite-node` ends
    // in `node`; kept deliberate rather than accidental.
    for (const m of body.matchAll(/node \.\.\/scripts\/([a-z0-9-]+)\.mjs/g)) out.push(m[1]);
    for (const m of body.matchAll(/npm run ([a-z0-9:_-]+)/g)) walk(m[1], depth + 1);
  };
  walk('verify');
  return out;
}

describe('npm run verify covers the gates CI runs', () => {
  const ci = () => read('.github/workflows/ci.yml');
  const pkg = () => JSON.parse(read('app/package.json'));

  it('the scanner actually finds CI guard steps (not vacuously empty)', () => {
    // A green run must not be able to mean "scanned nothing" -- the exact
    // failure mode this whole file exists to close.
    expect(ciGuardSteps(ci(), pkg()).length, 'found no guard steps in ci.yml - re-anchor this gate').toBeGreaterThan(5);
  });

  it('EVERY guard CI runs in that job is reachable from verify', () => {
    const inCi = ciGuardSteps(ci(), pkg());
    const inVerify = new Set(verifyGuardSteps(pkg()));
    const missing = inCi.filter((g) => !inVerify.has(g));
    expect(missing, `CI runs these guards and \`npm run verify\` does not: ${missing.join(', ')}`).toEqual([]);
  });

  // ===========================================================================
  // THE OTHER DIRECTION (2026-11-04, DR-1308) — and it had been open the whole
  // time this file existed.
  // ===========================================================================
  // Everything above asserts CI ⊆ verify: a guard CI runs must be reachable
  // locally, so a local green predicts CI. That is half the contract, and the
  // half that was never written is the one that bit: a guard could sit in
  // `verify:gates` for ever while CI never called it, and nothing said a word.
  //
  // MEASURED on `main` at 729b40f18: 26 guards in `verify:gates`, 15 named in
  // ci.yml, ELEVEN that CI had never run. Among them
  // `one-thread-one-record-guard` — the instrument that caught DR-1305's
  // citation bug, which had two of Darrell's 2026-10-08 sends invisible to the
  // Gmail lane for 27 days — and `one-teaching-one-lesson-guard`, the
  // duplicate-lesson check. Both ran only if a person typed `npm run verify`.
  //
  // A guard CI never runs is not a guard (DR-0076 §3). The eleven are now in
  // ci.yml; this case is what keeps the twelfth from happening.
  // ANY job, not that one job (2026-12-01). Six guards now in `verify:gates`
  // run in CI's security, probes and audit jobs; asked of the guards job alone
  // this direction would report all six as "CI never runs them", which is false.
  const ciGuardsAnywhere = () =>
    new Set(
      ciStepScripts(ci(), pkg())
        .filter((f) => f.endsWith('.mjs'))
        .map((f) => f.replace(/\.mjs$/, '')),
    );

  it('EVERY guard reachable from verify is also run by CI', () => {
    const inCi = ciGuardsAnywhere();
    const inVerify = verifyGuardSteps(pkg());
    expect(inVerify.length, 'found no guards in verify — re-anchor this gate').toBeGreaterThan(5);
    const missing = [...new Set(inVerify.filter((g) => !inCi.has(g)))];
    expect(
      missing,
      'these guards are in `verify:gates` and CI never runs them, so a push can go green '
      + `without them: ${missing.join(', ')}. Add each to the "app — lint + guards" job, or `
      + 'remove it from verify:gates and say why.',
    ).toEqual([]);
  });

  it('PROVEN TO CATCH: a guard in verify but absent from CI fails', () => {
    const fakePkg = JSON.parse(JSON.stringify(pkg()));
    fakePkg.scripts['verify:gates'] += ' && node ../scripts/never-in-ci-guard.mjs';
    const inCi = ciGuardsAnywhere();
    const inVerify = verifyGuardSteps(fakePkg);
    expect(inVerify).toContain('never-in-ci-guard');
    expect(inVerify.filter((g) => !inCi.has(g))).toEqual(['never-in-ci-guard']);
  });

  it('PROVEN TO CATCH: the pre-fix ci.yml, missing the eleven, fails this direction', () => {
    // Reconstructed rather than remembered: strip the eleven lines this record
    // added and the gap comes straight back.
    const ELEVEN = [
      'workflow-list-order', 'unknown-is-not-a-no', 'stamp-carries-its-year', 'surface-hollow',
      'constraint-allow-list', 'inline-constraint-replay', 'newest-definition-replay',
      'measurement-carries-no-identity', 'migration-prose', 'one-thread-one-record',
      'one-teaching-one-lesson',
    ];
    let stripped = ci();
    for (const g of ELEVEN) {
      stripped = stripped.replace(new RegExp(`^ *- run: (?:node|npx vite-node) \\.\\./scripts/${g}-guard\\.mjs\n`, 'm'), '');
    }
    const inCi = new Set(
      ciStepScripts(stripped, pkg())
        .filter((f) => f.endsWith('.mjs'))
        .map((f) => f.replace(/\.mjs$/, '')),
    );
    const missing = [...new Set(verifyGuardSteps(pkg()).filter((g) => !inCi.has(g)))].sort();
    expect(missing, 'the pre-fix ci.yml must be caught as missing exactly these eleven')
      .toEqual(ELEVEN.map((g) => `${g}-guard`).sort());
  });

  it('the scanner sees a vite-node guard, which it could not before', () => {
    const seen = ciGuardSteps(ci(), pkg());
    expect(
      seen,
      'one-teaching-one-lesson-guard runs under vite-node; a node-only scanner cannot see it '
      + 'in either direction, which is how it stayed invisible',
    ).toContain('one-teaching-one-lesson-guard');
  });

  it('verify still runs lint and the test suite, not only the guards', () => {
    const v = pkg().scripts.verify;
    expect(v).toMatch(/lint/);
    expect(v).toMatch(/vitest run/);
  });

  // PROVEN TO CATCH (DR-0076 section 3): the pre-fix definition of verify must
  // FAIL this gate, and a CI job that grows a new step must fail it too.
  it('PROVEN TO CATCH: the 2026-09-11 verify script (lint + vitest only) fails', () => {
    const preFix = { scripts: { lint: 'eslint src', verify: 'npm run lint && vitest run' } };
    const inCi = ciGuardSteps(ci(), pkg());
    const inVerify = new Set(verifyGuardSteps(preFix));
    const missing = inCi.filter((g) => !inVerify.has(g));
    expect(missing.length, 'the pre-fix verify must be caught as incomplete').toBe(inCi.length);
    expect(missing).toContain('lessons-gate-coverage'); // the one that actually went red
  });

  // ===========================================================================
  // THE WHOLE OF CI (2026-12-01, DR-1758) — the direction that actually bit.
  // ===========================================================================
  it('the whole-file scanner is not vacuously empty', () => {
    expect(ciStepScripts(ci(), pkg()).length, 'found almost nothing in ci.yml — re-anchor this gate').toBeGreaterThan(40);
    expect(verifyStepScripts(pkg()).length, 'found almost nothing in verify — re-anchor this gate').toBeGreaterThan(40);
  });

  it('EVERY script CI runs in ANY job is reachable from verify, or says why not', () => {
    const inVerify = new Set(verifyStepScripts(pkg()));
    const unreachable = ciStepScripts(ci(), pkg()).filter((f) => !inVerify.has(f));
    const unexplained = unreachable.filter((f) => !CI_ONLY[f]);
    expect(
      unexplained,
      'ci.yml runs these and `npm run verify` cannot, so a local green does not predict CI: '
        + `${unexplained.join(', ')}. Add each to verify:gates, or give it a reason in CI_ONLY.`,
    ).toEqual([]);
  });

  it('no stale excuse: every CI_ONLY entry is still run by CI and still unreachable', () => {
    const inCi = new Set(ciStepScripts(ci(), pkg()));
    const inVerify = new Set(verifyStepScripts(pkg()));
    const gone = Object.keys(CI_ONLY).filter((f) => !inCi.has(f));
    const nowReachable = Object.keys(CI_ONLY).filter((f) => inVerify.has(f));
    expect(gone, `CI no longer runs these — delete their CI_ONLY entries: ${gone.join(', ')}`).toEqual([]);
    expect(
      nowReachable,
      `verify reaches these now, so their excuse is a lie — delete their CI_ONLY entries: ${nowReachable.join(', ')}`,
    ).toEqual([]);
  });

  it('every excuse is a written reason, not a shrug', () => {
    for (const [file, why] of Object.entries(CI_ONLY)) {
      expect(why.length, `${file}: say WHY verify cannot run it`).toBeGreaterThan(40);
      expect(why, `${file}: name the thing it needs`).toMatch(/needs|runs inside|must run|provisions|plumbing|measures/);
    }
  });

  it('PROVEN TO CATCH: drop one excuse and the direction names that script', () => {
    const thin = { ...CI_ONLY };
    delete thin['format-guard.mjs']; // never listed: it is in verify:gates now
    delete thin['nas-python38-guard.py'];
    const inVerify = new Set(verifyStepScripts(pkg()));
    const unexplained = ciStepScripts(ci(), pkg()).filter((f) => !inVerify.has(f) && !thin[f]);
    expect(unexplained).toEqual(['nas-python38-guard.py']);
  });

  it('PROVEN TO CATCH: the pre-fix verify:gates leaves six CI scripts unexplained', () => {
    // The six wired in by DR-1758, led by format-guard — the one that went red
    // in CI while local verify:gates was honestly exit 0.
    const SIX = [
      'format-guard.mjs', 'table-a11y-guard.mjs', 'scripture-inference-guard.mjs',
      'gpu-preemption-guard.mjs', 'intake-autofix-scope-guard.mjs', 'surface-audit.mjs',
    ];
    const preFix = JSON.parse(JSON.stringify(pkg()));
    for (const f of SIX) {
      preFix.scripts['verify:gates'] = preFix.scripts['verify:gates']
        .replace(new RegExp(` && node \\.\\./scripts/${f.replace(/\./g, '\\.')}(?: --[a-z=-]+)*`), '');
    }
    const inVerify = new Set(verifyStepScripts(preFix));
    const unexplained = ciStepScripts(ci(), preFix).filter((f) => !inVerify.has(f) && !CI_ONLY[f]);
    expect(unexplained.sort(), 'the pre-fix verify must be caught as missing exactly these six').toEqual([...SIX].sort());
  });

  it('a prose comment naming a script is not an invocation', () => {
    // The scanner's own false positive, kept as a case: three ci.yml comments
    // name scripts/file-budgets.json and friends, and `.js` must not be read
    // out of `.json`.
    const seen = ciStepScripts(ci(), pkg());
    for (const f of ['file-budgets.js', 'monolith-budget.js', 'dependency-audit-allowlist.js']) {
      expect(seen, `${f} is only ever named in a comment`).not.toContain(f);
    }
    const fake = '      - run: echo hi\n      # see scripts/imaginary-guard.mjs for why\n';
    expect(ciStepScripts(fake, pkg())).toEqual([]);
  });

  it('PROVEN TO CATCH: a guard added to CI but not to verify fails', () => {
    // Injected BEFORE the job's vitest step, which is where a new guard would
    // really be added -- appending after it lands outside the scanned span.
    const fakeCi = ci().replace('- run: npx vitest run',
      '- run: node ../scripts/brand-new-guard.mjs\n      - run: npx vitest run');
    const inCi = ciGuardSteps(fakeCi, pkg());
    const inVerify = new Set(verifyGuardSteps(pkg()));
    expect(inCi).toContain('brand-new-guard');
    expect(inCi.filter((g) => !inVerify.has(g))).toEqual(['brand-new-guard']);
  });
});
