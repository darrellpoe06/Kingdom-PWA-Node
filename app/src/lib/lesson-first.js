// One lesson by itself (DR-2460): what a shared link shows while the lesson books are still on their way. Each lesson's
// title, verses and words are written to public/lesson-first/<course>/<lesson>.json when the app is built, from the same
// catalog Learn reads, by scripts/derive-learn-discover-index.mjs.
import { parseLessonLink } from './lesson-links.js';
import { resolveForAge } from './learn-framework.js';
import { formatLessonText } from './lesson-format.js';
import { withClearNames } from './clear-names.js';

/** What one lesson's file holds, or null when the lesson has no words of its own to read. */
export function firstLessonOf(lesson) {
  if (!lesson || typeof lesson.title !== 'string') return null;
  const levels = Object.fromEntries(Object.entries(lesson.levels || {}).filter(([, t]) => typeof t === 'string' && t));
  if (!lesson.lesson && !Object.keys(levels).length) return null;
  return { title: lesson.title, ref: (lesson.anchor && lesson.anchor.ref) || '', lesson: lesson.lesson || '', levels };
}

/** Where the lesson a link names is kept, or null when the address names none. */
export function firstLessonUrl(search, base = '/') {
  const { courseKey, lessonId } = parseLessonLink(search);
  if (!/^[\w-]+$/.test(courseKey || '') || !/^[\w-]+$/.test(lessonId || '')) return null;
  return `${base}lesson-first/${courseKey}/${lessonId}.json`;
}

/** The lesson, or null: an address with no file answers with the app's own page, which is not a lesson. */
export async function fetchFirstLesson(url, get = fetch) {
  try {
    const res = await get(url);
    const found = res.ok ? await res.json() : null;
    return found && typeof found.title === 'string' ? found : null;
  } catch {
    return null;
  }
}

const bare = (t) =>
  String(t)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** The words this reader's age reads, in Learn's own order: headings and lines. */
export function firstLessonLines(first, ageBand) {
  const items = formatLessonText(withClearNames(resolveForAge(first, ageBand).text || '')).items;
  // Many lessons begin by saying their own title, which is already on the screen above them.
  return items[0] && items[0].kind !== 'heading' && bare(items[0].text) === bare(first.title) ? items.slice(1) : items;
}
