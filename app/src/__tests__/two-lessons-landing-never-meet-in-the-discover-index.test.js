// Two lessons landing never meet in the discover index (DR-1825).
//
// The index was one 2.8 MB line, so every lesson that landed on main put every open lesson
// PR into conflict on GitHub (whose merge runs no merge driver), and each re-merge restarted
// an hour of CI. It is now one lesson per line, in the order of a hash of the lesson's id,
// with no catalog totals, no position on a lesson's line (catalog order is its own section,
// one place per line) and a committed rarity snapshot, so a lesson's line is its own.
// This pins the file's shape and proves the merge on the REAL file: two lessons of the SAME
// course added from a common base merge with zero conflicts into exactly the file. The same
// procedure on the old one-line shape is shown to conflict, so the check has teeth.
import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { learnInventory } from '../lib/learn-presentation/integrity.js';
import { restoreDiscoverIndex } from '../lib/learn-discover-search.js';

const ROOT = join(__dirname, '..', '..', '..');
const TEXT = readFileSync(join(ROOT, 'app/src/lib/learn-discover-index.json'), 'utf8');
const DATA = JSON.parse(TEXT);
const hash = (id) => createHash('sha1').update(String(id)).digest('hex');

// The generator's serializer, restated: one course, one catalog place, one lesson per line.
const perLine = (d) => {
  const lines = (a) => a.map((x) => JSON.stringify(x)).join(',\n');
  return `{"schema":${JSON.stringify(d.schema)},"note":${JSON.stringify(d.note)},"courses":[\n${lines(d.courses)}\n],"order":[\n${lines(d.order)}\n],"lessons":[\n${lines(d.lessons)}\n]}\n`;
};
const oneLine = (d) => `${JSON.stringify(d)}\n`;

// Three-way merge with git itself; returns the exit code (0 = clean, n = n conflicts) and the result.
function merge(base, ours, theirs) {
  const dir = mkdtempSync(join(tmpdir(), 'discover-merge-'));
  try {
    for (const [n, t] of Object.entries({ base, ours, theirs })) writeFileSync(join(dir, n), t);
    const r = spawnSync('git', ['merge-file', '-p', join(dir, 'ours'), join(dir, 'base'), join(dir, 'theirs')], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    });
    if (r.error) throw r.error;
    return { code: r.status, out: r.stdout };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// Two neighbouring lessons of the largest course, in the middle of it: the case that conflicted every time
// (ll369 against ll371), and the one where a stored position would have shifted their later siblings.
function twoNeighbours() {
  const per = new Map();
  for (const [c, id] of DATA.order) per.set(c, [...(per.get(c) || []), id]);
  const ids = [...per.values()].sort((x, y) => y.length - x.length)[0];
  const mid = Math.floor(ids.length / 2);
  return [ids[mid], ids[mid + 2]];
}
const without = (...gone) => ({
  ...DATA,
  order: DATA.order.filter(([, id]) => !gone.includes(id)),
  lessons: DATA.lessons.filter((l) => !gone.includes(l.i)),
});

describe('the discover index stores one lesson per line, and each line is its own lesson', () => {
  it('is written exactly as the generator writes it: one course, then one lesson, per line', () => {
    expect(perLine(DATA)).toBe(TEXT);
    expect(TEXT.split('\n').length - 1).toBe(DATA.courses.length + DATA.order.length + DATA.lessons.length + 4);
  });

  it('carries no catalog totals, which every landing would rewrite (the reader derives them)', () => {
    expect(DATA.counts).toBeUndefined();
    expect(DATA.courses.filter((c) => 'n' in c).map((c) => c.k)).toEqual([]);
  });

  it('orders lessons by a hash of the id and puts no position (week) on a lesson line', () => {
    const keys = DATA.lessons.map((l) => hash(l.i));
    expect(keys).toEqual([...keys].sort());
    expect(DATA.lessons.filter((l) => 'u' in l || 'o' in l).map((l) => l.i)).toEqual([]);
    expect(DATA.order.map(([, id]) => id).sort()).toEqual(DATA.lessons.map((l) => l.i).sort());
  });

  it('puts back exactly the catalog order and the weeks Learn mounts', () => {
    const want = learnInventory().flatMap((course) => course.lessons.map((m) => `${m.id} week ${m.week}`));
    expect(restoreDiscoverIndex(DATA).lessons.map((l) => `${l.i} week ${l.u}`)).toEqual(want);
  });

  it('ranks against a committed rarity snapshot, so one new lesson does not re-rank the catalog', () => {
    const w = JSON.parse(readFileSync(join(ROOT, 'scripts/learn-discover-weights.json'), 'utf8'));
    expect(w.N).toBeGreaterThan(1000);
    expect(Object.keys(w.df).length).toBeGreaterThan(5000);
  });

  it('merges two lessons of the same course, landed apart, with zero conflicts into exactly the file', () => {
    const [a, b] = twoNeighbours();
    const r = merge(perLine(without(a, b)), perLine(without(b)), perLine(without(a)));
    expect(r.code).toBe(0);
    expect(r.out).toBe(TEXT);
  });

  it('proven to catch: the old one-line shape conflicts on that same merge', () => {
    const [a, b] = twoNeighbours();
    const r = merge(oneLine(without(a, b)), oneLine(without(b)), oneLine(without(a)));
    expect(r.code).toBeGreaterThan(0);
  });
});
