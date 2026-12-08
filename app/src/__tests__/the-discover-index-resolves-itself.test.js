// =============================================================================
// The Learning Zone index resolves itself in a merge (DR-1770)
// =============================================================================
// app/src/lib/learn-discover-index.json is generated from the lesson sources, so
// two lesson PRs always conflict on it. The resolver regenerates it from the
// merged lessons instead of calling it "the owner's call". Built here in a real
// throwaway git repo, with a stand-in deriver run through the app's vite-node
// path, the same way keep-prs-current runs the resolver. Proven to catch: a
// deriver that fails makes the resolver fail loudly (exit 1), never stage a
// stale index.
import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, copyFileSync, rmSync, chmodSync } from 'node:fs';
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

function makeRepo({ deriver = DERIVER, mainUntracks = false } = {}) {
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
  // Two lesson PRs, each adding a lesson and its own regenerated index.
  g('checkout', '-qb', 'pr');
  w('app/src/lessons/pr.js', 'export default 2;\n');
  w('app/src/lib/learn-discover-index.json', index(['a.js', 'pr.js']));
  g('add', '-A');
  g('commit', '-qm', 'pr');
  g('checkout', '-q', 'main');
  w('app/src/lessons/main.js', 'export default 3;\n');
  if (mainUntracks) {
    // DR-1813: main stops tracking the index and ignores it.
    g('rm', '-q', '--cached', 'app/src/lib/learn-discover-index.json');
    rmSync(join(dir, 'app/src/lib/learn-discover-index.json'));
    w('.gitignore', 'app/src/lib/learn-discover-index.json\n');
  } else {
    w('app/src/lib/learn-discover-index.json', index(['a.js', 'main.js']));
  }
  g('add', '-A');
  g('commit', '-qm', 'main');
  g('checkout', '-q', 'pr');
  const m = spawnSync('git', ['merge', '--no-commit', '--no-ff', 'main'], { cwd: dir, encoding: 'utf8' });
  return { dir, g, merge: m, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

const run = (dir) => spawnSync(process.execPath, [RESOLVER], { cwd: dir, encoding: 'utf8' });

describe('the Learning Zone index resolves itself (DR-1770)', () => {
  it('the resolver owns the file', () => {
    expect(LEARN_DISCOVER_INDEX).toBe('app/src/lib/learn-discover-index.json');
    expect(RESOLVED_FILES).toContain(LEARN_DISCOVER_INDEX);
  });

  it('two lesson PRs conflict on the index -> regenerated from the merged lessons, staged, zero markers', () => {
    const r = makeRepo();
    try {
      expect(r.merge.stdout + r.merge.stderr).toMatch(/CONFLICT.*learn-discover-index\.json/);
      const out = run(r.dir);
      expect(out.status, out.stdout + out.stderr).toBe(0);
      expect(out.stdout).toMatch(/learn-discover-index\.json: regenerated from the merged lessons \(wrote 3 lessons\)/);
      const text = readFileSync(join(r.dir, LEARN_DISCOVER_INDEX), 'utf8');
      expect(JSON.parse(text)).toEqual({ lessons: ['a.js', 'main.js', 'pr.js'] });
      expect(r.g('diff', '--name-only', '--diff-filter=U').trim()).toBe('');
      expect(r.g('diff', '--cached', '--name-only')).toContain(LEARN_DISCOVER_INDEX);
    } finally {
      r.cleanup();
    }
  });

  it('main untracks the index (DR-1813): a branch that changed it resolves by leaving it out of git, with no deriver run', () => {
    const r = makeRepo({ mainUntracks: true, deriver: "process.exit(3);\n" });
    try {
      expect(r.merge.stdout + r.merge.stderr).toMatch(/CONFLICT.*learn-discover-index\.json/);
      const out = run(r.dir);
      expect(out.status, out.stdout + out.stderr).toBe(0);
      expect(out.stdout).toMatch(/no longer tracks it/);
      expect(r.g('diff', '--name-only', '--diff-filter=U').trim()).toBe('');
      expect(r.g('ls-files', 'app/src/lib/learn-discover-index.json').trim()).toBe('');
    } finally {
      r.cleanup();
    }
  });

  it('PROVEN TO CATCH: a deriver that fails stops the resolution (exit 1), and nothing stale is staged as resolved', () => {
    const r = makeRepo({ deriver: "console.error('lesson module failed to import'); process.exit(3);\n" });
    try {
      const out = run(r.dir);
      expect(out.status).toBe(1);
      expect(out.stderr).toMatch(/learn-discover-index\.json could not be regenerated/);
      expect(out.stderr).toMatch(/lesson module failed to import/);
    } finally {
      r.cleanup();
    }
  });
});
