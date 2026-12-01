// L325 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Bishop Gwin's own lines (HIS_LINES) are his
// voice, not ours: they say "God" as he preached it, so they are excused from the
// our-voice check (voiceAllowFor), and so is the name of his church. Below it,
// what is particular to this lesson: his four points in order, and his Trivia
// of the Day from Isaiah.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED, HIS_LINES } from '../lib/living-lessons/ll325-god-is-able.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { voiceAllowFor } from '../lib/bishop-gwin-lessons.js';

livingLessonGate({
  id: 'll325-god-is-able',
  lesson,
  ORDER,
  ADDED,
  order: 325,
  added: '2026-11-18',
  voiceAllow: [...voiceAllowFor(HIS_LINES), /The Church Of The Living God/g],
  // [reference, a span every text quotes]: the anchor and one span for each of his four points.
  spine: [
    ['2 Corinthians 9:8', 'God is able to make all grace abound toward you'],
    ['2 Kings 4:2', 'what hast thou in the house'],
    ['Genesis 50:20', 'God meant it unto good'],
    ['2 Corinthians 12:9', 'My grace is sufficient for thee'],
    ['Ephesians 3:20', 'exceeding abundantly above all that we ask or think'],
    ['Daniel 3:17', 'our God whom we serve is able to deliver us'],
  ],
});

describe('L325 — Bishop Gwin’s outline, in his order, in his words', () => {
  it('the adult lesson walks his four points in his order', () => {
    const at = (s) => lesson.lesson.indexOf(s);
    const points = [
      'ONE: YAHWEH IS ABLE WHEN YOU DO NOT HAVE ENOUGH',
      'TWO: YAHWEH IS ABLE WHEN LIFE IS REDIRECTED',
      'THREE: YAHWEH IS ABLE IN WEAKNESS',
      'FOUR: YAHWEH IS ABLE TO DO MORE THAN WE THINK CAN BE DONE',
    ];
    for (const p of points) expect(at(p), p).toBeGreaterThan(-1);
    expect(points.map(at)).toEqual([...points.map(at)].sort((a, b) => a - b));
  });

  it('his Sunday battle cry comes before the four Wednesday points, and each point carries his own line', () => {
    const at = (s) => lesson.lesson.indexOf(s);
    expect(at('THE SUNDAY: A BATTLE CRY')).toBeGreaterThan(-1);
    expect(at('THE SUNDAY: A BATTLE CRY')).toBeLessThan(at('ONE: YAHWEH IS ABLE WHEN YOU DO NOT HAVE ENOUGH'));
    for (const line of [
      'God is able when you don’t have enough.',
      'God is able when life is redirected.',
      'God is able in weakness.',
      'God is able to do more than we think can be done.',
    ]) {
      expect(HIS_LINES).toContain(line);
      expect(at(`‘${line}’`), line).toBeGreaterThan(-1);
    }
  });

  it('his Trivia of the Day is one quiz item, answered from Isaiah 40:31, with no contest details', () => {
    const q = lesson.quiz.questions.find((x) => /Trivia of the Day/.test(x.q));
    expect(q.explain).toContain('(Isaiah 40:31)');
    expect(JSON.stringify(lesson)).not.toMatch(/\bprizes?\b|mail your answer|mailing address/i);
  });
});
