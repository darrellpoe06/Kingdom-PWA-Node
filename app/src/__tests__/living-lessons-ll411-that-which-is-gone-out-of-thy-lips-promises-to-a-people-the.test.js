// L411 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll411-that-which-is-gone-out-of-thy-lips-promises-to-a-people-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll411-that-which-is-gone-out-of-thy-lips-promises-to-a-people-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 411,
  added: '2026-12-16',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Deuteronomy 23:23', 'That which is gone out of thy lips thou shalt keep and perform'],
    ['Ecclesiastes 5:5', 'Better is it that thou shouldest not vow'],
    ['Proverbs 20:6', 'a faithful man who can find?'],
    ['Esther 6:2', 'it was found written'],
    ['Isaiah 55:1', 'without money and without price'],
    ['1 Kings 8:56', 'there hath not failed one word of all his good promise'],
  ],
});
