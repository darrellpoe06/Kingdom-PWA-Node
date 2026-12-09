// L393 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll393-he-that-answereth-a-matter-before-he-heareth-it-blame-before.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll393-he-that-answereth-a-matter-before-he-heareth-it-blame-before',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 393,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 18:13', 'He that answereth a matter before he heareth it'],
    ['Proverbs 18:17', 'his neighbour cometh and searcheth him'],
    ['John 7:24', 'Judge not according to the appearance'],
    ['Deuteronomy 24:16', 'every man shall be put to death for his own sin'],
    ['Deuteronomy 19:15', 'at the mouth of two witnesses'],
    ['Matthew 5:24', 'first be reconciled to thy brother'],
    ['Proverbs 28:13', 'whoso confesseth and forsaketh them shall have mercy'],
    ['Psalms 133:1', 'how good and how pleasant it is for brethren to dwell together in unity'],
  ],
});
