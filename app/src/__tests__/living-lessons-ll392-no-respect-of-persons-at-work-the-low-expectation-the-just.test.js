// L392 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll392-no-respect-of-persons-at-work-the-low-expectation-the-just.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll392-no-respect-of-persons-at-work-the-low-expectation-the-just',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 392,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['James 2:9', 'if ye have respect to persons, ye commit sin'],
    ['1 Samuel 16:7', 'the LORD looketh on the heart'],
    ['John 7:15', 'How knoweth this man letters, having never learned?'],
    ['Proverbs 11:1', 'a just weight is his delight'],
    ['Colossians 4:1', 'that which is just and equal'],
    ['Galatians 1:10', 'if I yet pleased men, I should not be the servant of Christ'],
    ['Ecclesiastes 4:12', 'a threefold cord is not quickly broken'],
  ],
});

// What is particular to L392: the creator is credited by name, the Word comes before the
// video in every teaching place, the documented history is sorted from his testimony,
// and the Word's correction of partiality turned around is taught, not staged as a debate.
import { describe as d2, it as i2, expect as e2 } from 'vitest';
d2('L392 — particular to this lesson', () => {
  const places = [lesson.lesson, ...Object.values(lesson.levels)];
  i2('credits Richard Ryles in every teaching place', () => {
    for (const t of places) e2(t).toMatch(/Richard (A\. )?Ryles/);
  });
  i2('the Word comes before the video in every teaching place', () => {
    for (const t of places) {
      e2(t.indexOf('James 2:9')).toBeGreaterThan(0);
      e2(t.indexOf('James 2:9')).toBeLessThan(t.indexOf('Ryles'));
    }
  });
  i2('the adult, teen and senior texts sort the documented history from his testimony', () => {
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) {
      e2(t).toMatch(/Griggs v\. Duke Power Company/);
      e2(t).toMatch(/documented/);
      e2(t).toMatch(/not a (measurement|figure)/);
    }
  });
  i2('every teaching place refuses partiality turned around', () => {
    for (const t of places) e2(t).toMatch(/Romans 12:(17|21)/);
  });
  i2('names no private person from the video beyond its public host', () => {
    e2(JSON.stringify(lesson)).not.toMatch(/Joanne|Randall|https?:/);
  });
});
