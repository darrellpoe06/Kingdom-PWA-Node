// L505 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll505-yet-no-man-remembered-that-same-poor-man-the-distiller-who.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll505-yet-no-man-remembered-that-same-poor-man-the-distiller-who',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 505,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Ecclesiastes 9:15', 'yet no man remembered that same poor man'],
    ['John 4:38', 'other men laboured, and ye are entered into their labours'],
    ['Luke 14:13', 'when thou makest a feast, call the poor'],
    ['Proverbs 18:17', 'He that is first in his own cause seemeth just'],
    ['Romans 12:19', 'Vengeance is mine; I will repay'],
    ['Hebrews 6:10', 'God is not unrighteous to forget your work and labour of love'],
  ],
});
