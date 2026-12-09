// L389 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll389-not-by-might-nor-by-power-the-light-the-young-are-leaving.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll389-not-by-might-nor-by-power-the-light-the-young-are-leaving',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 389,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Zechariah 4:6', 'Not by might, nor by power, but by my spirit'],
    ['Philippians 2:13', 'both to will and to do of his good pleasure'],
    ['John 8:12', 'I am the light of the world'],
    ['1 John 4:19', 'We love him, because he first loved us'],
    ['Psalms 145:4', 'One generation shall praise thy works to another'],
    ['Hebrews 12:6', 'For whom the Lord loveth he chasteneth'],
    ['Jeremiah 29:7', 'seek the peace of the city'],
  ],
});

// What is particular to L389: the Word comes before the survey in every teaching
// place, not by might is never taught as not by work, the reported Pew figures are
// attributed, the unchecked figures are not taught, and the neighbor lesson
// (L289) is named.
import { describe as d2, it as i2, expect as e2 } from 'vitest';
d2('L389 — particular to this lesson', () => {
  const places = [lesson.lesson, ...Object.values(lesson.levels)];
  i2('Zechariah 4:6 comes before Pew in every teaching place that names Pew, and before any band names a survey', () => {
    for (const t of places) {
      const word = t.indexOf('Not by might, nor by power, but by my spirit');
      e2(word).toBeGreaterThan(0);
      const pew = t.search(/Pew/);
      if (pew === -1) continue;
      e2(pew).toBeGreaterThan(word);
    }
  });
  i2('not by might is never taught as not by work: the hands of Zerubbabel or the will-and-do verse stand in every place', () => {
    for (const t of places) e2(t).toMatch(/his hands shall also finish it|both to will and to do of his good pleasure/);
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) e2(t).toContain('his hands shall also finish it');
  });
  i2('every Pew figure is attributed, and the unchecked figures from the summary are not taught as fact', () => {
    const all = JSON.stringify(lesson);
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior])
      e2(t).toMatch(/Pew Research Center reported|Pew reported|reported in 2021/);
    for (const unchecked of ['54,028', '74,460', '200,885', '4.6 million', '27 percent', '83 percent', '78 percent', '85 percent'])
      e2(all).not.toContain(unchecked);
    e2(lesson.lesson).toMatch(/circulated and unconfirmed/);
    e2(String(UNCHECKED)).toMatch(/www\.pewresearch\.org/);
  });
  i2('a Father’s correction is kept apart from a man’s injustice in the adult, teen and senior teaching', () => {
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) e2(t).toContain('Exodus 21:16');
  });
  i2('names its neighbor, Why the Oppressed Still Call on Him, and carries no web address or private person', () => {
    for (const t of [lesson.lesson, lesson.inApp, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior])
      e2(t).toMatch(/Why the Oppressed Still Call on Him/);
    e2(JSON.stringify(lesson)).not.toMatch(/https?:|www\.|Darrell/);
  });
});
