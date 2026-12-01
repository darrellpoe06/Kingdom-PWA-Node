// L359 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Below it, what is particular to this lesson:
// Bishop Gwin's six points from Isaiah 6, in his order (DR-1713).
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED, UNCHECKED, HIS_LINES } from '../lib/living-lessons/ll359-ill-go.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { voiceAllowFor } from '../lib/bishop-gwin-lessons.js';

livingLessonGate({
  id: 'll359-ill-go',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 359,
  added: '2026-12-01',
  // His lines are his voice; the church's own name is a proper name, not our voice.
  voiceAllow: [...voiceAllowFor(HIS_LINES), /The Church Of The Living God/g],
  // [reference, a span every text quotes]: the anchor, and the steps of the call he walked.
  spine: [
    ['Isaiah 6:8', 'Here am I; send me'],
    ['Isaiah 6:1', 'I saw also the Lord sitting upon a throne'],
    ['Isaiah 6:5', 'Woe is me! for I am undone'],
    ['Isaiah 6:7', 'thine iniquity is taken away'],
    ['Proverbs 3:6', 'he shall direct thy paths'],
    ['Matthew 5:14', 'Ye are the light of the world'],
  ],
});

describe('L359 — Bishop Gwin’s outline, and only his outline', () => {
  it('the adult lesson walks his six points in his order', () => {
    const at = (s) => lesson.lesson.indexOf(s);
    const points = [
      'ONE: BEFORE YAHWEH SENDS YOU, HE SHOWS YOU',
      'TWO: WHEN YOU SEE YAHWEH CLEARLY, YOU SEE YOURSELF HONESTLY',
      'THREE: YAHWEH WILL CLEAN WHO HE INTENDS TO USE',
      'FOUR: YAHWEH’S QUESTION REQUIRES AN AFFIRMATIVE ANSWER',
      'FIVE: YOUR YES DOES NOT COME FULL OF INSTRUCTIONS',
      'SIX: YAHWEH CAN USE YOUR VOICE',
      'THE WORD WEIGHS IT',
      'WHAT TO DO THIS WEEK',
      'TALK TOGETHER',
    ];
    for (const p of points) expect(at(p), p).toBeGreaterThan(-1);
    expect(points.map(at)).toEqual([...points.map(at)].sort((a, b) => a - b));
  });

  it('each of his six points is printed in his own words, in his order', () => {
    const at = (s) => lesson.lesson.indexOf(`‘${s}’`);
    const his = [
      'Before God sends you, He shows you.',
      'When you see God clearly, you see yourself honestly.',
      'God will clean who He intends to use.',
      'God’s question requires an affirmative answer.',
      'Your yes doesn’t come full of instructions.',
      'God can use your voice.',
    ];
    for (const h of his) expect(HIS_LINES).toContain(h);
    for (const h of his) expect(at(h), h).toBeGreaterThan(-1);
    expect(his.map(at)).toEqual([...his.map(at)].sort((a, b) => a - b));
  });
});
