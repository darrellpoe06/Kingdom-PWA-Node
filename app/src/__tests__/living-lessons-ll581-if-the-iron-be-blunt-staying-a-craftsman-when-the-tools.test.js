// L581 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll581-if-the-iron-be-blunt-staying-a-craftsman-when-the-tools.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll581-if-the-iron-be-blunt-staying-a-craftsman-when-the-tools',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 581,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Ecclesiastes 10:10', 'If the iron be blunt, and he do not whet the edge, then must he put to more strength: but wisdom is profitable to direct'],
    ['Proverbs 22:29', 'Seest thou a man diligent in his business? he shall stand before kings'],
    ['2 Timothy 2:15', 'a workman that needeth not to be ashamed'],
    ['Exodus 31:3', 'in wisdom, and in understanding, and in knowledge, and in all manner of workmanship'],
    ['Psalms 127:1', 'Except the LORD build the house, they labour in vain that build it'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L581 — the seller named, no promise of tomorrow, why He allows a hard season in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and names that the trainer sells training', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/sells (classes|training)|paid (group|learning community)/);
    }
  });
  it('the survival promise is not taught as a promise, and no AI model or company is named', () => {
    expect(lesson.lesson).toMatch(/this lesson does not repeat it as a promise/);
    expect(reader()).not.toMatch(/\b(Claude|ChatGPT|GPT|Gemini|Copilot|Cursor|OpenAI|Anthropic|Google|Microsoft|AWS|Amazon|Azure|Kubernetes|Terraform)\b|80%/);
  });
});
