// L594 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll594-weep-with-them-that-weep-which-deaths-a-country-mourns-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll594-weep-with-them-that-weep-which-deaths-a-country-mourns-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 594,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Romans 12:15', 'Rejoice with them that do rejoice, and weep with them that weep'],
    ['Genesis 9:6', 'for in the image of God made he man'],
    ['James 1:20', 'For the wrath of man worketh not the righteousness of God'],
    ['Romans 12:21', 'Be not overcome of evil, but overcome evil with good'],
    ['Luke 18:7', 'And shall not God avenge his own elect, which cry day and night unto him'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L594 — every life mourned, no grief ranked, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and leaves hearts to Yahweh', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/[Oo]nly Yahweh knows hearts|verdict on (his|any) heart|verdict on any man/);
    }
  });
  it('misheard names are not carried, Dr. King is quoted in his setting, and the profanity is not repeated', () => {
    expect(reader()).not.toMatch(/Uranius|crucer|Lake and Raleigh|Jackie|goddamn|pissed|George Lee/);
    expect(lesson.lesson).toMatch(/Stanford in April 1967/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});

