// =============================================================================
// LessonNav — Previous lesson / Next lesson at the end of the lesson screen
// =============================================================================
// Darrell 2026-11-25, from the live build at the end of a lesson: "What about
// the next or last lesson? Options!" The new look ended on the reading bar with
// no way on but Back to Learn. This is the course's own order (the same rows
// the course page lists), one step each way, in every mode. Where there is no
// lesson that way it says so instead of going blank (P15). The host's own
// lesson switch does the moving, so a neighbor that is not yet in the new look
// opens on its full lesson page.
import React from 'react';

const RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

/** The lessons either side of this one in its course's own order: { prev, next }, each { courseKey, lessonId, title } or null. */
export function neighborLessons(lesson, course, courseKey = null) {
  const rows = ((course && (course.schedule || course.lessons)) || []).filter((l) => l && l.id);
  const at = lesson ? rows.findIndex((l) => l.id === lesson.id) : -1;
  const key = courseKey || (course && (course.key || (course.meta && course.meta.key))) || null;
  const pick = (l) => (l ? { courseKey: key, lessonId: l.id, title: typeof l.title === 'string' && l.title.trim() ? l.title : l.id } : null);
  if (at < 0) return { prev: null, next: null };
  return { prev: pick(rows[at - 1]), next: pick(rows[at + 1]) };
}

// BACK TO THE LIST, WHERE THE LESSON ENDS (DR-2379). Darrell 2026-12-25: "at the bottom
// of the lessons... we need to be able to go to the list again... not only the previous
// or next... Maybe users want to not finish a series of lessons and want to jump around".
export default function LessonNav({ title = '', prev = null, next = null, onOpen = null, courseTitle = '', onCourseList = null, onAllLessons = null, tools = null }) {
  const ways = !!(onOpen && (prev || next));
  if (!ways && !onCourseList && !onAllLessons && !tools) return null;
  const go = (n) => () => onOpen(n.courseKey, n.lessonId);
  const list = (label, sub2, onClick, testid) => (
    <button type="button" className={`le-nav-btn le-nav-btn--list ${RING}`} onClick={onClick} data-testid={testid}>
      <span className="le-nav-k">☰ {label}</span>
      <span className="le-nav-t">{sub2}</span>
    </button>
  );
  return (
    <>
    {(onCourseList || onAllLessons) && (
      <nav className="le-nav" aria-label="Back to the list of lessons" data-read-skip="" data-testid="le-lists">
        {onCourseList && list('Back to the list', courseTitle || 'This course', onCourseList, 'le-course-list')}
        {onAllLessons && list('All lessons', 'Every course, and what is liked most', onAllLessons, 'le-all-lessons')}
      </nav>
    )}
    {ways && <nav className="le-nav" aria-label="Previous and next lesson" data-read-skip="" data-testid="le-lesson-nav">
      {prev ? (
        <button type="button" className={`le-nav-btn ${RING}`} onClick={go(prev)} data-testid="le-prev-lesson">
          <span className="le-nav-k">‹ Previous lesson</span>
          <span className="le-nav-t">{prev.title}</span>
        </button>
      ) : (
        <span className="le-nav-none" data-testid="le-prev-none">
          This is the first lesson of the course.
        </span>
      )}
      {next ? (
        <button type="button" className={`le-nav-btn le-nav-btn--next ${RING}`} onClick={go(next)} data-testid="le-next-lesson">
          <span className="le-nav-k">Next lesson ›</span>
          <span className="le-nav-t">{next.title}</span>
        </button>
      ) : (
        <span className="le-nav-none" data-testid="le-next-none">
          This is the last lesson of the course.
        </span>
      )}
    </nav>}
    {/* The name of the lesson that just ended, in the open space at the very bottom (Darrell 2026-12-27:
        "that way we can know which one we just read"). */}
    {title && (
      <p className="le-nav-here" data-read-skip="" data-testid="le-just-read">
        <span className="le-nav-k">You just read</span>
        <span className="le-nav-t">{title}</span>
      </p>
    )}
    {/* The heart, every reaction, Share, Present and the four ways, again where the lesson ends: nobody
        climbs back to the top to like or share what they just finished (Darrell 2026-12-27, DR-2438). */}
    {tools && (
      <div className="le-foot" data-read-skip="" data-testid="le-foot-tools">
        {tools}
      </div>
    )}
    </>
  );
}
