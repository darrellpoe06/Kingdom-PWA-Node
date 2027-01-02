// L712: the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477), and below it what is particular to this lesson.
import { describe, expect, it } from 'vitest';
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll712-which-teacheth-thee-to-profit-who-gets-the-gain-of-your.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll712-which-teacheth-thee-to-profit-who-gets-the-gain-of-your',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 712,
  added: '2027-01-02',
  spine: [
    ['Proverbs 14:23', 'In all labour there is profit'],
    ['Isaiah 48:17', 'which teacheth thee to profit'],
    ['Luke 10:7', 'the labourer is worthy of his hire'],
    ['Mark 8:36', 'what shall it profit a man'],
    ['Romans 8:31', 'If God be for us, who can be against us?'],
    ['2 Corinthians 13:5', 'prove your own selves'],
    ['Psalms 34:8', 'O taste and see that the LORD is good'],
    ['John 1:29', 'Behold the Lamb of God'],
  ],
});

describe('L712: told fairly', () => {
  it('no age is told that every employer robs, or that every worker is honest', () => {
    expect(lesson.lesson).toMatch(/Most employers pay what they owe/);
    expect(lesson.levels.teen).toMatch(/There are honest employers everywhere/);
    for (const t of [lesson.lesson, ...Object.values(lesson.levels)]) expect(t).toMatch(/Romans 7:21/);
  });
  it('a child who is cheated or afraid is sent to a parent, never alone', () => {
    expect(lesson.levels.child).toMatch(/do not go alone\. Tell your mom or your dad/);
    expect(lesson.levels.youth).toMatch(/bring a parent with you/);
  });
});
