// L385 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll385-the-africans-who-were-always-in-the-picture.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll385-the-africans-who-were-always-in-the-picture',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 385,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['John 7:24', 'Judge not according to the appearance'],
    ['1 Samuel 16:7', 'the LORD looketh on the heart'],
    ['Jeremiah 38:7', 'Ebedmelech the Ethiopian'],
    ['Jeremiah 38:12', 'Put now these old cast clouts and rotten rags under thine armholes under the cords'],
    ['Acts 5:29', 'We ought to obey God rather than men'],
    ['Exodus 23:1', 'Thou shalt not raise a false report'],
    ['Psalms 78:4', 'We will not hide them from their children'],
    ['Esther 6:1', 'the book of records of the chronicles'],
  ],
});

// What is particular to L385: the Word opens every teaching place before any painting,
// the wise men are kept to what Matthew wrote, the legend is never taught as history,
// and the narrator's two unproven guesses are not taught anywhere.
import { describe as d2, it as i2, expect as e2 } from 'vitest';
d2('L385 — particular to this lesson', () => {
  const places = [lesson.lesson, ...Object.values(lesson.levels)];
  i2('the Word comes before the paintings in every teaching place', () => {
    for (const t of places) {
      e2(t.indexOf('(John 7:24)')).toBeGreaterThan(0);
      e2(t.indexOf('(John 7:24)')).toBeLessThan(t.indexOf('Maurice'));
      e2(t.indexOf('(Jeremiah 38:7)')).toBeLessThan(t.indexOf('Maurice'));
    }
  });
  i2('the legend is named a legend wherever Maurice is taught', () => {
    for (const t of places) e2(t).toMatch(/legend|story says/i);
  });
  i2('the unproven guesses and the corrected claims are not taught', () => {
    const all = JSON.stringify(lesson);
    e2(all).not.toMatch(/hieratic|Morris|Moresca|pathology|103 chess/i);
    e2(all).not.toMatch(/others serve them|being served|attended by others/);
  });
  i2('the wise men are kept to the text: no number, no names in the Word', () => {
    e2(lesson.lesson).toMatch(/gives no number, no names/);
  });
});
