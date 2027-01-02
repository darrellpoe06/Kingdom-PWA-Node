// L708 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll708-divers-weights-and-divers-measures-who-writes-the-definition.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll708-divers-weights-and-divers-measures-who-writes-the-definition',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 708,
  added: '2027-01-02',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 20:10', 'Divers weights, and divers measures'],
    ['Isaiah 10:1', 'Woe unto them that decree unrighteous decrees'],
    ['Ezekiel 18:20', 'The soul that sinneth, it shall die'],
    ['Leviticus 19:15', 'but in righteousness shalt thou judge thy neighbour'],
    ['Acts 10:34', 'God is no respecter of persons'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L708 — divers weights condemned, unrighteous decrees, and every soul for its own deed', () => {
  it('every band carries the even scale, the woe on unjust decrees, and the soul that answers for itself', () => {
    for (const t of bands()) {
      expect(t).toContain('Divers weights, and divers measures');
      expect(t).toContain('Woe unto them that decree unrighteous decrees');
      expect(t).toContain('The soul that sinneth, it shall die');
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });

  it('corrects triple to the 100 to 1 ratio and its 2010 narrowing', () => {
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) {
      expect(t).toMatch(/100 to 1/);
      expect(t).toMatch(/18 to 1/);
    }
  });

  it('never quotes the hostile line and never repeats the slogan’s number', () => {
    expect(reader()).not.toMatch(/ate our babies|13\/50|1350|13 ?percent|white supremacist|\bJews?\b/i);
  });

  it('names its siblings and does not re-teach them', () => {
    for (const id of ['L397', 'L454']) expect(lesson.lesson).toContain(id);
  });
});
