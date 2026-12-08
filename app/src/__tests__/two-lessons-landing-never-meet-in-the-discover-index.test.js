// Two lessons landing never meet in the discover index (DR-1825).
//
// The index was one 2.8 MB line, so every lesson that landed on main put every open lesson
// PR into conflict on GitHub (whose merge runs no merge driver), and each re-merge restarted
// an hour of CI. It is now one lesson per line, in the order of a hash of the lesson's id,
// with no catalog totals and a committed rarity snapshot, so a lesson's line is its own.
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
import { restoreDiscoverIndex, catalogOrder } from '../lib/learn-discover-search.js';

const ROOT = join(__dirname, '..', '..', '..');
const TEXT = readFileSync(join(ROOT, 'app/src/lib/learn-discover-index.json'), 'utf8');
const DATA = JSON.parse(TEXT);
const hash = (id) => createHash('sha1').update(String(id)).digest('hex');

// The generator's serializer, restated: one course per line, one lesson per line.
const perLine = (d) => {
  const lines = (a) => a.map((x) => JSON.stringify(x)).join(',\n');
  return `{"schema":${JSON.stringify(d.schema)},"note":${JSON.stringify(d.note)},"courses":[\n${lines(d.courses)}\n],"lessons":[\n${lines(d.lessons)}\n]}\n`;
};
const oneLine = (d) => `${JSON.stringify(d)}\n`;

// Three-way merge with git itself; returns the exit code (0 = clean, n = n conflicts) and the result.
function merge(base, ours, theirs) {
  const dir = mkdtempSync(join(tmpdir(), 'discover-merge-'));
  try {
    for (const [n, t] of Object.entries({ base, ours, theirs })) writeFileSync(join(dir, n), t);
    const r = spawnSync('git', ['merge-file', '-p', join(dir, 'ours'), join(dir, 'base'), join(dir, 'theirs')], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (r.error) throw r.error;
    return { code: r.status, out: r.stdout };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// The two newest lessons of the largest course: the case that conflicted every time (ll369 against ll371).
function twoNeighbours() {
  const per = new Map();
  for (const l of DATA.lessons) per.set(l.c, [...(per.get(l.c) || []), l]);
  const course = [...per.values()].sort((a, b) => b.length - a.length)[0];
  const ordered = course.sort(catalogOrder);
  return [ordered[ordered.length - 2], ordered[ordered.length - 1]];
}
const without = (...gone) => ({ ...DATA, lessons: DATA.lessons.filter((l) => !gone.includes(l)) });

describe('the discover index stores one lesson per line, and each line is its own lesson', () => {
  it('is written exactly as the generator writes it: one course, then one lesson, per line', () => {
    expect(perLine(DATA)).toBe(TEXT);
    expect(TEXT.split('\n').length - 1).toBe(DATA.courses.length + DATA.lessons.length + 3);
  });

  it('carries no catalog totals, which every landing would rewrite (the reader derives them)', () => {
    expect(DATA.counts).toBeUndefined();
    expect(DATA.courses.filter((c) => 'n' in c).map((c) => c.k)).toEqual([]);
  });

  it('orders lessons by a hash of the id and stores no position a sibling could shift', () => {
    const keys = DATA.lessons.map((l) => hash(l.i));
    expect(keys).toEqual([...keys].sort());
    expect(DATA.lessons.filter((l) => 'o' in l).map((l) => l.i)).toEqual([]);
  });

  it('puts back exactly the catalog order Learn mounts, from what each line already carries', () => {
    const want = learnInventory().flatMap((course) => course.lessons.map((m) => m.id));
    expect(restoreDiscoverIndex(DATA).lessons.map((l) => l.i)).toEqual(want);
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
