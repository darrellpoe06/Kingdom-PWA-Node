// L443 — REBUILT IN PLACE 2026-12-22 (DR-2167, under DR-2084): the shared Living Lesson
// gate (helpers/living-lesson-gate.js, DR-1477) on its kept number and day. The house-built
// lesson quoted a verse three times in one field; the rebuild teaches how a husband speaks of
// his wife in public, one account before Yahweh, and the soft answer, quoting no panelist.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll443-equality-and-accountability-in-marriage-what-does-the-bible-say.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll443-equality-and-accountability-in-marriage-what-does-the-bible-say',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 443,
  added: '2026-12-16',
  spine: [
    ['1 Peter 3:7', 'giving honour unto the wife'],
    ['Ephesians 5:33', 'so love his wife even as himself'],
    ['Galatians 3:28', 'ye are all one in Christ Jesus'],
    ['Romans 14:12', 'every one of us shall give account of himself to God'],
    ['Proverbs 15:1', 'A soft answer turneth away wrath'],
  ],
});
