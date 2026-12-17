// =============================================================================
// Two decision PRs merge without a conflict (DR-1602)
// =============================================================================
// GitHub's PR merge runs no merge driver (tested 2026-11-19: `merge=union` on
// INDEX.md still conflicted, #2815), so two rows appended at the end of the live
// table always collide. scripts/index-row.mjs places a row at a slot read from
// its own id; business-systems-guard and the usage-ledger check refuse a new row
// or entry in the tail. Proven here with REAL git merges of the real INDEX.md
// and ledger, with no merge driver configured, which is what GitHub does.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { placeRow, tailFindings, liveTable, PLACED_FROM } from '../../../scripts/index-row.mjs';
import { TAIL_ROWS } from '../../../scripts/lib/decision-pointer.mjs';
import { placementIndex, tailEntryFindings, TAIL_GUARD } from '../../../scripts/ai-usage-ledger.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const INDEX = readFileSync(join(ROOT, 'docs/decisions/INDEX.md'), 'utf8');
const LEDGER = readFileSync(join(ROOT, 'app/src/lib/ai-usage-ledger.json'), 'utf8');
const row = (n) => `| [DR-${n}](DR-${n}-x.md) | **Row ${n}.** test | accepted | A | test | TEST |`;
const entry = (n) => ({
  id: `t-${n}`,
  date: '2026-11-19',
  task: 't',
  drs: [`DR-${n}`],
  prs: [],
  model: 'unrecorded',
  tokens: null,
  costUsd: null,
  wallClockHours: 0,
  estimateWithoutAiHours: 0,
  notes: '',
});

/** Append at the tail of the live table: what every branch did before. */
function appendRow(text, r) {
  const lines = text.split('\n');
  const [, last] = liveTable(lines);
  lines.splice(last + 1, 0, r);
  return lines.join('\n');
}
function placeEntry(raw, e) {
  const d = JSON.parse(raw);
  d.entries.splice(placementIndex(e.id, d.entries.length), 0, e);
  return JSON.stringify(d, null, 2) + '\n';
}
function appendEntry(raw, e) {
  const d = JSON.parse(raw);
  d.entries.push(e);
  return JSON.stringify(d, null, 2) + '\n';
}

/** Two branches off one base, each writing its files; returns whether `git merge` is clean. */
function mergesClean(sideA, sideB) {
  const dir = mkdtempSync(join(tmpdir(), 'ledger-'));
  const git = (...a) => execFileSync('git', a, { cwd: dir, stdio: 'pipe' }).toString();
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 't@t');
  git('config', 'user.name', 't');
  mkdirSync(join(dir, 'd'));
  writeFileSync(join(dir, 'd/INDEX.md'), INDEX);
  writeFileSync(join(dir, 'd/ledger.json'), LEDGER);
  git('add', '.');
  git('commit', '-qm', 'base');
  for (const [name, side] of [
    ['a', sideA],
    ['b', sideB],
  ]) {
    git('checkout', '-q', '-b', name, 'main');
    writeFileSync(join(dir, 'd/INDEX.md'), side.index);
    writeFileSync(join(dir, 'd/ledger.json'), side.ledger);
    git('commit', '-qam', name);
  }
  git('checkout', '-q', 'a');
  try {
    git('merge', '-q', '--no-edit', 'b');
  } catch {
    return { clean: false };
  }
  return { clean: true, index: readFileSync(join(dir, 'd/INDEX.md'), 'utf8'), ledger: readFileSync(join(dir, 'd/ledger.json'), 'utf8') };
}

describe('index-row places a row off the tail', () => {
  it('the row lands inside the live table, never in its last rows, at a slot read from its id', () => {
    const out = placeRow(INDEX, row(9602)).split('\n');
    const [first, last] = liveTable(out);
    const at = out.indexOf(row(9602));
    expect(at).toBeGreaterThanOrEqual(first);
    expect(at).toBeLessThan(last - TAIL_GUARD + 1);
    expect(placeRow(INDEX, row(9602))).toBe(placeRow(INDEX, row(9602)));
  });

  it('the INDEX tail and the ledger tail are the same length', () => {
    expect(TAIL_ROWS).toBe(TAIL_GUARD);
  });

  it('refuses a malformed row and a DR that already has one', () => {
    expect(() => placeRow(INDEX, 'not a row')).toThrow();
    expect(() => placeRow(INDEX, row(1595))).toThrow(/already has a row/);
  });

  it('the guard passes a placed row and names an appended one', () => {
    expect(tailFindings(placeRow(INDEX, row(1607)))).toEqual([]);
    expect(tailFindings(appendRow(INDEX, row(1607)))[0]).toMatch(/DR-1607/);
    expect(tailFindings(appendRow(INDEX, row(PLACED_FROM - 1)))).toEqual([]);
  });

  it('the ledger check names an entry appended at the tail and passes one placed by --add', () => {
    expect(tailEntryFindings(JSON.parse(appendEntry(LEDGER, entry(1607))))[0]).toMatch(/t-1607/);
    expect(tailEntryFindings(JSON.parse(placeEntry(LEDGER, entry(1607))))).toEqual([]);
  });
});

describe('a real git merge, no merge driver (what GitHub does)', () => {
  // THIS CASE USED TWO FIXED IDS AND WAS A SIZE LOTTERY (DR-1973). MEASURED
  // 2026-12-16 at 592 ledger entries: `t-9602` and `t-9603` both hash to slot
  // 325, so two correctly PLACED entries landed adjacent and the merge
  // conflicted -- and this case went red on a branch whose entries were placed
  // exactly as the scheme intends. It was green at 590 and 591.
  //
  // The scheme never promised that EVERY pair spreads. The property case below
  // states the real guarantee: at every size from 300 to 3000, at most 8 of 200
  // consecutive pairs land adjacent. So asserting a clean merge for one fixed
  // pair asserts something stronger than the design gives, and any PR that
  // lands on an unlucky table size pays for it.
  //
  // So the pair is CHOSEN, deterministically, to be spread in both files at the
  // live sizes -- and the adjacent case is asserted too, just below, so the
  // limit is stated rather than hidden behind a lucky constant.
  const spreadBy = (predicate) => {
    const rows = liveTable(INDEX.split('\n'));
    const idx = (n) => placementIndex(`t-${n}`, JSON.parse(LEDGER).entries.length);
    const rowAt = (n) => placeRow(INDEX, row(n)).split('\n').indexOf(row(n));
    for (let n = 9602; n < 9900; n += 2) {
      if (predicate(Math.abs(idx(n) - idx(n + 1)), Math.abs(rowAt(n) - rowAt(n + 1)))) return n;
    }
    throw new Error(`no pair matched in 9602..9900 (table ${rows[1] - rows[0] + 1} rows)`);
  };

  it('two decision branches that place their row and entry merge cleanly, and both rows survive', () => {
    const n = spreadBy((ledgerGap, indexGap) => ledgerGap > 1 && indexGap > 1);
    const r = mergesClean(
      { index: placeRow(INDEX, row(n)), ledger: placeEntry(LEDGER, entry(n)) },
      { index: placeRow(INDEX, row(n + 1)), ledger: placeEntry(LEDGER, entry(n + 1)) }
    );
    expect(r.clean).toBe(true);
    expect(r.index).toContain(row(n));
    expect(r.index).toContain(row(n + 1));
    const d = JSON.parse(r.ledger);
    expect(d.entries.map((e) => e.id)).toEqual(expect.arrayContaining([`t-${n}`, `t-${n + 1}`]));
  });

  it('PROVEN TO CATCH: a pair the hash DOES land adjacent still conflicts -- the limit, stated', () => {
    // Not a defect: the property case bounds this at 8 pairs in 200. Saying it
    // out loud is what stops the next session reading a red merge case as a
    // broken scheme, and reaching for the data instead of the probe.
    let n;
    try {
      // Same slot only: two entries placed one apart have a line between them and git merges them
      // cleanly, so "adjacent" (<= 1) was a size lottery (red on main at 592 entries; DR-1980).
      n = spreadBy((ledgerGap) => ledgerGap === 0);
    } catch {
      return; // at this size no consecutive pair collides; nothing to state
    }
    const r = mergesClean(
      { index: placeRow(INDEX, row(n)), ledger: placeEntry(LEDGER, entry(n)) },
      { index: placeRow(INDEX, row(n + 1)), ledger: placeEntry(LEDGER, entry(n + 1)) }
    );
    expect(r.clean).toBe(false);
  });

  it('PROVEN TO CATCH: the old way, two rows and entries appended at the tail, conflicts', () => {
    const r = mergesClean(
      { index: appendRow(INDEX, row(9602)), ledger: appendEntry(LEDGER, entry(9602)) },
      { index: appendRow(INDEX, row(9603)), ledger: appendEntry(LEDGER, entry(9603)) }
    );
    expect(r.clean).toBe(false);
  });

  // At ONE table size this was luck: the measure passed at 744 rows and failed at 745
  // (29 adjacent), so every PR adding a single row to a 744-row table went red (DR-1757).
  // The property is checked at every size the table will pass through, and the bound is
  // what a well-spread hash gives: about 3 slots in (n - 39) per pair, 200 pairs.
  const adjacentAt = (n, place) => {
    let adjacent = 0;
    for (let k = 1602; k < 1802; k++) if (Math.abs(place(`DR-${k}`, n) - place(`DR-${k + 1}`, n)) <= 1) adjacent++;
    return adjacent;
  };
  it('the slots of consecutive numbers stay spread at every table size from 300 to 3000', () => {
    const rows = liveTable(INDEX.split('\n'));
    expect(rows[1] - rows[0] + 1).toBeGreaterThan(300);
    let worst = 0;
    for (let n = 300; n <= 3000; n++) worst = Math.max(worst, adjacentAt(n, placementIndex));
    expect(worst).toBeLessThanOrEqual(8);
  });
  it('PROVEN TO CATCH: FNV-1a without the mix clusters consecutive numbers at some sizes', () => {
    const fnvOnly = (id, length) => {
      let h = 0x811c9dc5;
      for (const ch of String(id)) {
        h ^= ch.codePointAt(0);
        h = Math.imul(h, 0x01000193) >>> 0;
      }
      return h % (length - 40 + 1);
    };
    expect(adjacentAt(745, fnvOnly)).toBe(29);
    let worst = 0;
    for (let n = 300; n <= 3000; n++) worst = Math.max(worst, adjacentAt(n, fnvOnly));
    expect(worst).toBeGreaterThan(8);
  });
});
