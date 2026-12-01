// The Word leads Learn's course grid (Darrell 2026-12-01: "We need the Word lessons
// first... and one click to see all of them").
//
// The Word courses are the courses whose subject is Scripture itself: the whole
// Word end to end, the six deep-processing walks through the books in canon order,
// and the lessons drawn from the Word. They lead in this order; every other course
// keeps the order the index gives it.

export const WORD_COURSE_ORDER = Object.freeze([
  'who-he-is',
  'eternal-torah',
  'eternal-wisdom',
  'eternal-prophets',
  'eternal-gospels',
  'eternal-epistles',
  'eternal-revelation',
  'living-lessons',
]);

// The departments that carry the Word lead the department chips.
export const WORD_DEPARTMENTS = Object.freeze(['The Eternal Algorithms', 'The Word & The Way']);

const RANK = new Map(WORD_COURSE_ORDER.map((k, i) => [k, i]));

export const isWordCourse = (c) => !!c && RANK.has(c.k);

/** Courses with the Word courses first (canon order), the rest in their given order. */
export function wordFirst(courses) {
  const list = Array.isArray(courses) ? courses : [];
  const word = list.filter(isWordCourse).sort((a, b) => RANK.get(a.k) - RANK.get(b.k));
  return [...word, ...list.filter((c) => !isWordCourse(c))];
}

/** Department names with the Word departments first, the rest in their given order. */
export function wordDepartmentsFirst(depts) {
  const list = Array.isArray(depts) ? depts : [];
  const lead = WORD_DEPARTMENTS.filter((d) => list.includes(d));
  return [...lead, ...list.filter((d) => !WORD_DEPARTMENTS.includes(d))];
}
