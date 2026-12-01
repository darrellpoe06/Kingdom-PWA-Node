// L362 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll362-malcolm-x-the-ballot-or-the-bullet-a-mans-vote-a-peoples.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll362-malcolm-x-the-ballot-or-the-bullet-a-mans-vote-a-peoples',
  lesson,
  ORDER,
  ADDED,
  order: 362,
  added: '2026-12-01',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  quotedWorks: ['The Autobiography of Malcolm X', 'letter from Mecca', 'letter from Jedda', 'Malcolm X Speaks', 'The Ballot or the Bullet'],
  spine: [
    ['Amos 5:24', 'let judgment run down as waters'],
    ['Micah 6:8', 'to do justly, and to love mercy'],
    ['Proverbs 31:9', 'plead the cause of the poor and needy'],
    ['Romans 13:4', 'he is the minister of God to thee for good'],
    ['Romans 12:19', 'Vengeance is mine; I will repay, saith the Lord'],
    ['Acts 17:26', 'hath made of one blood all nations of men'],
  ],
});
