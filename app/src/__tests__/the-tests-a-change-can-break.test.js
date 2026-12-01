// @vitest-environment node
// =============================================================================
// the tests a change can break (DR-1771)
// =============================================================================
// Three times on 2026-12-01 I pushed and CI found a test I could have run. The
// full suite is 80 minutes (2189 files, 41,401 tests, measured), so "run
// everything" is not a rule anyone keeps; selection is the fix.
//
// `vitest --changed` covers the module graph. The cases that actually bit are
// the ones it cannot see: a test that reads a source file as DATA. Both shapes
// are pinned below against the REAL repository, not fixtures, because a selector
// that works on a fixture and misses the live tree is the false green this whole
// night was about.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { patternsFor, selectTests, GENERIC, COLLECTIONS } from '../../../scripts/tests-touching.mjs';

const ROOT = join(__dirname, '..', '..', '..');
const walk = (dir, out = []) => {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) {
      if (e !== 'node_modules') walk(p, out);
    } else if (/\.test\.(js|jsx)$/.test(e)) out.push(p);
  }
  return out;
};
const TESTS = walk(join(ROOT, 'app', 'src'));
const read = (f) => readFileSync(f, 'utf8');
const pick = (changed) => selectTests(changed, TESTS, read);

describe('the selector sees both shapes, on the real tree', () => {
  it('PROVEN TO CATCH: an IMPORTED component reaches the three files the UI flip broke', () => {
    const got = pick(['app/src/components/ChurchLearn.jsx']);
    for (const name of ['lesson-downloads', 'read-is-credited-on-evidence', 'the-level-is-picked-before-the-lesson-starts']) {
      expect(
        got.some((t) => t.includes(name)),
        `${name} must be selected`
      ).toBe(true);
    }
  });

  it('PROVEN TO CATCH: a file read as DATA, which no module graph links', () => {
    // sov91 readFileSync's this path as a string; it imports nothing from it.
    const got = pick(['infra/nas-lesson-builder/lesson_writer.py']);
    expect(got.some((t) => t.includes('sovereign-ai-sov91-verses'))).toBe(true);
    const sov = read(join(ROOT, 'app/src/__tests__/sovereign-ai-sov91-verses.test.js'));
    expect(sov, 'if sov91 ever IMPORTS it, this case stops proving the data shape').not.toMatch(/import .*lesson_writer/);
  });

  it('PROVEN TO CATCH: a new record, whose readers never spell the folder as one string', () => {
    // decision-chain builds join(__dirname,'..','..','..','docs','decisions').
    const got = pick(['docs/decisions/DR-9999-a-record-that-does-not-exist.md']);
    expect(got.some((t) => t.includes('decision-chain'))).toBe(true);
    const dc = read(join(ROOT, 'app/src/__tests__/decision-chain.test.js'));
    expect(dc, 'the whole point is that the path is assembled, not written out').not.toContain('docs/decisions');
  });

  it('a changed test file always runs, whatever it reads', () => {
    expect(pick(['app/src/__tests__/decision-chain.test.js'])).toContain('app/src/__tests__/decision-chain.test.js');
  });

  it('PROVEN TO CATCH: without the collection rule the new record selects nothing', () => {
    const kept = [...COLLECTIONS];
    try {
      COLLECTIONS.length = 0;
      const got = pick(['docs/decisions/DR-9999-a-record-that-does-not-exist.md']);
      // THIS file is selected either way, because it writes that path out as a
      // string — which is the selector being right about its own text. What the
      // collection rule buys is the reader that never spells the folder at all.
      expect(
        got.filter((t) => !t.includes('the-tests-a-change-can-break')),
        'without the collection rule the records readers are invisible'
      ).toEqual([]);
    } finally {
      COLLECTIONS.length = 0;
      COLLECTIONS.push(...kept);
    }
  });

  it('the generic names are refused, or one package.json selects the world', () => {
    expect(patternsFor('app/package.json')).toEqual(['app/package.json']);
    expect(GENERIC.has('package-lock.json')).toBe(true);
    // and a real source file DOES offer its basename
    expect(patternsFor('app/src/lib/learn-destination.js')).toContain('learn-destination.js');
  });

  it('it stays a selector, not the whole suite: a narrow change picks few', () => {
    const got = pick(['app/src/lib/learn-destination.js']);
    expect(got.length).toBeGreaterThan(0);
    expect(got.length, `a one-file change selected ${got.length} of ${TESTS.length}`).toBeLessThan(TESTS.length / 20);
  });

  it('every test path it returns is a file that exists', () => {
    for (const t of pick(['app/src/lib/learn-destination.js'])) {
      expect(() => statSync(join(ROOT, t)), t).not.toThrow();
      expect(relative(ROOT, join(ROOT, t))).toBe(t);
    }
  });
});
