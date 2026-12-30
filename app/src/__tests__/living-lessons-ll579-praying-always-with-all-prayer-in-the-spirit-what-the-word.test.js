// L579 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll579-praying-always-with-all-prayer-in-the-spirit-what-the-word.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll579-praying-always-with-all-prayer-in-the-spirit-what-the-word',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 579,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Ephesians 6:18', 'Praying always with all prayer and supplication in the Spirit'],
    ['Jude 1:20', 'building up yourselves on your most holy faith, praying in the Holy Ghost'],
    ['Romans 8:26', 'the Spirit itself maketh intercession for us with groanings which cannot be uttered'],
    ['1 Corinthians 14:15', 'I will pray with the spirit, and I will pray with the understanding also'],
    ['John 4:24', 'they that worship him must worship him in spirit and in truth'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];

describe('L579 — the phrase taught by the Word’s own use, tongues pointed to L81 and L378, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and names the Spirit’s leading', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/led (by|or empowered by)|led, moved, or empowered/);
    }
  });
  it('points to L81 and L378 for tongues, finds the garbled citation by its words, and carries no Greek claim', () => {
    for (const text of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) {
      expect(text).toContain('L81');
      expect(text).toContain('L378');
    }
    expect(JSON.stringify(lesson)).toContain('(1 Thessalonians 1:5)');
    expect(JSON.stringify({ ...lesson, id: '' })).not.toMatch(/genitive|genative|stagmo|genealosis/);
  });
});
