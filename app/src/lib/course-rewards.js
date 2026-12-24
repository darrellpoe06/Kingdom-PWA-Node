// The one next tap toward each course's reward (DR-2271). Pure.
//   exam    a lesson read whose exam is not passed (or, for a crown short of 100%, not yet at 100%)
//   read    a lesson not read yet
//   course  nothing left: open the course
/** @param {object} course one of courseStanding().courses  @param {string[]} ids its lesson ids, in order */
export function nextStepFor(course, ids = []) {
  const marks = new Map((course?.lessons || []).map((l) => [l.id, l]));
  const at = (want) => ids.find((id) => want(marks.get(id) || {}));
  const exam = at((l) => l.read && !l.done);
  if (exam) return { kind: 'exam', lessonId: exam };
  const read = at((l) => !l.read);
  if (read) return { kind: 'read', lessonId: read };
  const sharpen = at((l) => !l.mastered);
  if (sharpen) return { kind: 'exam', lessonId: sharpen };
  return { kind: 'course', lessonId: null };
}

const n = (x, one, many) => `${x} ${x === 1 ? one : many}`;

/** What is left before the crown, in words: "1 exam left", "2 to read, 3 exams left", '' when crowned at 100%. */
export function leftFor(course) {
  if (!course) return '';
  const toRead = course.total - course.read;
  const exams = course.total - course.done;
  if (exams > 0) return [...(toRead > 0 ? [`${toRead} to read`] : []), n(exams, 'exam left', 'exams left')].join(', ');
  const short = course.total - course.mastered;
  return short > 0 ? `${n(short, 'exam', 'exams')} to bring to 100%` : '';
}

/**
 * Every course not crowned yet, in the order its crown can be earned: fewest
 * steps left first (a lesson to read is a step, an exam to pass is a step), to
 * the longest last (Darrell 2026-12-23). On a tie, the one already begun.
 */
export function crownsInOrder(stand) {
  const steps = (c) => c.total - c.read + (c.total - c.done);
  return (stand?.courses || [])
    .filter((c) => !c.complete)
    .sort((a, b) => steps(a) - steps(b) || (b.studied || 0) - (a.studied || 0) || a.courseKey.localeCompare(b.courseKey));
}
