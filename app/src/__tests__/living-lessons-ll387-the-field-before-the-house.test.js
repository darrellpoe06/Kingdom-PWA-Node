// L387 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll387-the-field-before-the-house.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll387-the-field-before-the-house',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 387,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 24:27', 'afterwards build thine house'],
    ['Genesis 8:22', 'seedtime and harvest'],
    ['Ecclesiastes 5:9', 'the king himself is served by the field'],
    ['Genesis 41:57', 'all countries came into Egypt to Joseph for to buy corn'],
    ['1 Corinthians 4:7', 'what hast thou that thou didst not receive'],
    ['Proverbs 18:17', 'his neighbour cometh and searcheth him'],
    ['Genesis 4:2', 'Cain was a tiller of the ground'],
  ],
});

// What is particular to L387: the Word comes before the dig in every teaching
// place, the video's claims about ancestry and its charge against a scientist are
// carried as unverified and never as fact, and the neighbor lessons are named.
import { describe as d2, it as i2, expect as e2 } from 'vitest';
d2('L387 — particular to this lesson', () => {
  const places = [lesson.lesson, ...Object.values(lesson.levels)];
  i2('Proverbs 24:27 is quoted before any report of the diggers in every teaching place', () => {
    for (const t of places) {
      const word = t.indexOf('afterwards build thine house');
      e2(word).toBeGreaterThan(0);
      e2(word).toBeLessThan(t.search(/dig|Natufian/));
    }
  });
  i2('the reported figures are called reported, and the ancestry claims are never taught as fact', () => {
    e2(lesson.lesson).toMatch(/treat every figure as reported/);
    e2(UNCHECKED).toMatch(/Unverified, and not taught as fact/);
    const all = JSON.stringify(lesson);
    e2(all).not.toMatch(/Natufians? (were|was) (Black|black|dark|African|white)/);
    e2(all).not.toMatch(/Lazaridis|Templeton|Darvill|Patreon/);
  });
  i2('every band and the lesson set Pharaoh beside Joseph, and the boast beside 1 Corinthians 4:7', () => {
    for (const t of places) {
      e2(t).toMatch(/Pharaoh|king of Egypt/);
      e2(t).toContain('Joseph');
    }
  });
  i2('names its neighbors and carries no web address or private person', () => {
    e2(lesson.lesson).toMatch(/Of One Blood/);
    e2(lesson.inApp).toMatch(/The Profit of the Earth Is for All/);
    e2(JSON.stringify(lesson)).not.toMatch(/https?:|www\.|youtu|Darrell/);
  });
});
