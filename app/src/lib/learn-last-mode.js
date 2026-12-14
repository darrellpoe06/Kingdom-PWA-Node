// =============================================================================
// The way a lesson was last used is the way the next one opens (DR-1808)
// =============================================================================
// Darrell 2026-12-08: "Lessons should be opened to the same type they just
// used... not defaulting to video and then the controls are hard to find."
// A lesson opened by its title, by Continue or from More Lessons used a mode
// written into the caller (Read here, Watch there). Now the mode the reader
// last had open on this device is kept, and any door that does not itself name
// a mode (Play names Listen, Watch Video names Watch) opens in it.
// One key, this device only; nothing about the reader leaves it.
// =============================================================================
export const LESSON_MODES = Object.freeze(['watch', 'read', 'listen', 'study']);
const KEY = 'poetech:learn:last-mode';

/** The mode last used on this device, or `fallback` when none is kept. */
export function lastLessonMode(fallback = 'read') {
  try {
    const v = window.localStorage.getItem(KEY);
    if (LESSON_MODES.includes(v)) return v;
  } catch {
    /* no storage */
  }
  return LESSON_MODES.includes(fallback) ? fallback : 'read';
}

/** Keep `mode` as the one the next lesson opens in. Anything else is ignored. */
export function rememberLessonMode(mode) {
  if (!LESSON_MODES.includes(mode)) return false;
  try {
    window.localStorage.setItem(KEY, mode);
    return true;
  } catch {
    return false;
  }
}
