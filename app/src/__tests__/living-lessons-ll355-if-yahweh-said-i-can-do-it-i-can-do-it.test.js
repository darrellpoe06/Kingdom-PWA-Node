// L355 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. His own quoted lines are his voice, not ours
// (voiceAllowFor, DR-1713). Below it, what is particular to this lesson: Bishop
// Gwin's seven points in his order, and his Trivia of the Day from Judges 8.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED, HIS_LINES } from '../lib/living-lessons/ll355-if-yahweh-said-i-can-do-it-i-can-do-it.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { voiceAllowFor } from '../lib/bishop-gwin-lessons.js';

livingLessonGate({
  id: 'll355-if-yahweh-said-i-can-do-it-i-can-do-it',
  lesson,
  ORDER,
  ADDED,
  order: 355,
  added: '2026-12-01',
  // [reference, a span every text quotes]: the anchor, the sending, the objection, the promise, the worship.
  spine: [
    ['Judges 6:12', 'The LORD is with thee, thou mighty man of valour'],
    ['Judges 6:14', 'have not I sent thee'],
    ['Judges 6:15', 'I am the least in my father’s house'],
    ['Judges 6:16', 'Surely I will be with thee'],
    ['Judges 7:15', 'that he worshipped'],
  ],
  // His lines are his voice; the church's own name is a proper name, not our voice.
  voiceAllow: [...voiceAllowFor(HIS_LINES), /The Church Of The Living God/g],
});

describe('L355 — Bishop Gwin’s outline, and only his outline', () => {
  it('the adult lesson walks his seven points in his order', () => {
    const at = (s) => lesson.lesson.indexOf(s);
    const points = [
      'ONE: GIDEON LACKED HISTORY',
      'TWO: GIDEON IS DISQUALIFIED BY GIDEON',
      'THREE: YAHWEH CHALLENGED GIDEON BEFORE SENDING HIM',
      'FOUR: GIDEON NEEDED MORE',
      'FIVE: TO WHOM MUCH IS GIVEN, MUCH IS ALSO REQUIRED',
      'SIX: YAHWEH ENCOURAGED GIDEON BEFORE HE SENT HIM',
      'SEVEN: WORSHIP BEFORE WAR',
      'THE WORD WEIGHS IT',
    ];
    for (const p of points) expect(at(p), p).toBeGreaterThan(-1);
    expect(points.map(at)).toEqual([...points.map(at)].sort((a, b) => a - b));
  });

  it('his own subject is printed as his line, and the lesson quotes him at least eight times', () => {
    expect(HIS_LINES).toContain('If God said I can do it, I can do it.');
    expect(HIS_LINES.filter((l) => lesson.lesson.includes(`‘${l}’`)).length).toBeGreaterThanOrEqual(8);
  });

  it('his Trivia of the Day is one quiz item, answered from Judges 8, with no contest details', () => {
    const q = lesson.quiz.questions.find((x) => /Trivia of the Day/.test(x.q));
    expect(q.explain).toContain('(Judges 8:27)');
    expect(JSON.stringify(lesson)).not.toMatch(/\bprizes?\b|\$\d/i);
  });
});
