// L384 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll384-if-thou-sayest-behold-we-knew-it-not-when-the-cameras-turn.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll384-if-thou-sayest-behold-we-knew-it-not-when-the-cameras-turn',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 384,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 24:12', 'If thou sayest, Behold, we knew it not'],
    ['Proverbs 15:3', 'The eyes of the LORD are in every place'],
    ['Genesis 16:13', 'Thou God seest me'],
    ['Luke 10:31', 'passed by on the other side'],
    ['Leviticus 19:15', 'thou shalt not respect the person of the poor, nor honor the person of the mighty'],
    ['Proverbs 20:10', 'Divers weights, and divers measures'],
    ['Genesis 9:6', 'in the image of God'],
    ['Acts 4:20', 'we cannot but speak the things which we have seen and heard'],
    ['Proverbs 31:8', 'Open thy mouth for the dumb'],
  ],
});

// What is particular to L384: the Word comes before the episode in every teaching
// place, the earlier lessons on the same story are named (DR-0610), the program's
// own numbers and labels are attributed, never asserted, and no link is printed.
import { describe as d2, it as i2, expect as e2 } from 'vitest';
d2('L384 — particular to this lesson', () => {
  const places = [lesson.lesson, ...Object.values(lesson.levels)];
  i2('Proverbs 24:12 is quoted before the episode is described, in every teaching place', () => {
    for (const t of places) {
      const word = t.indexOf('If thou sayest, Behold, we knew it not');
      const show = t.search(/Darrell sent/i);
      e2(word).toBeGreaterThan(0);
      e2(show).toBeGreaterThan(word);
    }
  });
  i2('names the lessons that already teach the reinstatement story (L321, with L317 and L319)', () => {
    e2(lesson.lesson).toMatch(/L321/);
    e2(lesson.lesson).toMatch(/L317 and L319/);
    e2(lesson.levels.senior).toMatch(/L321/);
  });
  i2('the program\u2019s count and labels are attributed to the program, never asserted', () => {
    e2(lesson.lesson).toMatch(/the program reported that well over a thousand/);
    for (const t of places) e2(t).not.toMatch(/\bgenocide\b|ethnic cleansing/i);
  });
  i2('prints no link, address or channel handle', () => {
    e2(JSON.stringify(lesson)).not.toMatch(/https?:|www\.|youtu/i);
  });
});
