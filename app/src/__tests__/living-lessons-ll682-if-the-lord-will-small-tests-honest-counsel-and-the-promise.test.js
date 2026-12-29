// L682 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll682-if-the-lord-will-small-tests-honest-counsel-and-the-promise.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll682-if-the-lord-will-small-tests-honest-counsel-and-the-promise',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 682,
  added: '2026-12-29',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['James 4:15', 'If the Lord will, we shall live, and do this, or that'],
    ['Proverbs 20:18', 'Every purpose is established by counsel'],
    ['Proverbs 14:23', 'In all labour there is profit'],
    ['1 Timothy 6:9', 'they that will be rich fall into temptation and a snare'],
    ['1 Peter 4:10', 'As every man hath received the gift'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L682 — if the Lord will, learning under the wise, small honest tests, and the promise the Word corrects', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\./);
    }
  });
  it('the promises stay the speakers’ view, the numbers are tested, no brand or private person is named, the captions’ end is kept, and the siblings are named', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(reader()).not.toMatch(/ChatGPT|Claude|Gemini|Zuckerberg|Crumbs|Diary Of A CEO|Steven|Stephen|Dallas|Houston/);
    expect(lesson.lesson).toMatch(/is the speakers’ view, not a fact/);
    expect(lesson.lesson).toMatch(/that is ten times larger/);
    expect(lesson.lesson).toMatch(/about 4\.25 dollars a cup/);
    expect(lesson.lesson).toMatch(/The captions end at 40:00/);
    expect(lesson.lesson).toMatch(/a reason that is not true would be far \(Proverbs 12:22\)/);
    expect(reader()).not.toMatch(/\b(Daniel Priestley|Chris Koerner|the host)[^.]{0,40}\b(he|she|him|her|his)\b/);
    for (const n of ['L628', 'L675', 'L624', 'L650', 'L676', 'Builder’s Road']) expect(lesson.lesson).toContain(n);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-29/);
  });
});
