// =============================================================================
// The Learning Zone index leaves a branch that still carries it (DR-1770, DR-1889)
// =============================================================================
// app/src/lib/learn-discover-index.json is generated from the lesson sources.
// DR-1770 had the resolver regenerate it when two lesson PRs conflicted on it.
// DR-1889 stopped committing it at all: it is derived wherever the app is
// built, tested or run. So main no longer holds the file, and a branch written
// before that still does. The two meet in a modify/delete conflict, and the
// resolver answers it the only way there is: the file leaves the branch.
// Built here in a real throwaway git repo, the way keep-prs-current runs the
// resolver. Proven to catch: the conflict is shown to be there first.
import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, copyFileSync, rmSync, chmodSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { RESOLVED_FILES, LEARN_DISCOVER_INDEX, DERIVED_POINTER } from '../../../scripts/resolve-ledger-conflicts.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..', '..', '..');
const RESOLVER = join(REPO, 'scripts/resolve-ledger-conflicts.mjs');

// The stand-in deriver: the index lists every lesson file, sorted (cwd app/, as the real one runs).
const DERIVER = [
  "import { readdirSync, writeFileSync } from 'node:fs';",
  "const lessons = readdirSync('src/lessons').sort();",
  "writeFileSync('src/lib/learn-discover-index.json', JSON.stringify({ lessons }, null, 2) + '\\n');",
  'console.log(`wrote ${lessons.length} lessons`);',
].join('\n');
const index = (lessons) => JSON.stringify({ lessons }, null, 2) + '\n';

function makeRepo({ deriver = DERIVER } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'discover-e2e-'));
  const g = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const w = (p, s) => {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), s);
  };
  g('init', '-q', '-b', 'main');
  g('config', 'user.email', 't@t');
  g('config', 'user.name', 't');
  g('config', 'commit.gpgsign', 'false');
  mkdirSync(join(dir, 'scripts/lib'), { recursive: true });
  copyFileSync(join(REPO, 'scripts/business-systems-guard.mjs'), join(dir, 'scripts/business-systems-guard.mjs'));
  copyFileSync(join(REPO, 'scripts/lib/decision-pointer.mjs'), join(dir, 'scripts/lib/decision-pointer.mjs'));
  w('docs/decisions/DR-0100-a.md', '# a\n');
  w('docs/decisions/INDEX.md', `| [DR-0100](DR-0100-a.md) | a |\n\n${DERIVED_POINTER}\n`);
  w('scripts/derive-learn-discover-index.mjs', deriver);
  // The app's vite-node, as npm ci would leave it: here it simply runs node.
  w('app/node_modules/.bin/vite-node', '#!/bin/sh\nexec node "$@"\n');
  chmodSync(join(dir, 'app/node_modules/.bin/vite-node'), 0o755);
  w('app/src/lessons/a.js', 'export default 1;\n');
  w('app/src/lib/learn-discover-index.json', index(['a.js']));
  g('add', '-A');
  g('commit', '-qm', 'base');
  // A lesson PR written before DR-1889: it adds a lesson and its own index.
  g('checkout', '-qb', 'pr');
  w('app/src/lessons/pr.js', 'export default 2;\n');
  w('app/src/lib/learn-discover-index.json', index(['a.js', 'pr.js']));
  g('add', '-A');
  g('commit', '-qm', 'pr');
  // Main after DR-1889: another lesson landed, and the index is no longer kept.
  g('checkout', '-q', 'main');
  w('app/src/lessons/main.js', 'export default 3;\n');
  g('rm', '-q', 'app/src/lib/learn-discover-index.json');
  w('.gitignore', 'app/src/lib/learn-discover-index.json\n');
  g('add', '-A');
  g('commit', '-qm', 'main');
  g('checkout', '-q', 'pr');
  const m = spawnSync('git', ['merge', '--no-commit', '--no-ff', 'main'], { cwd: dir, encoding: 'utf8' });
  return { dir, g, merge: m, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

const run = (dir) => spawnSync(process.execPath, [RESOLVER], { cwd: dir, encoding: 'utf8' });

describe('the Learning Zone index leaves a branch that still carries it (DR-1770, DR-1889)', () => {
  it('the resolver owns the file', () => {
    expect(LEARN_DISCOVER_INDEX).toBe('app/src/lib/learn-discover-index.json');
    expect(RESOLVED_FILES).toContain(LEARN_DISCOVER_INDEX);
  });

  it('a branch that still carries the index meets main -> the file leaves the branch, nothing left unmerged', () => {
    const r = makeRepo();
    try {
      expect(r.merge.stdout + r.merge.stderr, 'the conflict is really there first').toMatch(/CONFLICT.*learn-discover-index\.json/);
      expect(r.g('diff', '--name-only', '--diff-filter=U')).toContain(LEARN_DISCOVER_INDEX);
      const out = run(r.dir);
      expect(out.status, out.stdout + out.stderr).toBe(0);
      expect(out.stdout).toMatch(/learn-discover-index\.json: derived, not committed \(DR-1889\); removed from this branch/);
      expect(r.g('diff', '--name-only', '--diff-filter=U').trim()).toBe('');
      expect(r.g('ls-files', '--', LEARN_DISCOVER_INDEX).trim(), 'the branch no longer tracks it').toBe('');
      expect(existsSync(join(r.dir, LEARN_DISCOVER_INDEX)), 'the stale working copy is gone, so the next run derives it').toBe(false);
      expect(existsSync(join(r.dir, 'app/src/lessons/pr.js')) && existsSync(join(r.dir, 'app/src/lessons/main.js')), 'both lessons are kept').toBe(true);
    } finally {
      r.cleanup();
    }
  });

  it('the repository does not track the index, and names it as ignored', () => {
    const tracked = execFileSync('git', ['ls-files', '--', LEARN_DISCOVER_INDEX], { cwd: REPO, encoding: 'utf8' }).trim();
    expect(tracked, 'a committed index is what made lessons collide').toBe('');
    expect(readFileSync(join(REPO, '.gitignore'), 'utf8').split('\n')).toContain(LEARN_DISCOVER_INDEX);
  });
});
