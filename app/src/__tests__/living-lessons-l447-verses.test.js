// L447 — REBUILT IN PLACE 2026-12-22 (DR-2168, under DR-2084): the shared Living Lesson
// gate (helpers/living-lesson-gate.js, DR-1477) on its kept number and day. The house-built
// lesson quoted a verse three times in one field; the rebuild teaches the sender's own
// paragraph point by point from the Word, the pasted curriculum left to L481.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll447-the-kingdom-of-yahweh-and-social-justice-part-1.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll447-the-kingdom-of-yahweh-and-social-justice-part-1',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 447,
  added: '2026-12-16',
  spine: [
    ['Matthew 25:40', 'Inasmuch as ye have done it unto one of the least of these my brethren'],
    ['Proverbs 17:15', 'he that condemneth the just'],
    ['Luke 8:17', 'For nothing is secret, that shall not be made manifest'],
    ['Matthew 5:15', 'put it under a bushel'],
    ['Jeremiah 17:9', 'The heart is deceitful above all things'],
  ],
});
