// L468 — REBUILT IN PLACE 2026-12-20 (DR-2112, under DR-2084): the shared Living Lesson
// gate (helpers/living-lesson-gate.js, DR-1477) on its kept number and day. The house-built
// lesson said four sentences twice and quoted two verses three times each in a field; the
// rebuild answers its question from the Word: one blood, the new man, and no people ranked.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll468-pro-black-and-christian-a-historical-perspective.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll468-pro-black-and-christian-a-historical-perspective',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 468,
  added: '2026-12-17',
  spine: [
    ['Acts 17:26', 'made of one blood all nations of men'],
    ['Colossians 3:11', 'Christ is all, and in all'],
    ['Revelation 7:9', 'of all nations, and kindreds, and people, and tongues'],
    ['Acts 6:3', 'look ye out among you seven men of honest report'],
    ['Matthew 5:36', 'thou canst not make one hair white or black'],
    ['Psalms 103:6', 'executeth righteousness and judgment for all that are oppressed'],
  ],
});
