// A lesson on somebody's record, by its title (DR-2536). The list read "ea-gh-obedience-blessing". One the build's own list does not
// carry has its id read as words: never invented, never a code.
import { findLessonInCatalog } from './lesson-pipeline.js';

export function recordedLessonTitle(lessonId, courseKey) {
  const hit = findLessonInCatalog(courseKey ? `${courseKey}/${lessonId}` : lessonId) || findLessonInCatalog(lessonId);
  if (hit) return `${hit.number ? `${hit.number} ` : ''}${hit.title}`;
  const words = String(lessonId || '')
    .replace(/^(ea-gh|ea|gh|[a-z]{1,3}\d+)-/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : 'A lesson';
}
