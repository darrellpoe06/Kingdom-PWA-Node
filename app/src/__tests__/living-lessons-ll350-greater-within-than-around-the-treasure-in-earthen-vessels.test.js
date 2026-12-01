// L350 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477),
// on Bishop Gwin's own message (DR-1713): his Wednesday Bible Study of
// 25 November 2026 on 2 Corinthians 4:6-9, What God Has Placed Inside Of You Is
// Greater. His lines are held to his recorded words by
// bishop-gwin-lessons-quote-him.test.js and are his voice, not ours
// (voiceAllowFor). Below the gate: his four points in his order, and his trivia.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED, HIS_LINES } from '../lib/living-lessons/ll350-greater-within-than-around-the-treasure-in-earthen-vessels.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { voiceAllowFor } from '../lib/bishop-gwin-lessons.js';

livingLessonGate({
  id: 'll350-greater-within-than-around-the-treasure-in-earthen-vessels',
  lesson,
  ORDER,
  ADDED,
  order: 350,
  added: '2026-11-30',
  // [reference, a span every text quotes]: his text verse by verse, the lamp, the greater One, and the rising.
  spine: [
    ['2 Corinthians 4:6', 'who commanded the light to shine out of darkness'],
    ['2 Corinthians 4:7', 'we have this treasure in earthen vessels'],
    ['2 Corinthians 4:8', 'troubled on every side, yet not distressed'],
    ['2 Corinthians 4:9', 'cast down, but not destroyed'],
    ['Psalms 119:105', 'Thy word is a lamp unto my feet'],
    ['1 John 4:4', 'greater is he that is in you, than he that is in the world'],
    ['Proverbs 24:16', 'a just man falleth seven times, and riseth up again'],
  ],
  // His lines are his voice; his message's own title (in sources) carries his wording.
  voiceAllow: [...voiceAllowFor(HIS_LINES), /What God Has Placed Inside Of You Is Greater/g],
});

describe('L350 — Bishop Gwin’s outline, in his order', () => {
  it('the adult lesson walks his four points in the order he preached them', () => {
    const at = (s) => lesson.lesson.indexOf(s);
    const points = [
      'ONE: YAHWEH CAN PUT LIGHT IN DARKNESS',
      'TWO: YOUR VALUE IS NOT DETERMINED BY YOUR VESSEL',
      'THREE: PRESSURE DOES NOT ELIMINATE PURPOSE',
      'FOUR: KNOCKED DOWN, BUT NOT KNOCKED OUT',
      'THE WORD WEIGHS IT',
    ];
    for (const p of points) expect(at(p), p).toBeGreaterThan(-1);
    expect(points.map(at)).toEqual([...points.map(at)].sort((a, b) => a - b));
  });

  it('opens and closes on his subtitle, in his words', () => {
    const line = '‘What God has placed inside of you is greater than what’s happening around you.’';
    expect(lesson.lesson.indexOf(line)).toBeGreaterThan(-1);
    expect(lesson.lesson).toContain('That’s my lesson for the day.’');
    expect(HIS_LINES.filter((l) => lesson.lesson.includes(`‘${l}’`)).length).toBeGreaterThanOrEqual(8);
  });

  it('his trivia is one quiz item, answered from Acts 23:26, with no prizes named', () => {
    const q = lesson.quiz.questions.find((x) => /trivia/i.test(x.q));
    expect(q.explain).toContain('(Acts 23:26)');
    expect(JSON.stringify(lesson)).not.toMatch(/\$\d|\bprizes?\b|\bcontest\b/i);
  });
});
