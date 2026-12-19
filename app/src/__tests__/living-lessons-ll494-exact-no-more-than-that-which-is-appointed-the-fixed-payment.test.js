// L494 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll494-exact-no-more-than-that-which-is-appointed-the-fixed-payment.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll494-exact-no-more-than-that-which-is-appointed-the-fixed-payment',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 494,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Luke 3:13', 'Exact no more than that which is appointed you'],
    ['Romans 13:7', 'Render therefore to all their dues'],
    ['Leviticus 25:23', 'the land is mine'],
    ['Proverbs 27:12', 'A prudent man foreseeth the evil'],
    ['Isaiah 65:21', 'they shall build houses, and inhabit them'],
  ],
});
