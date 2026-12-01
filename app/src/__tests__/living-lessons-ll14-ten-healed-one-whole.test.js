// L14 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477),
// rebuilt from Bishop Gwin's own words (DR-1713): on its own number and day, the
// spine in every band, every quotation verbatim, our voice naming Yahweh (his
// quoted lines are his voice, voiceAllowFor), the three talk-together
// directions per band, real band shares and no reworded copy, two parables and
// ten questions. Below it, what is particular to this lesson: his Sunday points
// and his Wednesday points, each in his order.
import { describe, it, expect } from 'vitest';
import lesson, { HIS_LINES } from '../lib/living-lessons-rebuilt/ll14-ten-healed-one-whole.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { voiceAllowFor } from '../lib/bishop-gwin-lessons.js';

livingLessonGate({
  id: 'll14-ten-healed-one-whole',
  lesson,
  ORDER: 14,
  ADDED: '2026-07-10',
  order: 14,
  added: '2026-07-10',
  // [reference, a span every text quotes]: the road, the cry, the healing on the road, the return, the question, the word to the one, the psalm.
  spine: [
    ['John 4:4', 'he must needs go through Samaria'],
    ['Luke 17:13', 'Jesus, Master, have mercy on us'],
    ['Luke 17:14', 'as they went, they were cleansed'],
    ['Luke 17:15', 'with a loud voice glorified God'],
    ['Luke 17:17', 'but where are the nine?'],
    ['Luke 17:19', 'thy faith hath made thee whole'],
    ['Psalms 150:6', 'Let every thing that hath breath praise the LORD'],
  ],
  // His quoted lines say God as he preached it; the church's name and his title carry it too.
  voiceAllow: [...voiceAllowFor(HIS_LINES), /The Church Of The Living God/g, /Give God A Loud Praise!?/g],
});

describe('L14 — Bishop Gwin’s outline, in his order', () => {
  const at = (s) => lesson.lesson.indexOf(s);
  const inOrder = (points) => {
    for (const p of points) expect(at(p), p).toBeGreaterThan(-1);
    expect(points.map(at)).toEqual([...points.map(at)].sort((a, b) => a - b));
  };

  it('the adult lesson walks his Sunday message in his order: gratitude, then his three points', () => {
    inOrder(['THANKFUL, OR GRATEFUL?', 'ONE: THEY WERE ALL IN AN UGLY PLACE', 'TWO: JESUS HEALED THEM', 'THREE: IT’S TIME TO THANK HIM', 'THE WORD WEIGHS IT']);
  });

  it('his Wednesday points sit under the Sunday points they open, in his order', () => {
    inOrder(['‘Number one, the diversity of Jesus Christ.’', '‘Number two, the compassion of Jesus.’', '‘Praise God for the healing.’']);
  });

  it('quotes at least twelve of his lines, eight of them in the adult lesson', () => {
    expect(HIS_LINES.length).toBeGreaterThanOrEqual(12);
    expect(HIS_LINES.filter((l) => lesson.lesson.includes(`‘${l}’`)).length).toBeGreaterThanOrEqual(8);
  });
});
