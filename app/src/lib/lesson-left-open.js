// =============================================================================
// A lesson left open by a reload opens again (DR-1808)
// =============================================================================
// Darrell 2026-12-08: after an update "it'll come back up. It will just tell me
// I was reading this, but it will not literally take me back to the exact
// location." A reload (an update, or the reader's own refresh) dropped the open
// lesson and landed on the Learn page. While a lesson is open its ids are kept
// for this tab; closing it clears them; a page that loads and finds them opens
// that lesson again, on its saved place. Ids only, this tab only, half an hour.
// =============================================================================
const KEY = 'poetech:learn:lesson-open';
export const LEFT_OPEN_MS = 30 * 60 * 1000;

const store = () => {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};

export function markLessonOpen(courseKey, lessonId, now = Date.now()) {
  const s = store();
  if (!s || !courseKey || !lessonId) return false;
  try {
    s.setItem(KEY, JSON.stringify({ courseKey: String(courseKey), lessonId: String(lessonId), at: now }));
    return true;
  } catch {
    return false;
  }
}

export function clearLessonOpen() {
  const s = store();
  try {
    if (s) s.removeItem(KEY);
  } catch {
    /* no storage */
  }
}

/** { courseKey, lessonId } of the lesson a reload left open, or null. */
export function lessonLeftOpen(now = Date.now()) {
  const s = store();
  if (!s) return null;
  try {
    const v = JSON.parse(s.getItem(KEY) || 'null');
    if (!v || typeof v.courseKey !== 'string' || typeof v.lessonId !== 'string' || !v.courseKey || !v.lessonId) return null;
    if (!(now - Number(v.at) < LEFT_OPEN_MS) || now < Number(v.at)) return null;
    return { courseKey: v.courseKey, lessonId: v.lessonId };
  } catch {
    return null;
  }
}
