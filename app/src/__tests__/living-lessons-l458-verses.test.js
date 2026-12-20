// L458 — REBUILT IN PLACE 2026-12-20 (DR-2099, under DR-2084): the shared Living Lesson
// gate (helpers/living-lesson-gate.js, DR-1477) on its kept number and day. The house-built
// lesson taught Nubia from verses that do not name it; the rebuild teaches only verses that
// name Cush (Ethiopia) or Egypt (Mizraim), and says where the Word is silent.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll458-understanding-ancient-african-civilizations-through-scripture.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll458-understanding-ancient-african-civilizations-through-scripture',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 458,
  added: '2026-12-16',
  spine: [
    ['Genesis 10:6', 'Cush, and Mizraim'],
    ['Isaiah 18:2', 'a people terrible from their beginning hitherto'],
    ['2 Kings 19:9', 'Tirhakah king of Ethiopia'],
    ['Ezekiel 29:10', 'from the tower of Syene even unto the border of Ethiopia'],
    ['Genesis 3:20', 'the mother of all living'],
    ['Isaiah 19:25', 'Blessed be Egypt my people'],
  ],
});
