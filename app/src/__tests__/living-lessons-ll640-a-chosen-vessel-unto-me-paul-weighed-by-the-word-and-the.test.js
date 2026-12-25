// L640 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll640-a-chosen-vessel-unto-me-paul-weighed-by-the-word-and-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll640-a-chosen-vessel-unto-me-paul-weighed-by-the-word-and-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 640,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Acts 9:15', 'he is a chosen vessel unto me'],
    ['Matthew 26:28', 'this is my blood of the new testament, which is shed for many for the remission of sins'],
    ['2 Peter 3:15', 'our beloved brother Paul'],
    ['Romans 3:31', 'Do we then make void the law through faith? God forbid: yea, we establish the law.'],
    ['John 1:29', 'Behold the Lamb of God, which taketh away the sin of the world.'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L640 — nine arguments weighed, the Blood from His own mouth, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('each argument is weighed, the Blood is from Jesus, and the first lesson is named', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toMatch(/THE NINE ARGUMENTS WEIGHED/);
    expect(lesson.lesson).toMatch(/It is from Jesus’ own mouth/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});

