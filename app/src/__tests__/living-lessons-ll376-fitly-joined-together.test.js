// L376 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll376-fitly-joined-together.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll376-fitly-joined-together',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 376,
  added: '2026-12-08',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Ephesians 4:16', 'fitly joined together'],
    ['Ephesians 4:16', 'that which every joint supplieth'],
    ['Ephesians 4:12', 'for the work of the ministry'],
    ['Ecclesiastes 4:12', 'a threefold cord is not quickly broken'],
    ['Nehemiah 4:6', 'the people had a mind to work'],
    ['Acts 17:11', 'searched the scriptures daily'],
    ['Psalms 46:10', 'Be still, and know that I am God'],
    ['1 Thessalonians 5:21', 'Prove all things; hold fast that which is good'],
  ],
});

// What is particular to L376: the material is an assistant's answer nobody could
// source, so the Word opens every place, the figures are attributed to the assistant,
// no private person is named, and the earlier one-machine lessons are named.
import { describe as d2, it as i2, expect as e2 } from 'vitest';
import { processLanguage } from '../lib/process-language.js';
d2('L376 — particular to this lesson', () => {
  const places = [lesson.lesson, ...Object.values(lesson.levels)];
  i2('the Word comes before the cards in every teaching place', () => {
    for (const t of places) {
      e2(t.indexOf('Ephesians 4:16')).toBeGreaterThan(0);
      e2(t.indexOf('Ephesians 4:16')).toBeLessThan(t.search(/graphics card|computer helper|A\.I\. (assistant|helper)/));
    }
  });
  i2('the figures are attributed to the assistant as claims, and UNCHECKED names what no source stands behind', () => {
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) e2(t).toMatch(/assistant’s claims?\b/);
    e2(lesson.inApp).toMatch(/The assistant’s claim only, with no source behind it/);
    e2(UNCHECKED).toMatch(/phone price/);
    e2(UNCHECKED).toMatch(/unverified/);
  });
  i2('every place that carries a dollar figure calls it a claim', () => {
    for (const t of [...places, lesson.inApp]) {
      if (/\bdollars\b/.test(t)) e2(t).toMatch(/assistant’s claims?\b|claims, not a quote/);
    }
  });
  i2('the reader hears the subject, not our errand (DR-1689)', () => {
    e2(processLanguage(lesson)).toEqual([]);
  });
  i2('names no link and no vendor address', () => {
    e2(JSON.stringify(lesson)).not.toMatch(/https?:|www\.|\.com\b/i);
  });
  i2('the adult text names the earlier lessons it builds on', () => {
    e2(lesson.lesson).toMatch(/The Infrastructure week 7/);
    e2(lesson.lesson).toMatch(/Sovereign A\.I\. week 2\b/);
    e2(lesson.lesson).toMatch(/Sovereign A\.I\. week 84/);
  });
  i2('Psalm 46 is read from its trouble, not only its stillness, in every place', () => {
    for (const t of places) e2(t.indexOf('(Psalms 46:1)')).toBeLessThan(t.indexOf('(Psalms 46:10)'));
  });
});
