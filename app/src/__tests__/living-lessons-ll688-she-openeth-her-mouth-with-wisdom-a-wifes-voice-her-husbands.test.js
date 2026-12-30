// L688 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll688-she-openeth-her-mouth-with-wisdom-a-wifes-voice-her-husbands.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll688-she-openeth-her-mouth-with-wisdom-a-wifes-voice-her-husbands',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 688,
  added: '2026-12-30',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 31:26', 'She openeth her mouth with wisdom; and in her tongue is the law of kindness'],
    ['Ephesians 5:21', 'Submitting yourselves one to another in the fear of God'],
    ['1 Peter 3:4', 'a meek and quiet spirit'],
    ['Titus 2:3', 'teachers of good things'],
    ['James 3:10', 'Out of the same mouth proceedeth blessing and cursing'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L688 — a wife’s wise voice, the quiet spirit, submitting one to another, what a mother teaches, and the tongue that curses a people', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('both halves of Ephesians 5 are taught, no comment or generalization is repeated, no third party is named, the host gets no pronoun, and the siblings are named', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(reader()).not.toMatch(/Josh Hart|Ayesha|Curry|Michelle Obama|Shahrazad|Zuri|Zhuri|only black women|never enough|divorce you/i);
    expect(lesson.lesson).toMatch(/\(Ephesians 5:21\)/);
    expect(lesson.lesson).toMatch(/\(Ephesians 5:22\)/);
    expect(lesson.lesson).toMatch(/\(Ephesians 5:25\)/);
    expect(lesson.lesson).toMatch(/this lesson does not rule on it/);
    expect(reader()).not.toMatch(/\bRiva\b[^.]{0,12}\b(she|he)\b/);
    for (const n of ['L380', 'L530', 'L687']) expect(lesson.lesson).toContain(n);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-30/);
  });
});
