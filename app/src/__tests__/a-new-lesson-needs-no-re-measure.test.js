// =============================================================================
// A new lesson needs no re-measure, and an edit moves only its own lines (DR-1889)
// =============================================================================
// MEASURED 2026-12-15: 15 open lesson pull requests landed one after another in
// a simulation; 7 collided in learn-integrity-baseline.json. The comparer failed
// every lesson AFTER a newly inserted one for "moving" (its absolute place went
// up by one), so each branch re-measured the whole file, and two whole
// re-measures always meet. Order is the author's; the absolute place is not.
//
// Proven to catch: a real swap, a real move to another department, a removal
// and an edit are each still failed; the writer on main refuses to take new
// lessons in over an edit nobody re-measured.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compareSnapshots, remeasure } from '../lib/learn-presentation/integrity.js';

const lesson = (id, position, over = {}) => ({
  id,
  course: 'living',
  department: 'Living Lessons',
  position,
  title: `Title ${id}`,
  contentSha: `sha-${id}`,
  versions: { adult: `adult-${id}` },
  ...over,
});
const snap = (lessons, counts = { departments: 1, courses: 1, lessons: lessons.length, readings: lessons.length }) => ({
  counts,
  departments: [{ label: 'Living Lessons', courses: 1 }],
  courses: [{ key: 'living', title: 'Living', department: 'Living Lessons', lessons: lessons.length, source: 'registry' }],
  lessons,
});
const base = { measuredAt: '2026-11-26T18:45:03.583Z', ...snap([lesson('a', 1), lesson('b', 2), lesson('c', 3)]) };

describe('order is the author’s; the absolute place is not (DR-1889)', () => {
  it('a new lesson written into the middle of a course moves nobody', () => {
    const now = snap([lesson('a', 1), lesson('new', 2), lesson('b', 3), lesson('c', 4)]);
    const diff = compareSnapshots(base, now);
    expect(diff.moved).toEqual([]);
    expect(diff.added).toEqual(['living::new']);
    expect(diff.clean).toBe(true);
  });

  it('two baselined lessons trading places is still a move, and names them', () => {
    const now = snap([lesson('a', 1), lesson('c', 2), lesson('b', 3)]);
    const diff = compareSnapshots(base, now);
    expect(diff.moved.map((m) => m.id).sort()).toEqual(['living::b', 'living::c']);
    expect(diff.clean).toBe(false);
  });

  it('a lesson sent to another department is still a move', () => {
    const now = snap([lesson('a', 1), lesson('b', 2, { department: 'History' }), lesson('c', 3)]);
    expect(compareSnapshots(base, now).moved.map((m) => m.id)).toEqual(['living::b']);
  });

  it('a removed lesson fails as removed, and the lessons around it are not blamed for moving', () => {
    const diff = compareSnapshots(base, snap([lesson('a', 1), lesson('c', 2)]));
    expect(diff.removed).toEqual(['living::b']);
    expect(diff.moved).toEqual([]);
    expect(diff.clean).toBe(false);
  });
});

describe('a deliberate re-measure writes only what its mode owns (DR-1889)', () => {
  const edited = snap([lesson('a', 1), lesson('new', 2), lesson('b', 3, { contentSha: 'sha-b-edited', title: 'Title b, corrected' }), lesson('c', 4)]);

  it('edits: only the edited lesson’s title and hashes move; nothing is added, renumbered or recounted', () => {
    const out = remeasure(base, edited, 'edits');
    expect(out.lessons.map((l) => [l.id, l.position])).toEqual([
      ['a', 1],
      ['b', 2],
      ['c', 3],
    ]);
    expect(out.lessons[1]).toMatchObject({ contentSha: 'sha-b-edited', title: 'Title b, corrected' });
    expect(out.lessons[0]).toEqual(base.lessons[0]);
    expect(out.lessons[2]).toEqual(base.lessons[2]);
    expect(out.courses).toEqual(base.courses);
    expect(out.counts).toEqual(base.counts);
    expect(out.measuredAt).toBe(base.measuredAt);
    expect(compareSnapshots(out, edited).clean).toBe(true);
  });

  it('edits: two branches each editing a different lesson change different lines of the file', () => {
    const one = JSON.stringify(remeasure(base, snap([lesson('a', 1, { contentSha: 'x' }), lesson('b', 2), lesson('c', 3)]), 'edits'), null, 1).split('\n');
    const two = JSON.stringify(remeasure(base, snap([lesson('a', 1), lesson('b', 2), lesson('c', 3, { contentSha: 'y' })]), 'edits'), null, 1).split('\n');
    const was = JSON.stringify(base, null, 1).split('\n');
    const changed = (lines) => lines.map((l, i) => (l === was[i] ? -1 : i)).filter((i) => i >= 0);
    expect(one.length).toBe(was.length);
    expect(changed(one).length).toBe(1);
    expect(changed(two).length).toBe(1);
    expect(Math.abs(changed(one)[0] - changed(two)[0])).toBeGreaterThan(3);
  });

  it('new: the writer on main takes new lessons in, and keeps the Phase 1 anchor', () => {
    const now = snap([lesson('a', 1), lesson('new', 2), lesson('b', 3), lesson('c', 4)]);
    const out = remeasure(base, now, 'new');
    expect(out.lessons.map((l) => l.id)).toEqual(['a', 'new', 'b', 'c']);
    expect(out.counts).toEqual(base.counts);
    expect(out.measuredAt).toBe(base.measuredAt);
    expect(compareSnapshots(out, now).added).toEqual([]);
  });

  it('new: refuses while a baselined lesson differs, so an edit is never written over unseen', () => {
    expect(() => remeasure(base, edited, 'new')).toThrow(/baselined lesson differs \(retitled: 1, rewritten: 1\)/);
  });

  it('all: a whole re-measure, for a deliberate removal', () => {
    const out = remeasure(base, snap([lesson('a', 1), lesson('c', 2)]), 'all');
    expect(out.lessons.map((l) => l.id)).toEqual(['a', 'c']);
    expect(out.counts).toEqual(base.counts);
  });

  it('an unknown mode is refused', () => {
    expect(() => remeasure(base, edited, 'everything')).toThrow(/unknown re-measure mode/);
  });
});

describe('one writer on main takes new lessons into the baseline (DR-1889)', () => {
  const yml = readFileSync(join(__dirname, '..', '..', '..', '.github/workflows/learn-baseline-catch-up.yml'), 'utf8');
  it('runs the "new" mode, never a whole re-measure', () => {
    expect(yml).toMatch(/LEARN_BASELINE_WRITE=new npx vitest run src\/__tests__\/learn-integrity-baseline\.test\.js/);
    expect(yml).not.toMatch(/LEARN_BASELINE_WRITE=(all|1)\b/);
  });
  it('carries its brakes: a time budget and a single-instance lock', () => {
    expect(yml).toMatch(/timeout-minutes: \d+/);
    expect(yml).toMatch(/concurrency:\s*\n\s+group: learn-baseline-catch-up\s*\n\s+cancel-in-progress: false/);
  });
  it('goes through the lane: a branch and a pull request, with CI dispatched, never a push to main', () => {
    expect(yml).toMatch(/gh pr create --base main/);
    expect(yml).toMatch(/gh workflow run ci\.yml --ref/);
    expect(yml).not.toMatch(/git push[^\n]*\bmain\b(?!:)/);
  });
});
