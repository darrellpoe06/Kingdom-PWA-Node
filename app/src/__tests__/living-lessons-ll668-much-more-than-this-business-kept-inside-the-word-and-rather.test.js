// L668 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll668-much-more-than-this-business-kept-inside-the-word-and-rather.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll668-much-more-than-this-business-kept-inside-the-word-and-rather',
  lesson,
  ORDER,
  ADDED,
  order: 668,
  added: '2026-12-27',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Mark 8:36', 'if he shall gain the whole world, and lose his own soul?'],
    ['Romans 12:11', 'Not slothful in business; fervent in spirit; serving the Lord'],
    ['Deuteronomy 8:18', 'it is he that giveth thee power to get wealth'],
    ['1 Samuel 24:12', 'mine hand shall not be upon thee'],
    ['2 Chronicles 25:9', 'The LORD is able to give thee much more than this.'],
    ['Genesis 31:7', 'changed my wages ten times'],
    ['Nehemiah 6:8', 'There are no such things done as thou sayest'],
    ['Proverbs 16:8', 'Better is a little with righteousness'],
    ['Psalms 118:8', 'It is better to trust in the LORD than to put confidence in man.'],
  ],
});

// Obeying is never sold as a way to get paid: Amaziah gave up the silver, and what ruined him was how he won.
describe('LL668: the story of the silver is told to its end', () => {
  it('every telling that says Yahweh is able also says what winning did to Amaziah', () => {
    for (const [who, t] of Object.entries({ adult: lesson.lesson, ...lesson.levels })) {
      const from = t.indexOf('(2 Chronicles 25:9)');
      expect(t.slice(from, from + 1400), who).toMatch(/bowed down|forgot about Yahweh|set them up to be his gods/);
    }
  });
});
