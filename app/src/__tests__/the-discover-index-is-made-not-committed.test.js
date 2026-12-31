// =============================================================================
// The Discover index is made where the app runs, never committed (DR-1889)
// =============================================================================
// MEASURED 2026-12-15: 15 open lesson pull requests landed one after another in
// a simulation; 6 collided in learn-discover-index.json, because two lessons of
// one course each add a line at the same place in its catalog-order section. A
// file nobody commits cannot collide. This pins the step that makes it
// (scripts/ensure-learn-discover-index.mjs) and every place that step is wired.
//
// The stand-in deriver and vite-node are the same shape the-discover-index-
// resolves-itself.test.js uses. Proven to catch: a missing index, a lesson
// newer than the index, and a deriver that fails are each shown.
import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, chmodSync, existsSync, utimesSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { ensureDiscoverIndex, whyDerive, INDEX, SHELF, DERIVER, SOURCES } from '../../../scripts/ensure-learn-discover-index.mjs';

const REPO = join(__dirname, '..', '..', '..');
const read = (p) => readFileSync(join(REPO, p), 'utf8');

const STAND_IN = [
  "import { readdirSync, writeFileSync } from 'node:fs';",
  "const lessons = readdirSync('src/lib').filter((n) => n.endsWith('.js')).sort();",
  "writeFileSync('src/lib/learn-shelf.json', '{}');",
  "writeFileSync('src/lib/trivia-questions.json', '[]');", // DR-2598
  "writeFileSync('src/lib/lesson-points.json', '{}');",
  "writeFileSync('src/lib/learn-discover-index.json', JSON.stringify({ lessons }) + '\\n');",
  'console.log(`wrote ${lessons.length} lessons`);',
].join('\n');

function makeRoot({ deriver = STAND_IN } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'ensure-index-'));
  const w = (p, s) => {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), s);
  };
  w(DERIVER, deriver);
  w('scripts/learn-discover-weights.json', '{}\n');
  w('app/node_modules/.bin/vite-node', '#!/bin/sh\nexec node "$@"\n');
  chmodSync(join(dir, 'app/node_modules/.bin/vite-node'), 0o755);
  w('app/public/lesson-first/made.txt', '');
  w('app/src/lib/a.js', 'export default 1;\n');
  return { dir, w, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}
const quiet = { log: () => {} };
const lessons = (dir) => JSON.parse(readFileSync(join(dir, INDEX), 'utf8')).lessons;

describe('the Discover index is made, not committed (DR-1889)', () => {
  it('a clean checkout has no index: it is derived from the lessons', () => {
    const r = makeRoot();
    try {
      expect(whyDerive(r.dir)).toBe('the index is not here yet');
      expect(ensureDiscoverIndex(r.dir, quiet).derived).toBe(true);
      expect(lessons(r.dir)).toEqual(['a.js']);
    } finally {
      r.cleanup();
    }
  });

  it('a current index is left alone, so a second run costs nothing', () => {
    const r = makeRoot();
    try {
      ensureDiscoverIndex(r.dir, quiet);
      expect(whyDerive(r.dir)).toBe(null);
      expect(ensureDiscoverIndex(r.dir, quiet)).toEqual({ derived: false, why: 'current' });
    } finally {
      r.cleanup();
    }
  });

  it('the shelf is made with it, and a missing one is made again (DR-2459)', () => {
    const r = makeRoot();
    try {
      ensureDiscoverIndex(r.dir, quiet);
      rmSync(join(r.dir, SHELF));
      expect(whyDerive(r.dir)).toBe('the shelf is not here yet');
      expect(ensureDiscoverIndex(r.dir, quiet).derived).toBe(true);
      expect(existsSync(join(r.dir, SHELF))).toBe(true);
    } finally {
      r.cleanup();
    }
  });

  it('a lesson newer than the index makes it stale, and the new lesson is in the next one', () => {
    const r = makeRoot();
    try {
      ensureDiscoverIndex(r.dir, quiet);
      r.w('app/src/lib/b.js', 'export default 2;\n');
      const later = new Date(Date.now() + 5000);
      utimesSync(join(r.dir, 'app/src/lib/b.js'), later, later);
      expect(whyDerive(r.dir)).toBe('app/src/lib changed after the index was made');
      expect(ensureDiscoverIndex(r.dir, quiet).derived).toBe(true);
      expect(lessons(r.dir)).toEqual(['a.js', 'b.js']);
    } finally {
      r.cleanup();
    }
  });

  it('the index is never its own reason to be stale', () => {
    expect(SOURCES).toContain('app/src/lib');
    const r = makeRoot();
    try {
      ensureDiscoverIndex(r.dir, quiet);
      const later = new Date(Date.now() + 5000);
      utimesSync(join(r.dir, INDEX), later, later);
      expect(whyDerive(r.dir)).toBe(null);
    } finally {
      r.cleanup();
    }
  });

  it('a deriver that fails stops the run with its own words, and leaves no index behind as if made', () => {
    const r = makeRoot({ deriver: "console.error('lesson module failed to import'); process.exit(3);\n" });
    try {
      expect(() => ensureDiscoverIndex(r.dir, quiet)).toThrow(/exited 3[\s\S]*lesson module failed to import/);
      expect(existsSync(join(r.dir, INDEX))).toBe(false);
    } finally {
      r.cleanup();
    }
  });

  it('is wired where the app is run, built and tested, and in the CI leg that does none of those', () => {
    const pkg = JSON.parse(read('app/package.json')).scripts;
    expect(pkg.predev).toContain('ensure-learn-discover-index.mjs');
    expect(pkg.prebuild).toContain('ensure-learn-discover-index.mjs');
    expect(read('app/vitest.config.js')).toMatch(/globalSetup: \[[^\]]*ensure-learn-discover-index\.mjs/);
    expect(read('.github/workflows/ci.yml')).toMatch(/- run: node \.\.\/scripts\/ensure-learn-discover-index\.mjs/);
  });

  it('this very run was given a real index before any test loaded', () => {
    const made = JSON.parse(read(INDEX));
    expect(made.lessons.length).toBeGreaterThan(1000);
    expect(whyDerive()).toBe(null);
  });
});
