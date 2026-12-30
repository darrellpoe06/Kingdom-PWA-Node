// L452 — REBUILT IN PLACE 2026-12-22 (DR-2155, under DR-2084): the shared Living Lesson
// gate (helpers/living-lesson-gate.js, DR-1477) on its kept number and day. The house-built
// lesson quoted a verse three times in one field and said a sentence twice; the rebuild
// weighs a compilation's many voices on race by one balance from the Word.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll452-equality-before-yahweh-challenging-racism-and-systemic-injustice.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll452-equality-before-yahweh-challenging-racism-and-systemic-injustice',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 452,
  added: '2026-12-16',
  spine: [
    ['Proverbs 20:10', 'Divers weights, and divers measures, both of them are alike abomination to the LORD'],
    ['Proverbs 16:11', 'A just weight and balance are the LORD’s'],
    ['Ezekiel 18:20', 'The son shall not bear the iniquity of the father'],
    ['Acts 10:34', 'God is no respecter of persons'],
    ['1 John 4:20', 'If a man say, I love God, and hateth his brother, he is a liar'],
  ],
});
