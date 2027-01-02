// L705 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll705-made-in-his-image-the-song-is-not-the-child-who-plays-it.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll705-made-in-his-image-the-song-is-not-the-child-who-plays-it',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 705,
  added: '2027-01-02',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Genesis 1:27', 'in the image of God created he him'],
    ['Exodus 21:16', 'he that stealeth a man'],
    ['Galatians 3:28', 'there is neither bond nor free'],
    ['Romans 2:24', 'For the name of God is blasphemed among the Gentiles through you'],
    ['Matthew 7:20', 'Wherefore by their fruits ye shall know them.'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L705 — the image in every person, His law against manstealing, and His name carried badly', () => {
  it('every band carries the image, the law, and the name blasphemed', () => {
    for (const t of bands()) {
      expect(t).toContain('in the image of God created he him');
      expect(t).toContain('he that stealeth a man');
      expect(t).toContain('For the name of God is blasphemed among the Gentiles through you');
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DID YAHWEH /);
    }
  });

  it('corrects the claim about who wrote the Old Testament from Exodus 24:4', () => {
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) expect(t).toContain('And Moses wrote all the words of the LORD');
  });

  it('names its siblings and does not re-teach them', () => {
    for (const id of ['L400', 'L397', 'L315']) expect(lesson.lesson).toContain(id);
    expect(reader()).not.toMatch(/Satan|Lucifer/);
  });
});
