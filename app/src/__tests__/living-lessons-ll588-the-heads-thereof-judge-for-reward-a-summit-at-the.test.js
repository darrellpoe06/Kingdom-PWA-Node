// L588 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll588-the-heads-thereof-judge-for-reward-a-summit-at-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll588-the-heads-thereof-judge-for-reward-a-summit-at-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 588,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Micah 3:11', 'The heads thereof judge for reward'],
    ['Exodus 23:8', 'for the gift blindeth the wise, and perverteth the words of the righteous'],
    ['Isaiah 1:23', 'every one loveth gifts, and followeth after rewards'],
    ['Proverbs 29:4', 'The king by judgment establisheth the land: but he that receiveth gifts overthroweth it'],
    ['Matthew 20:26', 'whosoever will be great among you, let him be your minister'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L588 — two columns kept, no verdict on any person, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and leaves hearts to Yahweh', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/[Oo]nly Yahweh knows hearts|verdict on (his|any) heart|verdict on any man/);
    }
  });
  it('no official, host, guest or brand is named, the off-subject segments are left out, and the empty seat stays with L575', () => {
    expect(reader()).not.toMatch(
      /Trump|Putin|Zelensky|Starmer|Burnham|Barnum|Rubio|Hegseth|Blanche|Musk|Ellison|Kelly|Comey|Crowley|Nichols|Glaude|Kirby|Gaspard|Kamen|Doral|Epstein|Hanoi|South Africa/
    );
    expect(lesson.lesson).toMatch(/L575/);
    expect(lesson.lesson).toMatch(/gives no verdict of its own on any person/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
