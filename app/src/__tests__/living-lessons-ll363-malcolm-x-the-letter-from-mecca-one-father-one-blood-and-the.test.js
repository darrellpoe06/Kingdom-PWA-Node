// L363 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll363-malcolm-x-the-letter-from-mecca-one-father-one-blood-and-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll363-malcolm-x-the-letter-from-mecca-one-father-one-blood-and-the',
  lesson,
  ORDER,
  ADDED,
  order: 363,
  added: '2026-12-01',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  // The published works it quotes Malcolm X from (each checked word for word against the work when written; named in sources).
  quotedWorks: ['The Autobiography of Malcolm X', 'letter from Mecca', 'letter from Jedda', 'Malcolm X Speaks', 'The Ballot or the Bullet'],
  spine: [
    ['Malachi 2:10', 'Have we not all one father?'],
    ['Acts 17:26', 'hath made of one blood all nations of men'],
    ['Acts 10:34', 'God is no respecter of persons'],
    ['Ephesians 2:14', 'hath broken down the middle wall of partition between us'],
    ['John 1:29', 'Behold the Lamb of God'],
    ['Acts 4:12', 'Neither is there salvation in any other'],
  ],
});
