// L372 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll372-a-good-name-is-rather-to-be-chosen-the-brand-pulled-back.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll372-a-good-name-is-rather-to-be-chosen-the-brand-pulled-back',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 372,
  added: '2026-12-08',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 22:1', 'A good name is rather to be chosen than great riches'],
    ['Ecclesiastes 7:1', 'A good name is better than precious ointment'],
    ['Ecclesiastes 10:1', 'Dead flies cause the ointment of the apothecary to send forth a stinking savour'],
    ['Song of Solomon 2:15', 'the little foxes, that spoil the vines'],
    ['Matthew 5:13', 'if the salt have lost his savour'],
    ['Revelation 2:5', 'repent, and do the first works'],
    ['Luke 10:20', 'your names are written in heaven'],
  ],
});
