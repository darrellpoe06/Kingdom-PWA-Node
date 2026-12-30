// L564 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll564-they-shall-never-perish-the-keeping-of-yahweh-the-warnings.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll564-they-shall-never-perish-the-keeping-of-yahweh-the-warnings',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 564,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['John 10:28', 'neither shall any man pluck them out of my hand'],
    ['Philippians 1:6', 'which hath begun a good work in you will perform it'],
    ['Hebrews 3:13', 'exhort one another daily'],
    ['Luke 8:15', 'keep it, and bring forth fruit with patience'],
    ['1 John 1:9', 'If we confess our sins, he is faithful and just to forgive us'],
  ],
});

import { describe, it, expect } from 'vitest';

describe('L564 — the Word taught, not a debate staged (DR-0098), and no insult carried', () => {
  it('every band is weighed by the Word, and the insults on both sides are named only to be set aside', () => {
    for (const [k, t] of Object.entries(lesson.levels)) expect(t, k).toMatch(/WEIGHED BY THE WORD/);
    expect(JSON.stringify(lesson)).not.toMatch(/\bcult\b/);
  });
  it('the claim that a believer is never called a sinner is tested against 1 Timothy 1:15, and UNCHECKED is dated', () => {
    expect(lesson.lesson).toMatch(/\(1 Timothy 1:15\)/);
    expect(UNCHECKED).toMatch(/re-review: \d{4}-\d{2}-\d{2}/);
  });
});
