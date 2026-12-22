// =============================================================================
// useOpenLessonRequest — Learn's answer to "open that lesson" (lib/learn-open.js)
// =============================================================================
// Darrell 2026-12-01, from the live build: "When I click one of the lessons it doesn't go to the lesson!!!!!" ...
// "All individual lessons are going here first then we have to find what we wanted to read!!!!!!!"
//
// A lesson card on the Learning Zone page posts (courseKey, lessonId) and mounts Learn. Two gaps sent that tap to
// Learn's home instead of the lesson:
//   1. Learn answered on its classic path while the new look was on screen, so nothing the reader could see moved.
//   2. A request taken before the catalog had loaded was dropped.
// Now the new look's own opener answers first (the classic path runs only when it cannot), and a request whose lesson
// is not in the catalog yet waits for it, lapsing at learn-open's own age limit. Call `answer()` again whenever the
// new look registers its opener; the hook re-answers by itself when the catalog changes.
//
//   const answer = useOpenLessonRequest({ courses, viaStudio, resumeNow });
// =============================================================================
import { useCallback, useEffect, useRef } from 'react';
import { takeOpenLessonRequest, subscribeOpenLesson, OPEN_LESSON_MAX_AGE_MS } from './learn-open.js';

/** The course in `courses` that holds `lessonId`, preferring the one the request names. Pure. */
export function courseForRequest(courses, req) {
  if (!req || !req.lessonId) return null;
  const list = Array.isArray(courses) ? courses : [];
  const has = (c) => (c.schedule || []).some((m) => m && m.id === req.lessonId);
  return (req.courseKey && list.find((c) => c.key === req.courseKey && has(c))) || list.find(has) || null;
}

export function useOpenLessonRequest({ courses, viaStudio, resumeNow }) {
  const live = useRef({ courses, viaStudio, resumeNow });
  live.current = { courses, viaStudio, resumeNow };
  const waiting = useRef(null);

  const answer = useCallback(() => {
    const req = waiting.current;
    if (!req) return;
    if (Date.now() - (req.at || 0) > OPEN_LESSON_MAX_AGE_MS) {
      waiting.current = null;
      return;
    }
    const course = courseForRequest(live.current.courses, req);
    if (!course) return; // not in the catalog yet: keep it for when the catalog arrives
    waiting.current = null;
    // A tapped card opens Read at the top; a request that names a sentence goes to its place (DR-2184).
    if (live.current.viaStudio(course.key, req.lessonId, req.atPlace ? {} : { mode: 'read', top: true })) return;
    live.current.resumeNow({ courseKey: course.key, lessonId: req.lessonId });
  }, []);

  useEffect(() => {
    const take = () => {
      const req = takeOpenLessonRequest();
      if (req) {
        waiting.current = req;
        answer();
      }
    };
    take();
    return subscribeOpenLesson(take);
  }, [answer]);

  useEffect(() => {
    answer();
  }, [courses, answer]);

  return answer;
}
