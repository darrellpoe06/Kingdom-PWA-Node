// L352 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Bishop Gwin's own lines (HIS_LINES) are his
// voice, not ours: they say "God" as he preached it, so they are excused from the
// our-voice check (voiceAllowFor, which also excuses the church's name; DR-1713).
// Below it, what is particular to this lesson: his Sunday points in his order,
// the Wednesday study after them, and his trivia answered from Luke 22.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED, HIS_LINES } from '../lib/living-lessons/ll352-weve-got-to-help-somebody.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { voiceAllowFor } from '../lib/bishop-gwin-lessons.js';

livingLessonGate({
  id: 'll352-weve-got-to-help-somebody',
  lesson,
  ORDER,
  ADDED,
  order: 352,
  added: '2026-12-01',
  voiceAllow: voiceAllowFor(HIS_LINES),
  // [reference, a span every text quotes]: the anchor, his question, and one span for each Sunday point.
  spine: [
    ['Luke 10:37', 'Go, and do thou likewise.'],
    ['Luke 10:29', 'And who is my neighbour?'],
    ['James 1:22', 'be ye doers of the word, and not hearers only'],
    ['Matthew 5:9', 'Blessed are the peacemakers'],
    ['Matthew 5:44', 'Love your enemies'],
    ['Luke 10:33', 'had compassion on him'],
  ],
});

describe('L352 — Bishop Gwin’s message, in his order, in his words', () => {
  const at = (s) => lesson.lesson.indexOf(s);

  it('the adult lesson walks his Sunday points in his order, then the Wednesday study, then the Word', () => {
    const points = [
      'ONE: A DOER OF THE WORD',
      'TWO: FROM PEACEKEEPER TO PEACEMAKER',
      'THREE: SOUL FORCE',
      'FOUR: WHO IS MY NEIGHBOR?',
      'THE WEDNESDAY: WHAT HIS LIFE TEACHES',
      'THE WORD WEIGHS IT',
    ];
    for (const p of points) expect(at(p), p).toBeGreaterThan(-1);
    expect(points.map(at)).toEqual([...points.map(at)].sort((a, b) => a - b));
  });

  it('his title is his own line, printed in the adult lesson', () => {
    expect(HIS_LINES).toContain('We’ve got to help somebody.');
    expect(at('‘We’ve got to help somebody.’')).toBeGreaterThan(-1);
    expect(at('‘One goes from a peacekeeper to a peacemaker.’')).toBeGreaterThan(-1);
  });

  it('his trivia is one quiz item, answered from Luke 22', () => {
    const q = lesson.quiz.questions.find((x) => /ear was cut off/.test(x.q));
    expect(q.explain).toContain('(Luke 22:50-51)');
    expect(q.options[q.answer]).toMatch(/healed him/);
  });
});
