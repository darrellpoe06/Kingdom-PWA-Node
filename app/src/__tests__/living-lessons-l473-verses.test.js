// L473 — REBUILT IN PLACE 2026-12-22 (DR-2154, under DR-2084): the shared Living Lesson
// gate (helpers/living-lesson-gate.js, DR-1477) on its kept number and day. The house-built
// lesson quoted a verse three times in one field and said a sentence twice; the rebuild
// teaches what the Word says of chance and of Yahweh's hand over it.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll473-understanding-luck-through-biblical-principles.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll473-understanding-luck-through-biblical-principles',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 473,
  added: '2026-12-17',
  spine: [
    ['Ecclesiastes 9:11', 'time and chance happeneth to them all'],
    ['Proverbs 16:33', 'The lot is cast into the lap; but the whole disposing thereof is of the LORD'],
    ['Proverbs 16:9', 'but the LORD directeth his steps'],
    ['James 1:17', 'Every good gift and every perfect gift is from above'],
    ['Proverbs 10:4', 'the hand of the diligent maketh rich'],
  ],
});
