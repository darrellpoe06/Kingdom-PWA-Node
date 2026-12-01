// L354 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Bishop Gwin's own lines (HIS_LINES) are his
// voice, not ours: they say "God" as he taught it, so they are excused from the
// our-voice check (voiceAllowFor), and so is the name of his church (DR-1713).
// Below it, what is particular to this lesson: his four points in his order,
// each carried by his own line, and his trivia answered from Exodus 17.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED, HIS_LINES } from '../lib/living-lessons/ll354-i-am-somebody.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { voiceAllowFor } from '../lib/bishop-gwin-lessons.js';

livingLessonGate({
  id: 'll354-i-am-somebody',
  lesson,
  ORDER,
  ADDED,
  order: 354,
  added: '2026-12-01',
  voiceAllow: [...voiceAllowFor(HIS_LINES), /The Church Of The Living God/g],
  // [reference, a span every text quotes]: the anchor, one span for each of his four points, and his trivia.
  spine: [
    ['1 Peter 2:9', 'a chosen generation, a royal priesthood'],
    ['Psalms 124:2', 'If it had not been the LORD who was on our side'],
    ['Exodus 3:4', 'Moses, Moses. And he said, Here am I.'],
    ['Joshua 14:12', 'give me this mountain'],
    ['Ephesians 3:20', 'exceeding abundantly above all that we ask or think'],
    ['Exodus 17:12', 'Aaron and Hur stayed up his hands'],
  ],
});

describe('L354 — Bishop Gwin’s four points, in his order, in his words', () => {
  const at = (s) => lesson.lesson.indexOf(s);

  it('the adult lesson walks his four points in his order, after the story of the house', () => {
    const points = [
      'WHAT WERE THEY THINKING?',
      'ONE: REMEMBER WHAT YAHWEH HAS BROUGHT US THROUGH',
      'TWO: YOUR AGE DOES NOT CANCEL YOUR ASSIGNMENT',
      'THREE: DON’T LOSE YOUR APPETITE',
      'FOUR: THE BEST IS YET TO COME',
      'THE WORD WEIGHS IT',
    ];
    for (const p of points) expect(at(p), p).toBeGreaterThan(-1);
    expect(points.map(at)).toEqual([...points.map(at)].sort((a, b) => a - b));
  });

  it('each point after the first is opened by his own line', () => {
    for (const line of ['Your age does not cancel your assignment.', 'Don’t lose your appetite.', 'The best is yet to come.']) {
      expect(HIS_LINES).toContain(line);
      expect(at(`‘${line}’`), line).toBeGreaterThan(-1);
    }
  });

  it('his trivia is one quiz item, answered from Exodus 17', () => {
    const q = lesson.quiz.questions.find((x) => /Amalekites/.test(x.q));
    expect(q.explain).toContain('(Exodus 17:11)');
    expect(q.options[q.answer]).toMatch(/held up his hands/);
  });
});
