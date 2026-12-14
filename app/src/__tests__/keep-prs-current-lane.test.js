// =============================================================================
// keep-prs-current-lane.test — the sweep RUNS the way Actions runs it (DR-0644)
// =============================================================================
// The first two real runs (2026-09-25, runs 36079894560 / 36079894564) died
// at their first PR: the Actions default shell is `bash -e`, so the conflicting
// `git merge` the job exists for ended the run. The local simulation had run
// the script under plain `bash` and passed. So this test runs the script out
// of the workflow file under `bash -e`, against a throwaway origin with a
// stubbed `gh`, and pins the triggers that were measured not to fire.
import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, copyFileSync, rmSync, chmodSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DERIVED_POINTER } from '../../../scripts/lib/decision-pointer.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..', '..', '..');
const WF = (n) => readFileSync(join(REPO, '.github/workflows', n), 'utf8');
const KEEP = WF('keep-prs-current.yml');

/** The sweep step's script, exactly as Actions would receive it. */
function sweepScript(yml) {
  const lines = yml.split('\n');
  const at = lines.findIndex((l) => /^\s+run: \|\s*$/.test(l));
  const body = lines.slice(at + 1);
  const indent = /^(\s*)/.exec(body.find((l) => l.trim()))[1].length;
  const out = [];
  for (const l of body) {
    if (l.trim() && l.search(/\S/) < indent) break;
    out.push(l.slice(indent));
  }
  return out.join('\n');
}

describe('keep-prs-current — triggers and brakes (measured, not assumed)', () => {
  it('turns `bash -e` off before the first merge (runs 1 and 2 died without it)', () => {
    const s = sweepScript(KEEP);
    expect(s.indexOf('set +e')).toBeGreaterThanOrEqual(0);
    expect(s.indexOf('set +e')).toBeLessThan(s.indexOf('git merge --no-ff'));
  });

  it('does not rely on workflow_run from the token-dispatched deploy (measured: it never fired)', () => {
    const on = KEEP.slice(KEEP.indexOf('\non:'), KEEP.indexOf('\npermissions:'));
    expect(on).not.toMatch(/workflow_run/);
    expect(on).toMatch(/schedule:\s*\n\s*- cron: '7,37 \* \* \* \*'/);
    expect(on).toMatch(/push:\s*\n\s*branches: \[main\]/);
    expect(on).toMatch(/workflow_dispatch:/);
  });

  it('is dispatched wherever an auto-merge is seen landing (auto-merge heal-deploy, deploy-freshness)', () => {
    for (const f of ['auto-merge.yml', 'deploy-freshness.yml']) {
      expect(WF(f), f).toMatch(/gh workflow run keep-prs-current\.yml --repo "\$REPO" --ref main/);
    }
  });

  it('carries its brakes: budget, deadline, job timeout, and a non-cancelling lock', () => {
    // 2, not 6 (DR-1819): six re-pushed branches at once queued 93 jobs behind 20 runners.
    expect(KEEP).toMatch(/MAX_PRS: \$\{\{ inputs\.max_prs \|\| '2' \}\}/);
    expect(KEEP).toMatch(/DEADLINE_MIN: '15'/);
    expect(KEEP).toMatch(/timeout-minutes: 20/);
    expect(KEEP).toMatch(/concurrency:\s*\n\s*group: keep-prs-current\s*\n\s*cancel-in-progress: false/);
  });

  it('CI can be dispatched on a refreshed branch', () => {
    expect(WF('ci.yml')).toMatch(/^ {2}workflow_dispatch:/m);
  });
});

// -----------------------------------------------------------------------------
// The script itself, under `bash -e`, against a real (throwaway) origin.
// -----------------------------------------------------------------------------
function world(script) {
  const root = mkdtempSync(join(tmpdir(), 'keep-current-'));
  const seed = join(root, 'seed');
  mkdirSync(seed);
  const g = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const w = (p, s) => { mkdirSync(dirname(join(seed, p)), { recursive: true }); writeFileSync(join(seed, p), s); };
  g(seed, 'init', '-q', '-b', 'main');
  g(seed, 'config', 'user.email', 't@t'); g(seed, 'config', 'user.name', 't'); g(seed, 'config', 'commit.gpgsign', 'false');
  // A LONG, OLD history (8,000 commits dated 2020): `git log` of a branch then
  // overflows a pipe buffer, which is what made the real run's
  // `git log | grep | head` die with "Broken pipe". 26 idle PR branches sit on it.
  const HISTORY = 8000;
  let fi = '';
  for (let i = 1; i <= HISTORY; i++) {
    const data = `${i}\n`;
    fi += `commit refs/heads/main\nmark :${i}\ncommitter t <t@t> ${1577836800 + i} +0000\ndata 1\nc\n${i > 1 ? `from :${i - 1}\n` : ''}M 644 inline old.txt\ndata ${Buffer.byteLength(data)}\n${data}\n`;
  }
  execFileSync('git', ['fast-import', '--quiet'], { cwd: seed, input: fi });
  g(seed, 'checkout', '-qf', 'main');
  for (let k = 1; k <= 26; k++) g(seed, 'branch', `claude/idle-${k}`, 'main');
  mkdirSync(join(seed, 'scripts'), { recursive: true });
  for (const f of ['business-systems-guard.mjs', 'resolve-ledger-conflicts.mjs']) copyFileSync(join(REPO, 'scripts', f), join(seed, 'scripts', f));
  // business-systems-guard reads the derived pointer from its lib (DR-1477).
  mkdirSync(join(seed, 'scripts', 'lib'), { recursive: true });
  copyFileSync(join(REPO, 'scripts', 'lib', 'decision-pointer.mjs'), join(seed, 'scripts', 'lib', 'decision-pointer.mjs'));
  w('scripts/legibility-guard.mjs', "import { readdirSync, writeFileSync } from 'node:fs';\nconst pages = readdirSync('app/src/pages').sort();\nwriteFileSync('app/src/lib/legibility-health.json', JSON.stringify({ pages }, null, 2) + '\\n');\nconsole.log('# legibility-guard --health');\n");
  w('app/src/pages/a.jsx', '1;\n');
  w('app/src/lib/legibility-health.json', JSON.stringify({ pages: ['a.jsx'] }, null, 2) + '\n');
  w('docs/decisions/DR-0100-a.md', '# a\n');
  w('docs/decisions/INDEX.md', '| [DR-0100](DR-0100-a.md) | a |\n\n**Next ID:** DR-0101.\n');
  g(seed, 'add', '-A'); g(seed, 'commit', '-qm', 'base');
  // PR one: ledger-only conflict. PR two: a third file conflicts too.
  g(seed, 'checkout', '-qb', 'claude/one');
  w('docs/decisions/DR-0101-one.md', '# one\n');
  w('docs/decisions/INDEX.md', '| [DR-0100](DR-0100-a.md) | a |\n| [DR-0101](DR-0101-one.md) | one |\n\n**Next ID:** DR-0102. (DR-0101 = one.)\n');
  g(seed, 'add', '-A'); g(seed, 'commit', '-qm', 'one');
  g(seed, 'checkout', '-qb', 'claude/two', 'main');
  w('app/src/pages/a.jsx', '"two";\n');
  g(seed, 'add', '-A'); g(seed, 'commit', '-qm', 'two');
  // PR three: behind main but merges cleanly (touches neither ledger file).
  g(seed, 'checkout', '-qb', 'claude/three', 'main');
  w('app/src/pages/three.jsx', '3;\n');
  g(seed, 'add', '-A'); g(seed, 'commit', '-qm', 'three');
  g(seed, 'checkout', '-q', 'main');
  w('docs/decisions/DR-0102-main.md', '# main\n');
  w('docs/decisions/INDEX.md', '| [DR-0100](DR-0100-a.md) | a |\n| [DR-0102](DR-0102-main.md) | main |\n\n**Next ID:** DR-0103. (DR-0102 = main.)\n');
  w('app/src/pages/a.jsx', '"main";\n');
  g(seed, 'add', '-A'); g(seed, 'commit', '-qm', 'main');
  g(root, 'clone', '-q', '--bare', seed, 'origin.git');
  g(root, 'clone', '-q', join(root, 'origin.git'), 'runner');
  mkdirSync(join(root, 'bin')); mkdirSync(join(root, 'tmp'));
  // 28 candidates like the real run: the 26 idle ones FIRST (the stub ignores
  // --jq, so this is the worst order), then the two live ones.
  const prs = [...Array.from({ length: 26 }, (_, k) => `${100 + k} claude/idle-${k + 1}`), '1 claude/one', '2 claude/two', '3 claude/three'];
  writeFileSync(join(root, 'prs.txt'), prs.join('\n') + '\n');
  writeFileSync(join(root, 'bin', 'gh'), [
    '#!/bin/bash', 'echo "gh $*" >> "$SIMLOG"',
    'case "$1 $2" in',
    '  "pr list") cat "$PRLIST" ;;',
    '  "pr comment") printf "%s\\n" "${@: -1}" >> "$COMMENTS" ;;',
    '  "api repos/o/r/issues/"*) cat "$COMMENTS" 2>/dev/null ;;',
    'esac', 'exit 0',
  ].join('\n'));
  chmodSync(join(root, 'bin', 'gh'), 0o755);
  writeFileSync(join(root, 'sweep.sh'), script);
  const run = (extra = {}) => spawnSync('bash', ['-e', join(root, 'sweep.sh')], {
    cwd: join(root, 'runner'), encoding: 'utf8',
    env: {
      ...process.env, PATH: `${join(root, 'bin')}:${process.env.PATH}`, SIMLOG: join(root, 'gh.log'),
      PRLIST: join(root, 'prs.txt'), COMMENTS: join(root, 'comments.txt'),
      RUNNER_TEMP: join(root, 'tmp'), GITHUB_STEP_SUMMARY: join(root, 'summary.md'),
      REPO: 'o/r', OWNER: 'o', HAS_PUSH_TOKEN: 'false', ONLY_PR: '', MAX_PRS: '6', IDLE_HOURS: '72', DEADLINE_MIN: '15',
      GIT_AUTHOR_NAME: 'github-actions[bot]', GIT_COMMITTER_NAME: 'github-actions[bot]', ...extra,
    },
  });
  const origin = (...a) => g(root, '--git-dir', join(root, 'origin.git'), ...a);
  // main moves on by one unrelated commit (a new main SHA).
  const advanceMain = () => {
    g(seed, 'checkout', '-q', 'main');
    w('app/src/pages/later.jsx', `${Date.now()};\n`);
    g(seed, 'add', '-A'); g(seed, 'commit', '-qm', 'main moves');
    g(root, '--git-dir', join(root, 'origin.git'), 'fetch', '-q', seed, 'main:main');
    return g(seed, 'rev-parse', 'main').trim();
  };
  return { root, run, origin, advanceMain, log: () => readFileSync(join(root, 'gh.log'), 'utf8'), cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

describe('keep-prs-current — the sweep script under `bash -e`, end to end', () => {
  it('WITHOUT LANE_PUSH_TOKEN: pushes nothing, dispatches nothing, asks the owner once per main commit', () => {
    // Measured 2026-09-25: every token push flipped a PR to "approval
    // required" (#1808, #1800, #1809, #1814, #1803, #1824).
    const w = world(sweepScript(KEEP));
    try {
      const heads = () => ['one', 'two', 'three'].map((b) => w.origin('rev-parse', `claude/${b}`));
      const before = heads();
      const main1 = w.origin('rev-parse', 'main').trim();
      const r = w.run();
      expect(r.status, r.stdout + r.stderr).toBe(0);
      expect(heads()).toEqual(before); // not one branch moved
      expect(w.log()).not.toContain('gh workflow run'); // no CI, no auto-merge dispatch
      expect(r.stdout).toMatch(/#1 claude\/one: conflicts only in the ledger files .*owner asked to merge main/);
      const c1 = w.log().split('\n').filter((l) => l.startsWith('gh pr comment 1 '));
      expect(c1).toHaveLength(1);
      expect(c1[0]).toContain('owner, merge main');
      expect(c1[0]).toContain(main1.slice(0, 8));
      expect(r.stdout).toMatch(/#2 claude\/two: left alone: other files conflict \(app\/src\/pages\/a\.jsx/);
      expect(r.stdout).toMatch(/#3 claude\/three: behind by \d+ but merges cleanly/);
      expect(w.log()).not.toMatch(/gh pr comment 3 /); // clean: main does not require up-to-date
      expect(r.stdout.match(/idle > 72h/g)).toHaveLength(26);
      // Same main commit: no second comment on #1 or #2.
      expect(w.run().status).toBe(0);
      expect(w.log().match(/gh pr comment 1 /g)).toHaveLength(1);
      expect(w.log().match(/gh pr comment 2 /g)).toHaveLength(1);
      // main moves: #1 is told once more, naming the new commit.
      const main2 = w.advanceMain();
      expect(w.run().status).toBe(0);
      const c1b = w.log().split('\n').filter((l) => l.startsWith('gh pr comment 1 '));
      expect(c1b).toHaveLength(2);
      expect(c1b[1]).toContain(main2.slice(0, 8));
      expect(heads()).toEqual(before);
    } finally { w.cleanup(); }
  }, 90000);

  it('WITH LANE_PUSH_TOKEN: pushes the resolved merge, lets the push start CI, dispatches only auto-merge', () => {
    const w = world(sweepScript(KEEP));
    try {
      const threeBefore = w.origin('rev-parse', 'claude/three');
      const r = w.run({ HAS_PUSH_TOKEN: 'true' });
      expect(r.status, r.stdout + r.stderr).toBe(0);
      expect(r.stdout).toMatch(/#1 claude\/one: updated to [0-9a-f]{8} .*CI starts from the push/);
      expect(w.origin('log', '-1', '--format=%s', 'claude/one')).toMatch(/^Merge main into claude\/one/);
      const index = w.origin('show', 'claude/one:docs/decisions/INDEX.md');
      expect(index).toContain('| [DR-0101](DR-0101-one.md) | one |\n| [DR-0102](DR-0102-main.md) | main |');
      // Both sides here still type the old numbered pointer (a branch cut
      // before DR-1477); the resolution writes the derived line instead.
      expect(index).toContain(DERIVED_POINTER);
      expect(w.log()).not.toContain('gh workflow run ci.yml'); // the attributed push starts CI
      expect(w.log()).toContain('gh workflow run auto-merge.yml');
      expect(w.log()).not.toMatch(/gh pr comment 1 /);
      expect(r.stdout).toMatch(/#2 claude\/two: left alone: other files conflict/);
      expect(w.origin('rev-parse', 'claude/three')).toBe(threeBefore); // clean: untouched
      const again = w.run({ HAS_PUSH_TOKEN: 'true' });
      expect(again.stdout).toMatch(/#1 claude\/one: current/);
      expect(w.log().match(/gh pr comment 2 /g)).toHaveLength(1);
    } finally { w.cleanup(); }
  }, 60000);

  it('CATCHES the churn: the push-without-token script moves the branch the owner then has to fight', () => {
    // Remove the no-token guard and the same world shows the defect: the
    // owner's branch is moved by the workflow token.
    const shipped = sweepScript(KEEP).replace(/if \[ "\$HAS_PUSH_TOKEN" != "true" \]; then(\n\s*main_sha=)/, 'if false; then$1');
    expect(shipped).not.toBe(sweepScript(KEEP)); // the substitution took
    const w = world(shipped);
    try {
      const before = w.origin('rev-parse', 'claude/one');
      expect(w.run().status).toBe(0);
      expect(w.origin('rev-parse', 'claude/one')).not.toBe(before);
    } finally { w.cleanup(); }
  }, 60000);

  it('a clean PR listed first does not spend the budget a conflicted PR behind it needs (run 36087218396)', () => {
    const w = world(sweepScript(KEEP));
    try {
      writeFileSync(join(w.root, 'prs.txt'), '3 claude/three\n1 claude/one\n');
      const r = w.run({ MAX_PRS: '1', HAS_PUSH_TOKEN: 'true' });
      expect(r.status, r.stdout + r.stderr).toBe(0);
      expect(r.stdout).toMatch(/#3 claude\/three: behind by \d+ but merges cleanly/);
      expect(r.stdout).toMatch(/#1 claude\/one: updated to [0-9a-f]{8}/);
      expect(r.stdout).not.toMatch(/budget reached/);
    } finally { w.cleanup(); }
  }, 60000);

  it('orders the candidates most-recently-updated first, so the budget reaches live PRs', () => {
    expect(sweepScript(KEEP)).toMatch(/--jq "sort_by\(\.updatedAt\) \| reverse \| \.\[\]/);
  });

  // The two scripts that ran on main 75402c9f (runs 36079894560 / 36079894564):
  // no `set +e`, and the idle check piped `git log` into `grep | head`.
  const SHIPPED_IDLE = `              last_human=$(git log --format='%ct %an' "origin/$b" | grep -v -E '^[0-9]+ github-actions' | head -1 | cut -d' ' -f1)`;
  const asShipped = (s) => s
    .replace(/^set \+e$/m, ': no set +e')
    .replace(/^( *)git log -n 200 .*\n.*last_human=.*$/m, (_, pad) => pad + SHIPPED_IDLE.trimStart());

  it('CATCHES run 2\'s death: the shipped idle check dies of a broken pipe under -e/pipefail before any PR', () => {
    const shipped = asShipped(sweepScript(KEEP));
    expect(shipped).toContain("| grep -v -E '^[0-9]+ github-actions' | head -1"); // the substitution took
    const w = world(shipped);
    try {
      const r = w.run();
      expect(r.status).not.toBe(0);
      expect(r.stdout).toMatch(/Candidates: 29/);
      expect(r.stdout).not.toMatch(/^#/m); // died before touching a single PR
    } finally { w.cleanup(); }
  }, 60000);

  it('CATCHES run 1\'s death: without `set +e` the first conflicting merge ends the run', () => {
    const w = world(sweepScript(KEEP).replace(/^set \+e$/m, ': no set +e'));
    try {
      const r = w.run();
      expect(r.status).not.toBe(0);
      expect(r.stdout).not.toMatch(/claude\/one: updated/);
    } finally { w.cleanup(); }
  }, 60000);
});
