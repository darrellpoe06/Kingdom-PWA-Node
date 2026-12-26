// L661 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll661-this-is-life-eternal-getting-to-know-yahweh-who-made-you-in.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll661-this-is-life-eternal-getting-to-know-yahweh-who-made-you-in',
  lesson,
  ORDER,
  ADDED,
  order: 661,
  added: '2026-12-26',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['John 17:3', 'this is life eternal, that they might know thee the only true God'],
    ['Genesis 1:27', 'in the image of God created he him'],
    ['Psalms 90:2', 'from everlasting to everlasting, thou art God'],
    ['Isaiah 63:9', 'In all their affliction he was afflicted'],
    ['1 John 4:19', 'We love him, because he first loved us.'],
    ['John 14:21', 'he it is that loveth me'],
    ['Hosea 2:20', 'and thou shalt know the LORD'],
    ['John 10:27', 'My sheep hear my voice, and I know them, and they follow me'],
    ['Hosea 4:6', 'My people are destroyed for lack of knowledge'],
  ],
});

// Darrell spoke both halves: He loved me first, and love is proven. The order is the Word's, at every age.
describe('LL661: He loved first, and then love is shown', () => {
  it('1 John 4:19 stands before John 14:21 in every telling', () => {
    for (const [who, t] of Object.entries({ adult: lesson.lesson, ...lesson.levels }))
      expect(t.indexOf('(1 John 4:19)'), who).toBeLessThan(t.indexOf('(John 14:21)'));
  });
});

