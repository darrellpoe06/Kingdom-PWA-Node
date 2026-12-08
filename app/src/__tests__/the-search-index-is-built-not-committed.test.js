// =============================================================================
// The Learn search index is built, never committed (DR-1813)
// =============================================================================
// Measured 2026-12-08: all 55 pairs of the eleven open lesson PRs conflicted on
// app/src/lib/learn-discover-index.json, a file every lesson regenerated. A
// derived file that is not in git cannot conflict. These read the REAL repo.
import { describe, it, expect } from 'vitest';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, utimesSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { INDEX, DERIVER, whyBuild } from '../../../scripts/ensure-learn-discover-index.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

describe('the index is out of git', () => {
  it('git does not track it, and .gitignore names it', () => {
    expect(execFileSync('git', ['ls-files', '--', INDEX], { cwd: ROOT, encoding: 'utf8' }).trim()).toBe('');
    expect(read('.gitignore').split('\n')).toContain(INDEX);
  });

  it('a build, a dev server, a test run and the CI guards each build it first', () => {
    const pkg = JSON.parse(read('app/package.json')).scripts;
    expect(pkg.prebuild).toContain('ensure-learn-discover-index.mjs');
    expect(pkg.predev).toContain('ensure-learn-discover-index.mjs');
    expect(read('app/vitest.config.js')).toContain('./vitest.discover-index.js');
    expect(read('.github/workflows/ci.yml')).toMatch(/run: node \.\.\/scripts\/ensure-learn-discover-index\.mjs --force/);
  });
});

describe('when it is built', () => {
  const tree = () => {
    const dir = mkdtempSync(join(tmpdir(), 'ensure-idx-'));
    for (const p of [DERIVER, 'app/src/lib/a-class.js']) {
      mkdirSync(dirname(join(dir, p)), { recursive: true });
      writeFileSync(join(dir, p), 'x');
    }
    const at = (p, secs) => utimesSync(join(dir, p), secs, secs);
    at(DERIVER, 1000);
    at('app/src/lib/a-class.js', 1000);
    return { dir, at };
  };

  it('missing: built. Present and newer than every lesson: left alone', () => {
    const { dir, at } = tree();
    try {
      expect(whyBuild(dir)).toBe('it is not there');
      writeFileSync(join(dir, INDEX), '{}');
      at(INDEX, 2000);
      expect(whyBuild(dir)).toBe('');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('PROVEN TO CATCH: a lesson edited after the index was built makes it stale', () => {
    const { dir, at } = tree();
    try {
      writeFileSync(join(dir, INDEX), '{}');
      at(INDEX, 2000);
      at('app/src/lib/a-class.js', 3000);
      expect(whyBuild(dir)).toBe('a lesson or the deriver is newer than it');
      expect(whyBuild(dir, { force: true })).toBe('asked to');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
