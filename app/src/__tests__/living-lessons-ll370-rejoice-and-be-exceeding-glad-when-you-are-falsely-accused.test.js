// L370 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll370-rejoice-and-be-exceeding-glad-when-you-are-falsely-accused.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll370-rejoice-and-be-exceeding-glad-when-you-are-falsely-accused',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 370,
  added: '2026-12-07',
  // [reference, a span every text quotes]: the blessing, the false charge, the command to rejoice, Joseph's sentence, the purpose, the pattern of Jesus, the truthful answer.
  spine: [
    ['Matthew 5:10', 'Blessed are they which are persecuted for righteousness’ sake'],
    ['Matthew 5:11', 'shall say all manner of evil against you falsely, for my sake'],
    ['Matthew 5:12', 'Rejoice, and be exceeding glad: for great is your reward in heaven'],
    ['Genesis 50:20', 'ye thought evil against me; but God meant it unto good'],
    ['Romans 8:28', 'all things work together for good to them that love God'],
    ['1 Peter 2:23', 'when he was reviled, reviled not again'],
    ['John 18:23', 'If I have spoken evil, bear witness of the evil'],
  ],
});
