// DR-2269. Darrell, 2026-12-23, three pages of one record open: 282, 258 and 277
// lessons read. Every page counts the same rows now; these hold them together.
import { describe, it, expect, beforeEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { recordRows, catalogIndex, examsWaiting, placesOfReader } from '../lib/one-record.js';
import { recordHeadline } from '../lib/record-headline.js';
import { aggregateLearnerRecords, averagePct } from '../lib/learner-records.js';
import { myAccomplishments } from '../lib/institute-record.js';
import { courseStanding } from '../lib/course-pace.js';
import { placesToFile } from '../lib/use-file-finished-places.js';
import { PROGRAMS, unresolvedCourseKeys, programCourseList } from '../lib/church-institute.js';
import InstituteCourseCards from '../components/institute/InstituteCourseCards.jsx';
import ExamsWaiting from '../components/ExamsWaiting.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const draw = (C, props) => {
  const host = document.createElement('div');
  act(() => createRoot(host).render(createElement(C, props)));
  return (id) => host.querySelector(`[data-testid="${id}"]`);
};
const ME = 'me';
const quiz = { questions: [{ q: '?', options: ['a'], answer: 0 }] };
const mod = (id) => ({ id, title: `Title ${id}`, lesson: 'Adult.', levels: { child: 'c', teen: 't' }, quiz });
const COURSES = [
  { key: 'c1', meta: { title: 'One' }, schedule: ['a', 'b', 'c', 'd'].map(mod) },
  { key: 'c2', meta: { title: 'Two' }, schedule: ['e'].map(mod) },
];
const at = '2026-12-01T00:00:00.000Z';
const row = (lessonId, x = {}) => ({
  userId: ME,
  lessonId,
  courseKey: 'c1',
  completedAt: at,
  quizPct: 100,
  quizPassed: true,
  quizAt: at,
  quizAttempts: 1,
  versionsRead: ['adult'],
  quizHistory: [],
  ...x,
});
const RECORDS = [
  row('a'),
  row('b', { courseKey: null }), // filed without its course
  row('c', { quizPct: 25, quizPassed: false }),
  row('whoami-noah', { courseKey: 'kids-games' }),
  row('storybook-jonah', { courseKey: 'kids-storybooks' }),
  row('a', { userId: 'son' }),
];
const PLACES = [{ lessonId: 'e', courseKey: 'c2', done: true, finishes: 1, versions: { teen: 1 }, lastFinishedAt: Date.parse(at) }];
const rows = () => recordRows({ records: RECORDS, userId: ME, places: PLACES, courses: COURSES });
const ids = { c1: ['a', 'b', 'c', 'd'], c2: ['e'] };

describe('one record, whichever page shows it', () => {
  it('the strip, the class record and the Institute agree on every shared figure', () => {
    const mine = rows().filter((r) => r.userId === ME);
    const strip = recordHeadline({ records: mine, courses: COURSES });
    const panel = aggregateLearnerRecords(rows(), { knownLessonIds: [...catalogIndex(COURSES).keys()] }).learners.find((l) => l.userId === ME);
    const school = myAccomplishments({ records: mine, courses: COURSES, userId: ME });
    expect([strip.lessonsRead, panel.lessonsRead, school.lessonsFinished]).toEqual([4, 4, 4]);
    expect([strip.examsTaken, panel.examsTaken, school.examsTaken]).toEqual([3, 3, 3]);
    expect([strip.examsPassed, panel.examsPassed, school.examsPassed]).toEqual([2, 2, 2]);
    expect([strip.avgQuizPct, panel.avgQuizPct, school.average]).toEqual([75, 75, 75]);
    expect(strip.versionsEver).toEqual(panel.versionsRead);
    expect(courseStanding(mine, ids).lessonsTested).toBe(3); // the row filed with no course is counted too
  });
  it('Kids Zone games are named as games, never as lessons', () => {
    const me = aggregateLearnerRecords(rows(), { knownLessonIds: ['a', 'b', 'c', 'd', 'e'] }).learners.find((l) => l.userId === ME);
    expect(me).toMatchObject({ activitiesDone: 2, offCatalogRead: 0 });
    expect(me.courses.map((c) => c.courseKey).sort()).toEqual(['c1', 'c2']);
  });
  it('an average short of perfect never reads 100%', () => {
    expect(averagePct([...Array(191).fill(100), 25])).toBe(99);
    expect(averagePct([100, 100])).toBe(100);
    expect(averagePct([])).toBe(null);
  });
});

describe('what a device holds reaches the account, and only its reader', () => {
  beforeEach(() => window.localStorage.clear());
  it('files a finished lesson of any course, and skips what the row already holds', () => {
    expect(placesToFile(PLACES, () => null)).toHaveLength(1);
    expect(placesToFile(PLACES, () => ({ completedAt: at, versionsRead: ['adult'] }))).toHaveLength(1);
    expect(placesToFile(PLACES, () => ({ completedAt: at, versionsRead: ['teen'] }))).toHaveLength(0);
  });
  it('the next person on a shared tablet is not credited with the last one’s reading', () => {
    expect(placesOfReader(PLACES, ME)).toHaveLength(1);
    expect(placesOfReader(PLACES, 'son')).toHaveLength(0);
    const his = { ...PLACES[0], lastFinishedAt: Date.now() + 1000 };
    expect(placesOfReader([...PLACES, his], 'son')).toEqual([his]);
  });
});

describe('the exams left are named', () => {
  it('the one tried and not passed comes first, then the never taken', () => {
    const w = examsWaiting(rows(), ME, catalogIndex(COURSES));
    expect(w.map((x) => [x.lessonId, x.pct])).toEqual([
      ['c', 25],
      ['e', null],
    ]);
    const box = draw(ExamsWaiting, { waiting: w, titleOf: (id) => `Title ${id}`, onTake: () => {} })('exams-waiting');
    expect(box.textContent).toContain('1 tried and not passed yet · 1 read with no exam taken');
    expect(box.querySelector('button').textContent).toBe('Title c (last best 25%)');
  });
});

describe('the Institute', () => {
  it('holds the six walks through the Word, and every course it names exists', () => {
    expect(unresolvedCourseKeys()).toEqual([]);
    const keys = programCourseList(PROGRAMS[0]).map((x) => x.course.key);
    for (const k of ['torah', 'wisdom', 'prophets', 'gospels', 'epistles', 'revelation']) expect(keys).toContain(`eternal-${k}`);
  });
  it('a course begun says Continue and how many are read', () => {
    const at$ = draw(InstituteCourseCards, {
      testid: 't',
      items: COURSES.map((course) => ({ course })),
      progress: new Map([
        ['c1', { read: 3, total: 4 }],
        ['c2', { read: 0, total: 1 }],
      ]),
    });
    expect(at$('t-c1').textContent).toContain('3 of 4 lessons read');
    expect(at$('t-c1-go').textContent).toBe('Continue →');
    expect(at$('t-c2-go').textContent).toBe('Start course →');
  });
});
