// L459 — REBUILT IN PLACE 2026-12-19 (DR-2088, under DR-2084): the shared Living Lesson
// gate (helpers/living-lesson-gate.js, DR-1477) on its kept number and day. DR-2084 had
// replaced the house-built lesson's nineteen quotations of Isaiah 45:17 (a promise spoken
// to the Israel of the Word) with Psalm 24:1 and added the answer to why Yahweh allows
// these conditions; the rebuild keeps both and pins them here.
import { it, expect } from 'vitest';
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll459-breaking-free-from-invisible-chains-understanding-global-financial-imperialism-and-seeking-yahwehs.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll459-breaking-free-from-invisible-chains-understanding-global-financial-imperialism-and-seeking-yahwehs',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 459,
  added: '2026-12-16',
  spine: [
    ['Psalms 24:1', 'The earth is the LORD’s, and the fulness thereof'],
    ['Proverbs 22:7', 'the borrower is servant to the lender'],
    ['Nehemiah 5:11', 'Restore, I pray you, to them, even this day'],
    ['Matthew 18:33', 'Shouldest not thou also have had compassion on thy fellowservant'],
    ['Proverbs 22:22', 'Rob not the poor, because he is poor'],
    ['John 1:29', 'Behold the Lamb of God'],
  ],
});

it('Isaiah 45:17 is not handed to today’s nations, and why He allows it is answered (DR-2084)', () => {
  const all = JSON.stringify(lesson);
  expect(all).not.toMatch(/Isaiah 45:17/);
  expect(lesson.lesson).toMatch(/WHY DOES YAHWEH ALLOW THESE CONDITIONS\?/);
  for (const band of ['child', 'youth', 'teen', 'senior']) expect(lesson.levels[band]).toMatch(/WHY DOES YAHWEH (ALLOW|LET)/);
});
