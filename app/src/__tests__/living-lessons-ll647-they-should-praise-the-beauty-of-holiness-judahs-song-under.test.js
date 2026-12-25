// L647 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll647-they-should-praise-the-beauty-of-holiness-judahs-song-under.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll647-they-should-praise-the-beauty-of-holiness-judahs-song-under',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 647,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['2 Chronicles 20:21', 'should praise the beauty of holiness'],
    ['Psalms 34:1', 'his praise shall continually be in my mouth'],
    ['Daniel 3:18', 'But if not'],
    ['Revelation 5:5', 'the Lion of the tribe of Juda'],
    ['Revelation 7:9', 'of all nations, and kindreds, and people, and tongues'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L647 — Darrell’s frame: Judah’s praise under persecution, his guardrails kept, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
      expect(text).toMatch(/Darrell/);
    }
  });
  it('his guardrails stand: the unproven stays unverified, Judah is the channel for every nation, the siblings are named', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toMatch(/DARRELL’S GUARDRAILS/);
    expect(lesson.lesson).toMatch(/what is not proven stays marked as not proven/);
    expect(lesson.lesson).toMatch(/never a wall/);
    expect(lesson.lesson).toContain('His head and his hairs were white like wool, as white as snow');
    for (const n of ['L456', 'L390', 'L487', 'L482', 'L325', 'L414', 'L648']) expect(lesson.lesson).toContain(n);
    expect(lesson.lesson).toMatch(/No promise the Word speaks to Israel is handed here to any nation today/);
    expect(lesson.lesson).toMatch(/No hostility is shown toward any people/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});

