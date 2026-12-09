// =============================================================================
// integrity-moved-means-reordered (DR-1856) -- the "no lesson moved" check
// measures ORDER AMONG THE BASELINE'S OWN LESSONS, never raw index.
// =============================================================================
// Measured 2026-12-09: lessons land out of number order every day, and a new
// lesson landing ahead of a baselined one shifted every raw index after it.
// The raw-index check called that a move, so each lesson PR re-measured the
// baseline and every sibling PR then conflicted on it (#3072 to #3093 that
// morning). These cases prove BOTH halves: an insertion is not a move, and a
// real reorder or a change of department still fails (DR-0076: a gate that
// always passes is a lie).
import { describe, it, expect } from 'vitest';
import { compareSnapshots } from '../lib/learn-presentation/integrity.js';

const L = (id, position, extra = {}) => ({
  id, course: 'living-lessons', department: 'Living Lessons', position,
  title: id, contentSha: `sha-${id}`, versions: {}, ...extra,
});
const snap = (lessons) => ({
  counts: { departments: 1, courses: 1, lessons: lessons.length, readings: 0 },
  departments: [{ label: 'Living Lessons', courses: 1 }],
  courses: [{ key: 'living-lessons', title: 'LL', department: 'Living Lessons', lessons: lessons.length, source: 'registry' }],
  lessons,
});

describe('the integrity baseline: moved means reordered (DR-1856)', () => {
  const base = snap([L('a', 1), L('b', 2), L('c', 3)]);

  it('a new lesson landing AHEAD of baselined ones is an addition, not a move', () => {
    const now = snap([L('a', 1), L('new', 2), L('b', 3), L('c', 4)]);
    const d = compareSnapshots(base, now);
    expect(d.moved).toEqual([]);
    expect(d.added).toEqual(['living-lessons::new']);
    expect(d.clean).toBe(true);
  });

  it('a new lesson at the very front shifts every index and still moves nothing', () => {
    const now = snap([L('new', 1), L('a', 2), L('b', 3), L('c', 4)]);
    expect(compareSnapshots(base, now).moved).toEqual([]);
  });

  it('PROVEN TO CATCH: two baselined lessons swapped is a move', () => {
    const now = snap([L('a', 1), L('c', 2), L('b', 3)]);
    const d = compareSnapshots(base, now);
    expect(d.moved.map((m) => m.id).sort()).toEqual(['living-lessons::b', 'living-lessons::c']);
    expect(d.clean).toBe(false);
  });

  it('PROVEN TO CATCH: a reorder hidden behind an insertion is still a move', () => {
    const now = snap([L('c', 1), L('new', 2), L('a', 3), L('b', 4)]);
    expect(compareSnapshots(base, now).moved.length).toBeGreaterThan(0);
  });

  it('PROVEN TO CATCH: a lesson that changes department is a move', () => {
    const now = snap([L('a', 1), L('b', 2, { department: 'Elsewhere' }), L('c', 3)]);
    expect(compareSnapshots(base, now).moved.map((m) => m.id)).toEqual(['living-lessons::b']);
  });

  it('a removed lesson is reported as removed and does not shift the others into a move', () => {
    const now = snap([L('a', 1), L('c', 2)]);
    const d = compareSnapshots(base, now);
    expect(d.removed).toEqual(['living-lessons::b']);
    expect(d.moved).toEqual([]);
  });
});
