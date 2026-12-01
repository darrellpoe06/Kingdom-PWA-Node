// L124 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477),
// rebuilt from Bishop Gwin's own message (DR-1713): his Wednesday Bible Study of
// 2 September 2026, Equipped To Win, on Jeremiah 31:1-4. His lines are held to
// his recorded words by bishop-gwin-lessons-quote-him.test.js and are his voice,
// not ours (voiceAllowFor). Below the gate, what is particular to this lesson:
// his points in his order, and his trivia question from Jeremiah 2:13.
import { describe, it, expect } from 'vitest';
import lesson, {
  HIS_LINES,
} from '../lib/living-lessons-rebuilt/ll124-equipped-to-win-the-hour-you-are-losing-the-word-again-and-the-man-who-did-not-want-the-job.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { voiceAllowFor } from '../lib/bishop-gwin-lessons.js';

const id = 'll124-equipped-to-win-the-hour-you-are-losing-the-word-again-and-the-man-who-did-not-want-the-job';

livingLessonGate({
  id,
  lesson,
  ORDER: 124,
  ADDED: '2026-09-03',
  order: 124,
  added: '2026-09-03',
  // [reference, a span every text quotes]: his text, verse by verse, the call, the exiles' charge, and who we are.
  spine: [
    ['Jeremiah 31:1', 'they shall be my people'],
    ['Jeremiah 31:2', 'found grace in the wilderness'],
    ['Jeremiah 31:3', 'I have loved thee with an everlasting love'],
    ['Jeremiah 31:4', 'Again I will build thee'],
    ['Jeremiah 1:5', 'Before I formed thee in the belly I knew thee'],
    ['Jeremiah 29:7', 'seek the peace of the city'],
    ['1 Peter 2:9', 'a royal priesthood'],
  ],
  // His lines are his voice; the church's own name is a proper name, not our voice.
  voiceAllow: [...voiceAllowFor(HIS_LINES), /The Church Of The Living God/g],
});

describe('L124 — Bishop Gwin’s outline, in his order', () => {
  it('the adult lesson walks his points in the order he preached them', () => {
    const at = (s) => lesson.lesson.indexOf(s);
    const points = [
      'THE MAN WHO DID NOT WANT THE JOB',
      'ONE: THE FIRST WAVE OF CAPTIVITY',
      'TWO: THE SECOND WAVE',
      'THREE: THE THIRD WAVE',
      'FOUR: STILL MY PEOPLE',
      'FIVE: GRACE IN THE WILDERNESS',
      'SIX: YAHWEH’S LOVE IS OLDER THAN OUR FAILURE',
      'HIS FINAL POINT: FROM RUIN TO RESTORATION',
      'THE WORD WEIGHS IT',
    ];
    for (const p of points) expect(at(p), p).toBeGreaterThan(-1);
    expect(points.map(at)).toEqual([...points.map(at)].sort((a, b) => a - b));
  });

  it('opens on his thesis and quotes him across the adult lesson', () => {
    expect(lesson.lesson).toContain('‘The best time to know that you are equipped to win is when you’re losing.’');
    expect(HIS_LINES.filter((l) => lesson.lesson.includes(`‘${l}’`)).length).toBeGreaterThanOrEqual(8);
  });

  it('his trivia is one quiz item, answered from Jeremiah 2:13, with no winners or prizes named', () => {
    const q = lesson.quiz.questions.find((x) => /trivia/i.test(x.q));
    expect(q.explain).toContain('(Jeremiah 2:13)');
    expect(JSON.stringify(lesson)).not.toMatch(/\bwinners?\b|\$\d|\bprizes?\b/i);
  });
});
