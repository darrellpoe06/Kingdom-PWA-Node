// L364 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll364-malcolm-x-saved-in-a-cell-the-prayer-on-his-knees-and-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll364-malcolm-x-saved-in-a-cell-the-prayer-on-his-knees-and-the',
  lesson,
  ORDER,
  ADDED,
  order: 364,
  added: '2026-12-01',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  quotedWorks: ['The Autobiography of Malcolm X', 'letter from Mecca', 'letter from Jedda', 'Malcolm X Speaks', 'The Ballot or the Bullet'],
  spine: [
    ['Psalms 119:130', 'The entrance of thy words giveth light'],
    ['Luke 18:13', 'God be merciful to me a sinner'],
    ['James 4:10', 'Humble yourselves in the sight of the Lord, and he shall lift you up'],
    ['Ephesians 3:14', 'I bow my knees unto the Father of our Lord Jesus Christ'],
    ['John 8:36', 'If the Son therefore shall make you free, ye shall be free indeed'],
    ['Acts 17:26', 'hath made of one blood all nations of men'],
    ['Acts 4:12', 'none other name under heaven given among men, whereby we must be saved'],
  ],
});
