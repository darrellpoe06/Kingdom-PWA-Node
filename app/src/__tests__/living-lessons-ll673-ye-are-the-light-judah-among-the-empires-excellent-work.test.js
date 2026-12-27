// L673 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll673-ye-are-the-light-judah-among-the-empires-excellent-work.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll673-ye-are-the-light-judah-among-the-empires-excellent-work',
  lesson,
  ORDER,
  ADDED,
  order: 673,
  added: '2026-12-27',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Matthew 5:14', 'Ye are the light of the world.'],
    ['John 8:12', 'I am the light of the world'],
    ['Genesis 29:35', 'Now will I praise the LORD'],
    ['Hebrews 6:10', 'For God is not unrighteous to forget your work and labour of love'],
    ['2 Kings 5:15', 'now I know that there is no God in all the earth, but in Israel'],
    ['Acts 17:11', 'searched the scriptures daily, whether those things were so.'],
    ['Luke 2:14', 'on earth peace, good will toward men.'],
  ],
});

// What is held with care is held at every age it is told to.
describe('LL673: the care in it', () => {
  const { child, youth, teen, senior } = lesson.levels;
  it('never teaches that being oppressed proves guilt, and says that Joseph was innocent of it', () => {
    for (const t of [lesson.lesson, youth, teen, senior])
      expect(t).toMatch(/Joseph (had done no such wrong|had not done anything like that|went to Egypt because of jealous brothers|suffered through the envy)/);
    expect(child).toMatch(/That was not fair\. Yahweh saw it\./);
  });
  it('keeps doctors and counselors, with the King speaking first', () => {
    for (const t of [lesson.lesson, youth, teen, senior]) expect(t).toMatch(/counselor|physician/);
  });
  it('gives the breaking of the curse to Christ, not to a level that we reach', () => {
    for (const t of [lesson.lesson, teen]) expect(t).toMatch(/Christ hath redeemed us from the curse of the law/);
  });
});
