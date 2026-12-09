// L401 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll401-they-did-work-wilily-the-front-company-and-the-question.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll401-they-did-work-wilily-the-front-company-and-the-question',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 401,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Joshua 9:4', 'They did work wilily'],
    ['Joshua 9:14', 'asked not counsel at the mouth of the LORD'],
    ['Luke 12:2', 'there is nothing covered, that shall not be revealed'],
    ['Deuteronomy 19:15', 'at the mouth of two witnesses'],
    ['Romans 13:7', 'Render therefore to all their dues'],
    ['Proverbs 27:23', 'Be thou diligent to know the state of thy flocks'],
    ['2 Corinthians 8:21', 'not only in the sight of the Lord, but also in the sight of men'],
    ['Proverbs 28:13', 'He that covereth his sins shall not prosper'],
  ],
});
