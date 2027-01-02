// L706 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll706-he-that-sweareth-to-his-own-hurt-and-changeth-not-testimony.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll706-he-that-sweareth-to-his-own-hurt-and-changeth-not-testimony',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 706,
  added: '2027-01-02',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Psalms 15:4', 'He that sweareth to his own hurt, and changeth not'],
    ['Exodus 20:16', 'Thou shalt not bear false witness against thy neighbour.'],
    ['Romans 13:7', 'Render therefore to all their dues'],
    ['Proverbs 18:17', 'his neighbour cometh and searcheth him'],
    ['Proverbs 31:9', 'plead the cause of the poor and needy'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L706 — a word kept under oath, public money as appointed, and both sides heard', () => {
  it('every band carries the kept oath, the command against false witness, and the other side heard', () => {
    for (const t of bands()) {
      expect(t).toContain('He that sweareth to his own hurt, and changeth not');
      expect(t).toContain('Thou shalt not bear false witness against thy neighbour.');
      expect(t).toContain('his neighbour cometh and searcheth him');
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });

  it('keeps the charge the congressman’s and names no party as His judgment', () => {
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) expect(t).toMatch(/the charge is (his|the congressman’s)/);
    expect(reader()).not.toMatch(/Republican|Democrat|Ellison/);
  });

  it('names its siblings and does not re-teach them', () => {
    for (const id of ['L471', 'L502']) expect(lesson.lesson).toContain(id);
  });
});
