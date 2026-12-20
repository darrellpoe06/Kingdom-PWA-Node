// L522 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll522-not-cunningly-devised-fables-the-golden-bough-the-dying-god.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll522-not-cunningly-devised-fables-the-golden-bough-the-dying-god',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 522,
  added: '2026-12-20',
  spine: [
    ['1 Corinthians 15:6', 'he was seen of above five hundred brethren at once'],
    ['2 Peter 1:16', 'we have not followed cunningly devised fables'],
    ['Romans 6:9', 'Christ being raised from the dead dieth no more'],
    ['John 12:24', 'Except a corn of wheat fall into the ground and die'],
    ['Matthew 16:16', 'Thou art the Christ, the Son of the living God'],
  ],
});
