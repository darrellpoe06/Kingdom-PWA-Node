// The lesson a cover offers next (DR-2438): the next one in the lesson's own course, the same one its foot offers.
// It used to be the next card on the first shelf that held the lesson, so the cover of a lesson on business inside
// the Word offered a lesson on A.I. A shelf's order is used only when the course has nothing after this lesson.
import { neighborLessons } from './LessonNav.jsx';
import { findPresentedLesson } from '../../lib/learn-presentation/presentation.js';

export function nextOnCover(open, { courses, index, preview, shelves = [], discover = [] }) {
  if (!open) return null;
  const after = neighborLessons(open.lesson, open.course).next;
  const inCourse = after && findPresentedLesson(courses, index, after.lessonId, { preview });
  if (inCourse) return inCourse;
  const id = open.p.lessonId;
  const shelf = shelves.find((s) => s.items.some((y) => y.p.lessonId === id));
  const list = shelf ? shelf.items : discover;
  const at = list.findIndex((y) => y.p.lessonId === id);
  const next = list.length > 1 ? list[(at + 1) % list.length] : null;
  return next && next.p.lessonId !== id ? next : null;
}
