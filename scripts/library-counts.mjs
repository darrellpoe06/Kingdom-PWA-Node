// Every library our apps hold, counted from the library itself (DR-2647). Nobody types a number.
// Written beside the shelf each time the app is built, so a course added anywhere changes what the front page says.
import { learnInventory } from '../app/src/lib/learn-presentation/integrity.js';
import { TRAINING_LIBRARY } from '../app/src/lib/tlc-training-library.js';
import { ACADEMY_AUDIENCE_KEYS, audienceTracks } from '../app/src/lib/practice-academy.js';
import { COURSES } from '../app/src/modules/academy/catalog.js';
import { STORYBOOKS } from '../app/src/lib/kids/storybooks.js';
import { EPISODES } from '../app/src/lib/kids/theater.js';

export function libraryCounts() {
  const sum = (a, n) => a.reduce((t, x) => t + n(x), 0);
  const learn = learnInventory(); // every course Learn opens, the six of The Eternal Algorithms with it
  const tracks = [...new Map(ACADEMY_AUDIENCE_KEYS.flatMap((k) => audienceTracks(k)).map((t) => [t.key, t])).values()]; // one shown to two audiences is one
  const tlc = [...TRAINING_LIBRARY, ...tracks];
  return {
    learn: { courses: learn.length, lessons: sum(learn, (c) => c.lessons.length) },
    tlc: { courses: tlc.length, lessons: sum(tlc, (c) => (c.modules || []).length) },
    academy: { courses: COURSES.length, lessons: new Set(COURSES.flatMap((c) => c.chapters)).size },
    kids: { books: STORYBOOKS.length, shows: EPISODES.filter((e) => e.status === 'published').length },
  };
}
