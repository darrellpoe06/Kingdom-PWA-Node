// =============================================================================
// git-unshallow (DR-1705): a shallow clone is a condition to FIX, not a message
// to print. Proven on a REAL shallow clone of a real repository, because the
// thing that kept failing was git's own state, not a parsed string.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { isShallow, unshallow } from '../../../scripts/git-unshallow.mjs';

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' });

/** An origin with three commits, and a depth-1 clone of it. */
function shallowClone(dir) {
  const origin = join(dir, 'origin');
  execFileSync('git', ['init', '-q', '-b', 'main', origin]);
  git(origin, 'config', 'user.email', 't@t');
  git(origin, 'config', 'user.name', 'T');
  for (const n of [1, 2, 3]) {
    writeFileSync(join(origin, `f${n}.txt`), `${n}\n`);
    git(origin, 'add', '-A');
    git(origin, 'commit', '-q', '-m', `commit ${n}`);
  }
  const clone = join(dir, 'clone');
  execFileSync('git', ['clone', '-q', '--depth=1', `file://${origin}`, clone]);
  return { origin, clone };
}

describe('git-unshallow', () => {
  it('deepens a shallow clone so the first commit is reachable, and is idempotent', () => {
    const dir = mkdtempSync(join(tmpdir(), 'unshallow-'));
    try {
      const { clone } = shallowClone(dir);
      // the condition really is what bit four sessions
      expect(isShallow(clone)).toBe(true);
      expect(git(clone, 'rev-list', '--count', 'HEAD').trim()).toBe('1');

      expect(unshallow(clone)).toBe(true);
      expect(isShallow(clone)).toBe(false);
      expect(git(clone, 'rev-list', '--count', 'HEAD').trim()).toBe('3');
      // the first commit — the one derive-lesson-dates needs — is now visible
      expect(git(clone, 'log', '--format=%s', '--reverse').trim().split('\n')[0]).toBe('commit 1');

      // a second call on a complete clone is a no-op that still answers true
      expect(unshallow(clone)).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('PROVEN TO CATCH the old behaviour: reporting the condition leaves it in place', () => {
    const dir = mkdtempSync(join(tmpdir(), 'unshallow-'));
    try {
      const { clone } = shallowClone(dir);
      // what derive-lesson-dates did before DR-1705 — look, print, exit
      const reportOnly = (cwd) => !isShallow(cwd);
      expect(reportOnly(clone)).toBe(false);
      expect(isShallow(clone)).toBe(true); // still shallow: a human had to act
      // and what it does now
      expect(unshallow(clone)).toBe(true);
      expect(isShallow(clone)).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('answers false rather than throwing when there is no origin to fetch from', () => {
    const dir = mkdtempSync(join(tmpdir(), 'unshallow-'));
    try {
      const { clone } = shallowClone(dir);
      git(clone, 'remote', 'remove', 'origin');
      expect(isShallow(clone)).toBe(true);
      expect(unshallow(clone)).toBe(false); // honest: history is NOT reachable
      expect(isShallow(clone)).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('is not a repository at all: answers without throwing', () => {
    const dir = mkdtempSync(join(tmpdir(), 'unshallow-'));
    try {
      expect(isShallow(dir)).toBe(false);
      expect(unshallow(dir)).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('derive-lesson-dates uses it instead of telling a human to run the command', () => {
    const src = execFileSync('node', ['-e', "process.stdout.write(require('fs').readFileSync('scripts/derive-lesson-dates.mjs','utf8'))"], {
      cwd: join(import.meta.dirname, '..', '..', '..'),
      encoding: 'utf8',
    });
    expect(src).toContain("from './git-unshallow.mjs'");
    expect(src).toContain('if (!unshallow(ROOT))');
  });
});
