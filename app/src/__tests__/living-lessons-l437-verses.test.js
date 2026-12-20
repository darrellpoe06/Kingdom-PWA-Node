// L437 — REBUILT IN PLACE 2026-12-20 (DR-2101, under DR-2084): the shared Living Lesson
// gate (helpers/living-lesson-gate.js, DR-1477) on its kept number and day. The house-built
// lesson said four sentences twice and quoted one verse three times in a field; the rebuild
// keeps the record apart from the text's reports and names the survivors only as people wronged.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll437-beware-of-false-prophets-and-unrighteous-decrees.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll437-beware-of-false-prophets-and-unrighteous-decrees',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 437,
  added: '2026-12-16',
  spine: [
    ['Luke 12:2', 'there is nothing covered, that shall not be revealed'],
    ['Psalms 82:3', 'Defend the poor and fatherless'],
    ['Isaiah 10:1', 'Woe unto them that decree unrighteous decrees'],
    ['Matthew 7:16', 'Ye shall know them by their fruits'],
    ['1 Thessalonians 5:21', 'Prove all things'],
    ['Proverbs 31:8', 'Open thy mouth for the dumb'],
  ],
});
