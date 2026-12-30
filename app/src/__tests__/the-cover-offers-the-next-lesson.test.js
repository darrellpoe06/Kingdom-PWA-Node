// The cover's Next Lesson is the next one in the lesson's own course (DR-2438).
import { describe, it, expect } from 'vitest';
import { nextOnCover } from '../components/learn-studio/next-on-cover.js';
import { neighborLessons } from '../components/learn-studio/LessonNav.jsx';
import { learnInventory } from '../lib/learn-presentation/integrity.js';

const COURSES = learnInventory().map((c) => ({ key: c.key, meta: { ...(c.meta || {}), key: c.key }, schedule: c.lessons }));
const same = (l) => ({ p: { lessonId: l.id }, lesson: l });
describe('Next Lesson on a cover', () => {
  const course = COURSES.find((c) => (c.schedule || []).some((l) => String(l.id).startsWith('ll668-')));
  const lesson = course.schedule.find((l) => String(l.id).startsWith('ll668-'));
  const open = { p: { lessonId: lesson.id }, lesson, course };
  const other = same({ id: 'an-ai-lesson' });
  const shelves = [{ id: 'business', items: [same(lesson), other] }];

  it('PROVEN TO CATCH: L668 offers the next in its course, not the next card on the first shelf that holds it', () => {
    const want = neighborLessons(lesson, course).next.lessonId;
    const got = nextOnCover(open, { courses: COURSES, index: new Map(), preview: true, shelves, discover: [] });
    expect(got.p.lessonId).toBe(want);
    expect(got.p.lessonId).not.toBe('an-ai-lesson');
  });
  it('the last lesson of a course falls back to its shelf, and never offers itself', () => {
    const alone = { ...open, course: { ...course, schedule: [lesson] } };
    expect(nextOnCover(alone, { courses: COURSES, index: new Map(), preview: true, shelves })).toBe(other);
    expect(nextOnCover(alone, { courses: COURSES, index: new Map(), preview: true, shelves: [{ items: [same(lesson)] }] })).toBeNull();
  });
});
