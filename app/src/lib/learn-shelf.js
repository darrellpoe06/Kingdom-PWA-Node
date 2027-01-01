// The shelf without the books: each course's key, title, department, helper tag and how many lessons it has (DR-2459).
// learn-shelf.json is written from learn-catalog.js by scripts/derive-learn-discover-index.mjs, at the same time and for the
// same reasons as the discover index. A screen that only counts or names courses reads this, so the first screen does not
// carry the text of every lesson.
import SHELF from './learn-shelf.json';
import { LOVE_CORNER_DEPARTMENTS } from './lesson-links.js';

export const LEARN_SHELF = Object.freeze(SHELF.courses);

/** Every library in every app, counted when the app is built (scripts/library-counts.mjs, DR-2647). Null when it was not counted. */
export const ALL_LIBRARIES = SHELF.all || null;

export function shelfCategory(key) {
  const entry = LEARN_SHELF.find((c) => c.key === key);
  return (entry && entry.meta && entry.meta.category) || null;
}

/**
 * IS THIS A LINK TO A POETECH-SUBJECT LESSON? (DR-1428) A signed-out visitor
 * on a public church link wears the Love Corner brand (DR-0290). A lesson link
 * for a PoeTech subject (Business, A.I., Real Estate...) now opens in PoeTech,
 * so it must wear PoeTech. True only for a course this registry declares in a
 * non-spiritual department; an unknown course stays the church's (the old
 * default), so no link already sent changes for the worse.
 */
export function isPoeTechLessonLink(search = typeof window !== 'undefined' && window.location ? window.location.search : '') {
  try {
    const key = (new URLSearchParams(search || '').get('course') || '').trim();
    const dept = key ? shelfCategory(key) : null;
    return !!dept && !LOVE_CORNER_DEPARTMENTS.includes(dept);
  } catch {
    return false;
  }
}
