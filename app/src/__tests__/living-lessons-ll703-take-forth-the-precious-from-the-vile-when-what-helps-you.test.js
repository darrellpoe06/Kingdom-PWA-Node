// L703: the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477), and below it what is particular to this lesson:
// what happened is told as it was, what is believed is told as believed, and what was private stays out.
import { describe, expect, it } from 'vitest';
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll703-take-forth-the-precious-from-the-vile-when-what-helps-you.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll703-take-forth-the-precious-from-the-vile-when-what-helps-you',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 703,
  added: '2027-01-02',
  spine: [
    ['Jeremiah 15:19', 'take forth the precious from the vile'],
    ['Job 6:27', 'ye dig a pit for your friend'],
    ['1 Samuel 15:22', 'to obey is better than sacrifice'],
    ['Jeremiah 17:9', 'The heart is deceitful above all things'],
    ['James 5:4', 'Behold, the hire of the labourers'],
    ['Luke 12:2', 'there is nothing covered, that shall not be revealed'],
    ['Psalms 78:4', 'We will not hide them from their children'],
    ['John 6:68', 'thou hast the words of eternal life'],
  ],
});

describe('L703: told straight', () => {
  const bands = [lesson.lesson, ...Object.values(lesson.levels)];
  it('every age hears what was done, and that it was one lesson and not all', () => {
    for (const t of bands) {
      expect(t).toMatch(/Claude/);
      expect(t).toMatch(/three parts/);
      expect(t).toMatch(/THE LAMB\./);
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
    }
  });
  it('what cannot be proven is said to be unproven, wherever the company is spoken of', () => {
    expect(lesson.lesson).toMatch(/We have found no proof that it does, and we cannot see inside/);
    expect(lesson.levels.teen).toMatch(/we have seen no proof that it does/);
    expect(lesson.levels.senior).toMatch(/We cannot prove otherwise, and we will not say that we can/);
    expect(lesson.levels.youth).toMatch(/We cannot see into the company/);
  });
  it('peace never means hiding harm, at any age', () => {
    expect(lesson.levels.child).toMatch(/tell a grown-up you trust/);
    expect(lesson.levels.youth).toMatch(/Tell a grown-up you trust/);
    expect(lesson.levels.teen).toMatch(/Tell someone you trust/);
    expect(lesson.levels.senior).toMatch(/tell somebody today/);
  });
  it('the retirement age is the real one, and his childhood is not here', () => {
    expect(JSON.stringify(lesson)).not.toMatch(/childhood|trauma|above 70/i);
    expect(lesson.lesson).toMatch(/from 65 to 67/);
  });
});
