// L399 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll399-whose-servants-ye-are-the-sum-of-the-laws-you-obey.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll399-whose-servants-ye-are-the-sum-of-the-laws-you-obey',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 399,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Romans 6:16', 'his servants ye are to whom ye obey'],
    ['Galatians 6:7', 'whatsoever a man soweth, that shall he also reap'],
    ['Romans 8:2', 'the law of the Spirit of life in Christ Jesus'],
    ['Ephesians 2:8', 'by grace are ye saved through faith'],
    ['John 14:15', 'If ye love me, keep my commandments'],
    ['Ecclesiastes 12:13', 'keep his commandments'],
    ['Acts 5:29', 'We ought to obey God rather than men'],
  ],
});
