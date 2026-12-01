// L356 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. His own quoted lines are his voice, not ours
// (voiceAllowFor, DR-1713). Below it, what is particular to this lesson: Bishop
// Gwin's two studies, each in his order, the second built on the first, and his
// two Trivia of the Day questions.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED, HIS_LINES } from '../lib/living-lessons/ll356-he-shall-and-i-will.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { voiceAllowFor } from '../lib/bishop-gwin-lessons.js';

livingLessonGate({
  id: 'll356-he-shall-and-i-will',
  lesson,
  ORDER,
  ADDED,
  order: 356,
  added: '2026-12-01',
  // [reference, a span every text quotes]: the two Sunday texts, and one span from each study.
  spine: [
    ['Philippians 4:19', 'my God shall supply all your need'],
    ['Psalms 34:1', 'I will bless the LORD at all times'],
    ['Philippians 4:1', 'stand fast in the Lord'],
    ['Philippians 4:11', 'in whatsoever state I am, therewith to be content'],
    ['Philippians 4:15', 'concerning giving and receiving, but ye only'],
    ['Philippians 4:18', 'a sacrifice acceptable, wellpleasing to God'],
  ],
  voiceAllow: voiceAllowFor(HIS_LINES),
});

describe('L356 — Bishop Gwin’s two studies, each in his order, the second built on the first', () => {
  const at = (s) => lesson.lesson.indexOf(s);
  const ascending = (points) => {
    for (const p of points) expect(at(p), p).toBeGreaterThan(-1);
    expect(points.map(at)).toEqual([...points.map(at)].sort((a, b) => a - b));
  };

  it('the adult lesson walks the 7 October study, then the 21 October study, then the Word', () => {
    ascending([
      'THE FIRST STUDY, 7 OCTOBER',
      'ONE: STAND FAST IN HIM',
      'TWO: REJOICE IN HIM',
      'THREE: GIVE YAHWEH THE GLORY AND THE WORRY',
      'FOUR: CONTROL MY THOUGHTS',
      'FIVE: BE CONTENT IN EVERY SEASON',
      'SIX: PROSPERITY COMES THROUGH GENEROSITY',
      'THE SECOND STUDY, 21 OCTOBER',
      'HOW THE SECOND BUILDS ON THE FIRST',
      'ONE: YAHWEH IS FAITHFUL TO SUPPLY WHAT IS NEEDED TO ACCOMPLISH HIS PURPOSE',
      'TWO: PARTNERSHIP MEANS WE DON’T DO MINISTRY ALONE',
      'THREE: DON’T NEGLECT THE WORK BECAUSE NO ONE ELSE IS DOING THE WORK',
      'FOUR: PARTNERSHIP TURNS GIVING INTO MINISTRY',
      'FIVE: PARTNERSHIP IS WORSHIP TO YAHWEH',
      'SIX: OUR PARTNERSHIP OPENS THE DOOR TO HIS FAVOR',
      'THE WORD WEIGHS IT',
    ]);
  });

  it('the hinge between the studies is his own line, and the title is his closing line', () => {
    expect(HIS_LINES).toContain('There is no Philippians 4:19 without Philippians 4:14-18.');
    expect(HIS_LINES).toContain('He shall, I will. I will, He shall.');
    expect(at('‘There is no Philippians 4:19 without Philippians 4:14-18.’')).toBeLessThan(at('THE SECOND STUDY, 21 OCTOBER'));
  });

  it('both Trivia of the Day questions are quiz items answered from the Word, with no contest details', () => {
    const trivia = lesson.quiz.questions.filter((x) => /Trivia of the Day/.test(x.q));
    expect(trivia).toHaveLength(2);
    expect(trivia[0].explain).toContain('(Philippians 2:25)');
    expect(trivia[1].explain).toContain('(1 Corinthians 3:7)');
    expect(JSON.stringify(lesson)).not.toMatch(/\bprizes?\b|\$\d/i);
  });
});
