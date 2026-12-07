// L368 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll368-led-without-a-word.js';
import { describe, it, expect } from 'vitest';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll368-led-without-a-word',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 368,
  added: '2026-12-07',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['1 John 3:18', 'let us not love in word, neither in tongue; but in deed and in truth'],
    ['Deuteronomy 10:19', 'Love ye therefore the stranger'],
    ['Hebrews 13:2', 'Be not forgetful to entertain strangers'],
    ['Psalms 32:8', 'I will guide thee with mine eye'],
    ['Isaiah 42:16', 'I will lead them in paths that they have not known'],
    ['Psalms 19:3', 'There is no speech nor language, where their voice is not heard'],
  ],
});

describe('L368 — what is particular to this lesson', () => {
  it('names the earlier Samaritan lesson it builds beside, and carries no name, place or date from the forwarded story', () => {
    expect(lesson.facilitator.talkingPoints.join(' ')).toMatch(/L352, We’ve Got to Help Somebody/);
    const all = JSON.stringify(lesson);
    expect(all).not.toMatch(/V[ée]zelay/);
    expect(all).not.toMatch(/2026-11-14|November 14/);
  });
  it('holds the story as one reader’s account, and UNCHECKED says it was not read back', () => {
    expect(lesson.lesson).toMatch(/one reader’s story, told as she told it/);
    expect(UNCHECKED).toMatch(/one reader’s account/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-07/);
  });
});
