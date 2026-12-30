// The library as one list: the registered courses and the six walks through the
// Word (Torah, Wisdom, Prophets, Gospels, Epistles, Revelation) that Learn builds
// from the Eternal Algorithms. The Institute read only the first set, so its Old
// and New Testament study was in the library and missing from the school (DR-2269).
import { LEARN_CATALOG } from './learn-catalog.js';
import { buildEternalProcessingCourses } from './eternal-algorithms-course.js';

let whole = null;
export function wholeCatalog() {
  if (!whole) whole = [...LEARN_CATALOG, ...buildEternalProcessingCourses()];
  return whole;
}

let scheduled = null;
/** The same list with every course's lessons built, for counting. */
export function wholeCatalogWithLessons() {
  if (!scheduled) scheduled = wholeCatalog().map((c) => (c.schedule ? c : { ...c, schedule: c.buildScheduleRows() }));
  return scheduled;
}
