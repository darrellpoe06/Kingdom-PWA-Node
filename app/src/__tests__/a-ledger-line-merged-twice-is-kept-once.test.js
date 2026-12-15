// =============================================================================
// a-ledger-line-merged-twice-is-kept-once.test.js (DR-1886)
//
// A lesson rides two branches. Each places its usage-ledger line at a slot read
// from the id, and the table is a different length on each side. When both
// reach one tree, git merges the file cleanly as text and the line stands
// twice. MEASURED 2026-12-15 on #3120: L386, L388 and L398, a CI cycle each.
//
// PROVEN TO CATCH: the first test builds that merge with real git and shows the
// doubled line is really there before the resolver touches it.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { dropDoubledUsageEntries, resolveInTree, USAGE_LEDGER } from '../../../scripts/resolve-ledger-conflicts.mjs';

const entry = (id, extra = {}) => ({ id, date: '2026-12-15', task: `task ${id}`, drs: ['DR-1886'], ...extra });
const ledgerText = (entries) => `${JSON.stringify({ entries, sessions: [] }, null, 2)}\n`;
const ids = (text) => JSON.parse(text).entries.map((e) => e.id);

function repoWithADoubledLine() {
  const dir = mkdtempSync(join(tmpdir(), 'doubled-'));
  const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const write = (entries) => {
    mkdirSync(join(dir, 'app/src/lib'), { recursive: true });
    writeFileSync(join(dir, USAGE_LEDGER), ledgerText(entries));
  };
  const base = Array.from({ length: 12 }, (_, i) => entry(`base-${i}`));
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 'test@example.invalid');
  git('config', 'user.name', 'test');
  write(base);
  git('add', '-A');
  git('commit', '-q', '-m', 'base');
  // The carrying branch places the lesson's line near the top.
  git('checkout', '-q', '-b', 'carry');
  write([...base.slice(0, 2), entry('lesson-x'), ...base.slice(2)]);
  git('commit', '-qam', 'carry the lesson');
  // The lesson's own branch lands on main with the same line near the bottom.
  git('checkout', '-q', 'main');
  write([...base.slice(0, 9), entry('lesson-x'), ...base.slice(9)]);
  git('commit', '-qam', 'the lesson lands alone');
  git('checkout', '-q', 'carry');
  git('merge', '--no-commit', '--no-ff', 'main');
  return { dir, git };
}

describe('a ledger line that reaches one tree by two branches is kept once (DR-1886)', () => {
  it('git merges the two placements cleanly, and the resolver then keeps one', () => {
    const { dir, git } = repoWithADoubledLine();
    try {
      expect(git('diff', '--name-only', '--diff-filter=U').trim(), 'git reports no conflict at all').toBe('');
      const before = readFileSync(join(dir, USAGE_LEDGER), 'utf8');
      expect(
        ids(before).filter((i) => i === 'lesson-x'),
        'the line stands twice'
      ).toHaveLength(2);

      const said = [];
      // The exit code is not read: this bare repo holds none of the house guards
      // the resolver runs last, so it ends in FAIL after the drop is done.
      resolveInTree(dir, { log: (m) => said.push(m), err: (m) => said.push(m) });
      const after = readFileSync(join(dir, USAGE_LEDGER), 'utf8');
      expect(
        ids(after).filter((i) => i === 'lesson-x'),
        'one is kept'
      ).toHaveLength(1);
      expect(ids(after), 'nothing else is lost').toHaveLength(13);
      expect(said.join('\n')).toMatch(/stood twice with the same content, one kept \(entries\/lesson-x\)/);
      expect(git('diff', '--name-only').trim(), 'the kept ledger is staged, so the merge commit carries it').toBe('');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('keeps the first of two identical entries and leaves the order of the rest', () => {
    const r = dropDoubledUsageEntries(ledgerText([entry('a'), entry('b'), entry('c'), entry('b')]));
    expect(r.dropped).toEqual(['entries/b']);
    expect(r.differ).toEqual([]);
    expect(ids(r.text)).toEqual(['a', 'b', 'c']);
  });

  it('never folds two entries that share an id but say different things', () => {
    const r = dropDoubledUsageEntries(ledgerText([entry('a'), entry('b'), entry('b', { wallClockHours: 3 })]));
    expect(r.dropped).toEqual([]);
    expect(r.differ, 'two claims: a hand reads both').toEqual(['entries/b']);
    expect(ids(r.text), 'both are left in place').toEqual(['a', 'b', 'b']);
  });

  it('returns a clean ledger byte for byte', () => {
    const text = ledgerText([entry('a'), entry('b')]);
    const r = dropDoubledUsageEntries(text);
    expect(r.text).toBe(text);
    expect(r.dropped).toEqual([]);
  });
});
