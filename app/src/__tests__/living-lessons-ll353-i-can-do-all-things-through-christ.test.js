// L353 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions. Bishop Gwin's
// lines (HIS_LINES) are held to his recorded words by
// bishop-gwin-lessons-quote-him.test.js (DR-1713). Below the gate: his Sunday
// points and his Wednesday points, in his order.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED, HIS_LINES } from '../lib/living-lessons/ll353-i-can-do-all-things-through-christ.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { voiceAllowFor } from '../lib/bishop-gwin-lessons.js';

livingLessonGate({
  id: 'll353-i-can-do-all-things-through-christ',
  lesson,
  ORDER,
  ADDED,
  order: 353,
  added: '2026-12-01',
  // [reference, a span every text quotes]: the text, John's prayer, and one span for each movement.
  spine: [
    ['Philippians 4:13', 'I can do all things through Christ which strengtheneth me'],
    ['Philippians 4:12', 'I know both how to be abased, and I know how to abound'],
    ['3 John 1:2', 'that thou mayest prosper and be in health, even as thy soul prospereth'],
    ['Matthew 5:16', 'Let your light so shine before men'],
    ['2 Corinthians 5:17', 'old things are passed away; behold, all things are become new'],
    ['Romans 12:2', 'be ye transformed by the renewing of your mind'],
  ],
  voiceAllow: voiceAllowFor(HIS_LINES),
});

describe('L353 — Bishop Gwin’s outline, and only his outline', () => {
  it('the adult lesson walks his Sunday points, then his Wednesday points, in his order', () => {
    const at = (s) => lesson.lesson.indexOf(s);
    const points = [
      'THE ELEPHANT AND THE ROPE',
      'WHERE HIS OWN THINKING CAME FROM',
      'ONE: YAHWEH WANTS US WHOLE',
      'TWO: OUR WALK SHOULD MATCH OUR TALK',
      'THREE: OUR GIVING SHOULD REFLECT OUR FAITH',
      'FOUR: WE HAVE TO BELIEVE YAHWEH CAN DO WHAT HAS NOT BEEN DONE',
      'FIVE: I CAN DO ALL THINGS THROUGH JESUS CHRIST WHO STRENGTHENS ME',
      'WEDNESDAY ONE: I AM NOT STUCK WHERE I STARTED',
      'WEDNESDAY TWO: MY PAST IS NOT MY IDENTITY',
      'WEDNESDAY THREE: LET YAHWEH CHANGE YOUR THINKING',
      'HIS CLOSE: ABASED AND ABOUNDING',
      'THE WORD WEIGHS IT',
    ];
    for (const p of points) expect(at(p), p).toBeGreaterThan(-1);
    expect(points.map(at)).toEqual([...points.map(at)].sort((a, b) => a - b));
  });

  it('each point carries his own line for it', () => {
    for (const l of [
      'Number one, God wants us whole.',
      'Number two, our walk should match our talk.',
      'Number three, our giving should reflect our faith.',
      'Number four, we have to believe God can do what hasn’t been done.',
      'number five, I can do all things through Jesus Christ who strengthens me.',
      'Number one, I’m not stuck where I started.',
      'Number two, my past is not my identity.',
      'Number three, let God change your thinking.',
    ]) {
      expect(lesson.lesson, l).toContain(`‘${l}’`);
    }
  });

  it('his trivia is one quiz item, answered from 1 Corinthians 13:11', () => {
    const q = lesson.quiz.questions.find((x) => /trivia/i.test(x.q));
    expect(q.explain).toContain('(1 Corinthians 13:11)');
  });

  it('DP’s word in the Wednesday class is DP’s, not put in Bishop Gwin’s mouth', () => {
    expect(lesson.lesson).toMatch(/Darrell Poe \(DP\) added that the Word is the curriculum/);
    for (const l of HIS_LINES) expect(l).not.toMatch(/curriculum/i);
  });
});
