// The church's classes: credit where it is due, 80% said as 80%, a child against their own earlier
// work, the class measured together, and no page that puts one child's number beside another's.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import ChurchClasses from '../components/ChurchClasses.jsx';
import { childGrowth, growthWords, earnedHonors, scoreWords, classTogether, whoToCall, teachAgain, flockView, churchDay } from '../lib/church-class.js';

const store = vi.hoisted(() => ({ load: null, calls: [], fail: false }));
vi.mock('../lib/church-class-sync.js', async (orig) => {
  const real = await orig();
  const spy =
    (name) =>
    async (...args) => {
      store.calls.push([name, ...args]);
      return store.fail ? { ok: false } : { ok: true };
    };
  return {
    ...real,
    loadClasses: async () => store.load,
    loadTogether: async () => ({ children: 3, lessons: 4, average: 83, honors: [{ name: 'Ana', words: 'Read out loud' }] }),
    ...Object.fromEntries(
      [
        'markHere',
        'recordReads',
        'takeBackRead',
        'giveHonor',
        'takeBackHonor',
        'addStudent',
        'changeStudent',
        'eraseStudent',
        'addClass',
        'changeClass',
        'seatTeacher',
        'unseatTeacher',
      ].map((n) => [n, spy(n)])
    ),
  };
});
vi.mock('../lib/supabase.js', () => ({ default: {}, onAuthChange: () => () => {} }));
vi.mock('../lib/member-roles.js', () => ({ listInstanceMembersStrict: async () => [{ userId: 't1', displayName: 'Teacher One' }] }));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const read = (studentId, lessonId, score, readOn = '2026-12-20') => ({
  id: `${studentId}${lessonId}${readOn}`,
  studentId,
  lessonId,
  title: `Lesson ${lessonId}`,
  readOn,
  score,
});

describe('a child against their own earlier work', () => {
  it('80% is 80%, and no score is called a failure', () => {
    expect(scoreWords(80)).toBe('80%');
    expect(scoreWords(0)).toBe('0%');
    expect(scoreWords(null)).toBe('Read');
    expect(scoreWords(100)).toBe('100%, every one right');
  });
  it('says how far they came, from the first try to the best', () => {
    const g = childGrowth([read('a', '1', 60, '2026-12-06'), read('a', '1', 90, '2026-12-20'), read('a', '2', null)]);
    expect(g).toMatchObject({ lessons: 2, perfect: 0, average: 90 });
    expect(growthWords(g)).toBe('Went from 60% to 90% on Lesson 1.');
    expect(growthWords(childGrowth([]))).toBe('The first lesson is waiting.');
  });
  it('a lower second try is never said as going backward', () => {
    expect(growthWords(childGrowth([read('a', '1', 90, '2026-12-06'), read('a', '1', 70, '2026-12-20')]))).toBe('1 lesson read.');
  });
  it('gives credit the record has earned', () => {
    const reads = ['1', '2', '3', '4', '5'].map((l) => read('a', l, 100));
    expect(earnedHonors(reads)).toEqual(['Scored 100% on 5 lessons', 'Read 5 lessons']);
    expect(earnedHonors([read('a', '1', 80)])).toEqual([]);
  });
});

const kids = [
  { id: 'a', name: 'Ana', addedOn: '2026-11-01' },
  { id: 'b', name: 'Ben', addedOn: '2026-11-01' },
  { id: 'c', name: 'Cy', addedOn: '2026-12-25' },
];
describe('the class together', () => {
  it('counts a lesson once for each child, and waits for three before an average', () => {
    const two = [read('a', '1', 80), read('a', '1', 100, '2026-12-21'), read('b', '1', 60)];
    expect(classTogether({ students: kids, reads: two }, '2026-12-26')).toMatchObject({ lessons: 2, average: null, thisMonth: 2 });
    expect(classTogether({ students: kids, reads: [...two, read('c', '1', 80)] }, '2026-12-26').average).toBe(80);
  });
  it('names who to call only when class went on without them', () => {
    const marks = [
      { studentId: 'a', day: '2026-11-29', present: true },
      { studentId: 'b', day: '2026-12-20', present: true },
    ];
    expect(whoToCall({ students: kids, marks }, '2026-12-26').map((s) => [s.name, s.days])).toEqual([['Ana', 27]]);
    expect(whoToCall({ students: kids, marks: [marks[0]] }, '2026-12-26').map((s) => s.name)).toEqual(['Ben']);
  });
  it('a lesson to teach again needs two children, so it is about the lesson', () => {
    expect(teachAgain({ students: kids, reads: [read('a', '1', 40)] })).toEqual([]);
    expect(teachAgain({ students: kids, reads: [read('a', '1', 60), read('b', '1', 80)] })[0]).toMatchObject({ children: 2, average: 70 });
  });
  it('the flock adds the classes up', () => {
    const c = { id: 'x', name: 'Kids', teachers: [], students: kids, reads: [read('a', '1', 80)], marks: [], honors: [] };
    expect(flockView([c, { ...c, id: 'y' }], '2026-12-26')).toMatchObject({ children: 6, lessons: 2 });
  });
});

describe('the screens', () => {
  let host;
  let root;
  const room = (over = {}) => ({
    id: 'k',
    name: 'Kids Class',
    band: 'child',
    meets: 'Sundays',
    teachers: [{ userId: 't1', name: 'Teacher One' }],
    teaches: true,
    students: kids.map((s) => ({ ...s, comesBy: 'van', parentYes: 'sent', mine: false })),
    marks: [],
    reads: [read('a', '1', 100), read('b', '1', 55)],
    honors: [{ id: 'h', studentId: 'a', words: 'Helped a friend', on: '2026-12-20' }],
    ...over,
  });
  const show = async (load) => {
    store.load = load;
    store.calls = [];
    store.fail = false;
    await act(async () => {
      root.render(<ChurchClasses />);
    });
  };
  const button = (words) => [...host.querySelectorAll('button')].find((b) => b.textContent.includes(words));
  const tap = (el) =>
    act(async () => {
      el.click();
    });
  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('a teacher opens straight to their class, and marks a child here in one tap', async () => {
    await show({ ok: true, office: false, me: 't1', classes: [room()] });
    expect(host.querySelector('[data-testid="class-room"]')).toBeTruthy();
    await tap(button('Ben'));
    expect(store.calls[0]).toEqual(['markHere', 'k', 'b', churchDay(), true]);
    expect(host.textContent).not.toContain('Erase this record');
  });
  it('the screen for the class shows good work by name, and never a lower score', async () => {
    await show({ ok: true, office: false, me: 't1', classes: [room()] });
    await tap(button('Show the class'));
    const wall = host.querySelector('[data-testid="show-the-class"]').textContent;
    expect(wall).toContain('Ana: Helped a friend');
    expect(wall).toContain('read 2 lessons');
    expect(wall).toContain('Ana: Scored 100% on a lesson');
    expect(wall).not.toContain('55');
    expect(wall).not.toContain('Ben');
  });
  it('a parent sees their own child and the class together, and no teacher’s tools', async () => {
    const own = room({ teaches: false, students: [{ ...kids[0], mine: true }], reads: [read('a', '1', 100)] });
    await show({ ok: true, office: false, me: 'g', classes: [own] });
    expect(host.textContent).toContain('Ana, Kids Class');
    expect(host.textContent).toContain('our class scored 83% together');
    expect(button('Add to the class')).toBeUndefined();
  });
  it('the office sees the flock and can seat a teacher', async () => {
    await show({ ok: true, office: true, instanceId: 'i', me: 'p', classes: [room({ teachers: [] })] });
    expect(host.querySelector('[data-testid="flock"]').textContent).toContain('3 children in 1 class');
    const seat = host.querySelector('select[aria-label="Seat a teacher for Kids Class"]');
    await act(async () => {
      seat.value = 't1';
      seat.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(store.calls[0][0]).toBe('seatTeacher');
  });
  it('erasing a child asks first', async () => {
    await show({ ok: true, office: true, instanceId: 'i', me: 'p', classes: [room()] });
    await tap(button('Open this class'));
    await tap([...host.querySelectorAll('button[aria-expanded]')].find((b) => b.textContent.startsWith('Ana')));
    await tap(button('Erase this record'));
    expect(store.calls).toEqual([]);
    await tap(button('Yes, erase it'));
    expect(store.calls).toEqual([['eraseStudent', 'a']]);
  });
  it('a save that did not land says so, and an unread class is never shown as empty', async () => {
    await show({ ok: true, office: false, me: 't1', classes: [room()] });
    store.fail = true;
    await tap(button('Cy'));
    expect(host.textContent).toContain('That did not save');
    act(() => root.unmount());
    root = createRoot(host);
    await show({ ok: false, reason: 'no-answer' });
    expect(host.textContent).toContain('This is the connection, not an empty class');
  });
});
