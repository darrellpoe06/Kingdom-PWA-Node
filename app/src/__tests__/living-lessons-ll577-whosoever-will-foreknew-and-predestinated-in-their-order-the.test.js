// L577 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll577-whosoever-will-foreknew-and-predestinated-in-their-order-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll577-whosoever-will-foreknew-and-predestinated-in-their-order-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 577,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Romans 8:29', 'For whom he did foreknow, he also did predestinate to be conformed to the image of his Son'],
    ['2 Peter 3:9', 'not willing that any should perish, but that all should come to repentance'],
    ['1 John 2:2', 'and not for ours only, but also for the sins of the whole world'],
    ['Revelation 22:17', 'whosoever will, let him take the water of life freely'],
    ['2 Peter 1:10', 'give diligence to make your calling and election sure'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L577 — no camp staged, Romans 8 in its order, L457 agreed with, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows refusal, and names the order of Romans 8:29', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/[Ff]oreknow (comes|stands) first|foreknew first|Knowing first|putting knowing first|puts knowing first/);
    }
  });
  it('points to L457 on Daniel 9, carries none of the labels, and hands no promise to a nation', () => {
    for (const text of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) expect(text).toContain('L457');
    expect(reader()).not.toMatch(/idolat|cultic|Zionist|Jesuit|Ribera|Darby|457 BC/);
    expect(lesson.lesson).toMatch(/no promise in them is handed here to any nation today/);
  });
});
