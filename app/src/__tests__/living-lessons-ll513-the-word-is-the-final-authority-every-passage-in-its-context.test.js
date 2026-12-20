// L513 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll513-the-word-is-the-final-authority-every-passage-in-its-context.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll513-the-word-is-the-final-authority-every-passage-in-its-context',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 513,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Psalms 138:2', 'thou hast magnified thy word above all thy name'],
    ['Isaiah 8:20', 'To the law and to the testimony'],
    ['Ecclesiastes 5:2', 'let thy words be few'],
    ['Romans 2:11', 'there is no respect of persons'],
    ['Proverbs 16:2', 'the LORD weigheth the spirits'],
    ['2 Timothy 1:7', 'a sound mind'],
    ['John 14:27', 'Peace I leave with you'],
  ],
});
