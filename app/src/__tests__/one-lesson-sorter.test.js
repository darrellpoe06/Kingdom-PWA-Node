// =============================================================================
// THE ONE SORTER, THE LESSON JUST READ, THE SHELVES (DR-1775)
// =============================================================================
// Darrell 2026-12-01: "Just read Darby and can't find it unless I search?!",
// "It's not annoying historical events etc?!", "Sorter is undermining users",
// "Make them one comprehensive sorter that works well!!!" and "We already had
// a sequence for this!!!". These pin the three answers.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { sortLessons, orderLessons, ordersFor, courseOrders, offeredOrder, canonicalOrder } from '../lib/lesson-order.js';
import { withJustRead } from '../lib/learn-resume.js';
import { continueItems } from '../lib/institute-studio.js';
import { CATEGORIES, categoryMembers } from '../lib/learn-discover-categories.js';
import { prepareIndex } from '../lib/learn-discover-search.js';
import INDEX from '../lib/learn-discover-index.json';

const L = (n, added, title = `Lesson ${n}`) => ({ id: `ll${n}-x`, title, added });

describe('one sorter for every lesson list', () => {
  it('Newest first reads the recorded day, never the array reversed (L61 is written before L60)', () => {
    const list = [L(61, '2026-09-02'), L(60, '2026-09-01'), L(62, '2026-09-03')];
    expect(sortLessons(list, 'newest').map((m) => m.id)).toEqual(['ll62-x', 'll61-x', 'll60-x']);
    expect(sortLessons(list, 'number').map((m) => m.id)).toEqual(['ll60-x', 'll61-x', 'll62-x']);
  });
  it('the studio keys are the same picks as the classic keys', () => {
    expect(canonicalOrder('order')).toBe('number');
    expect(canonicalOrder('az')).toBe('title');
    expect(canonicalOrder('za')).toBe('title-desc');
    const list = [L(1, null, 'Zebra'), L(2, null, 'apple'), L(3, null, 'Mango')];
    expect(sortLessons(list, 'az').map((m) => m.title)).toEqual(['apple', 'Mango', 'Zebra']);
    expect(sortLessons(list, 'za')).toEqual(sortLessons(list, 'title-desc'));
    expect(orderLessons(list, 'title')).toEqual(sortLessons(list, 'title'));
  });
  it('Recently opened by you puts the lesson last opened first and keeps the rest in number order', () => {
    const list = [L(1), L(2), L(3), L(4)];
    const at = new Map([
      ['ll3-x', 200],
      ['ll1-x', 100],
    ]);
    expect(sortLessons(list, 'opened', { openedAt: (id) => at.get(id) || 0 }).map((m) => m.id)).toEqual(['ll3-x', 'll1-x', 'll2-x', 'll4-x']);
  });
  it('rows that carry a lesson sort by that lesson, and the input is never mutated', () => {
    const rows = [{ lesson: L(2) }, { lesson: L(1) }];
    const before = rows.map((r) => r.lesson.id);
    expect(sortLessons(rows, 'number', { lessonOf: (r) => r.lesson }).map((r) => r.lesson.id)).toEqual(['ll1-x', 'll2-x']);
    expect(rows.map((r) => r.lesson.id)).toEqual(before);
  });
  it('Recently opened is offered only where this device has opened one of the lessons', () => {
    const base = { numbered: true, hasSections: false, dated: true };
    expect(ordersFor(base).map((o) => o.key)).not.toContain('opened');
    expect(ordersFor({ ...base, opened: true }).map((o) => o.key)).toContain('opened');
    expect(courseOrders([L(1, '2026-01-01'), L(2, '2026-01-02')]).map((o) => o.key)).toEqual(['number', 'newest', 'title', 'title-desc', 'liked']);
  });
  it('a kept pick the course does not offer opens the course default, and the old studio keys resolve', () => {
    const orders = courseOrders([L(1, '2026-01-01'), L(2, '2026-01-02')]);
    expect(offeredOrder(orders, 'divisions')).toBe('number');
    expect(offeredOrder(orders, 'az')).toBe('title');
  });
});

describe('the lesson just read stays on every Continue list', () => {
  const finished = { courseKey: 'prophetic-voices', lessonId: 'pv-darby-transference', at: 300, done: true, stage: 3 };
  const going = { courseKey: 'living-lessons', lessonId: 'll350-x', at: 200, stage: 1 };
  const older = { courseKey: 'living-lessons', lessonId: 'll1-x', at: 100, done: true, stage: 2 };
  it('a lesson read to the end leads the list when it was the last one opened, marked as just read', () => {
    const out = withJustRead([older, going, finished]);
    expect(out.map((p) => p.lessonId)).toEqual(['pv-darby-transference', 'll350-x']);
    expect(out[0].justRead).toBe(true);
    expect(out[1].justRead).toBeUndefined();
  });
  it('an older finished lesson does not crowd the list; an in-progress newest is not marked', () => {
    expect(withJustRead([older, going]).map((p) => p.lessonId)).toEqual(['ll350-x']);
    expect(withJustRead([])).toEqual([]);
  });
  it('the Institute card says Just read for it', () => {
    const items = continueItems(withJustRead([finished, going]), {
      programs: [{ key: 'p', courseKeys: ['prophetic-voices', 'living-lessons'] }],
      reached: () => 0.5,
    });
    expect(items[0]).toMatchObject({ lessonId: 'pv-darby-transference', justRead: true });
    expect(items[1].justRead).toBe(false);
  });
});

describe('the shelves: a preacher’s teaching is not history', () => {
  const P = prepareIndex(INDEX);
  const M = categoryMembers(P);
  const pv = INDEX.lessons.filter((l) => /^pv-/.test(l.i)).map((l) => l.i);
  it('Prophetic Voices is not shelved under History as a whole course', () => {
    expect(CATEGORIES.find((c) => c.id === 'history').courses).not.toContain('prophetic-voices');
  });
  it('every Pastor Darby lesson is on Faith & Spiritual Growth', () => {
    const darby = pv.filter((i) => i.startsWith('pv-darby'));
    expect(darby.length).toBeGreaterThanOrEqual(15);
    const faith = new Set(M.get('faith').lessonIds);
    expect(darby.filter((i) => !faith.has(i))).toEqual([]);
  });
  it('the historians stay on History', () => {
    const history = new Set(M.get('history').lessonIds);
    const historians = pv.filter((i) => /^pv-(diop|obenga|williams|inventions)/.test(i));
    expect(historians.length).toBeGreaterThanOrEqual(15);
    expect(historians.filter((i) => !history.has(i))).toEqual([]);
  });
});
