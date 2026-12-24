// DR-2271. Darrell, 2026-12-23: "These should be clickable links to test on the
// ones that give the rewards!!"
import { describe, it, expect, vi, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import CourseRewards from '../components/CourseRewards.jsx';
import { courseStanding } from '../lib/course-pace.js';
import { nextStepFor, leftFor, crownsInOrder } from '../lib/course-rewards.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const at = '2026-12-01T00:00:00.000Z';
const r = (courseKey, lessonId, pct) => ({
  lessonId,
  courseKey,
  completedAt: at,
  ...(pct === undefined ? { quizPct: null } : { quizPct: pct, quizPassed: pct >= 70, quizAt: at }),
});
const IDS = { full: ['f1', 'f2'], crown: ['c1', 'c2'], book: ['b1', 'b2'], begun: ['g1', 'g2', 'g3'], untouched: ['u1'], long: ['l1', 'l2', 'l3', 'l4', 'l5'] };
const S = courseStanding(
  [r('full', 'f1', 100), r('full', 'f2', 100), r('crown', 'c1', 100), r('crown', 'c2', 80), r('book', 'b1', 100), r('book', 'b2'), r('begun', 'g1', 100)],
  IDS
);
const course = (k) => S.courses.find((c) => c.courseKey === k);

let done = [];
afterEach(() => done.splice(0).forEach((f) => f()));
const draw = (doors) => {
  const host = document.createElement('div');
  const root = createRoot(host);
  act(() => root.render(createElement(CourseRewards, { standing: S, courseLessonIds: IDS, nameOf: (k) => `Course ${k}`, ...doors })));
  done.push(() => act(() => root.unmount()));
  return (k) => host.querySelector(`[data-course="${k}"]`);
};

describe('each reward knows its one next tap', () => {
  it('the exam still to pass, the exam short of 100%, the next lesson, or the course', () => {
    expect(nextStepFor(course('book'), IDS.book)).toEqual({ kind: 'exam', lessonId: 'b2' });
    expect(nextStepFor(course('crown'), IDS.crown)).toEqual({ kind: 'exam', lessonId: 'c2' });
    expect(nextStepFor(course('begun'), IDS.begun)).toEqual({ kind: 'read', lessonId: 'g2' });
    expect(nextStepFor(course('full'), IDS.full)).toEqual({ kind: 'course', lessonId: null });
  });
  it('says what is left, and puts the crowns in the order they can be earned, soonest to last', () => {
    expect([leftFor(course('book')), leftFor(course('crown')), leftFor(course('begun')), leftFor(course('full'))]).toEqual([
      '1 exam left',
      '1 exam to bring to 100%',
      '2 to read, 2 exams left',
      '',
    ]);
    expect(crownsInOrder(S).map((c) => c.courseKey)).toEqual(['book', 'untouched', 'begun', 'long']);
  });
});

describe('on the record', () => {
  it('every reward is a button that goes there', () => {
    const doors = { onExam: vi.fn(), onRead: vi.fn(), onCourse: vi.fn() };
    const at$ = draw(doors);
    for (const k of ['full', 'crown', 'book', 'begun']) act(() => at$(k).querySelector('button').click());
    expect(doors.onExam.mock.calls).toEqual([
      ['crown', 'c2'],
      ['book', 'b2'],
    ]);
    expect(doors.onRead.mock.calls).toEqual([['begun', 'g2']]);
    expect(doors.onCourse.mock.calls).toEqual([['full']]);
    expect(at$('book').textContent).toContain('Take the exam');
    act(() => at$('untouched').querySelector('button').click());
    expect(doors.onRead).toHaveBeenLastCalledWith('untouched', 'u1');
  });
  it("on someone else's record the exams are named and are not doors", () => {
    const at$ = draw({ onCourse: () => {} });
    expect(at$('book').querySelector('button')).toBe(null);
    expect(at$('book').textContent).toContain('Course book');
  });
});
