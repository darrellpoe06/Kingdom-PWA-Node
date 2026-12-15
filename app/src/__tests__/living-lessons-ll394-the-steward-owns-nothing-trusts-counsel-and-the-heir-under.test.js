// L394 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll394-the-steward-owns-nothing-trusts-counsel-and-the-heir-under.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll394-the-steward-owns-nothing-trusts-counsel-and-the-heir-under',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 394,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Galatians 4:1-2', 'under tutors and governors until the time appointed of the father'],
    ['Psalms 24:1', 'The earth is the LORD’s, and the fulness thereof'],
    ['1 Corinthians 4:2', 'it is required in stewards, that a man be found faithful'],
    ['Proverbs 20:21', 'An inheritance may be gotten hastily at the beginning'],
    ['Proverbs 11:14', 'in the multitude of counsellors there is safety'],
    ['Proverbs 22:3', 'A prudent man foreseeth the evil, and hideth himself'],
    ['Psalms 37:21', 'The wicked borroweth, and payeth not again'],
    ['1 Peter 1:4', 'an inheritance incorruptible, and undefiled, and that fadeth not away'],
  ],
});

// What is particular to L394: ownership is taught from the Word before the episode,
// prudence is affirmed before the honest-debt line, the two over-reaches are corrected,
// the attorney is not named or quoted, and the neighbors L319 and L351 are named.
import { describe as d2, it as i2, expect as e2 } from 'vitest';
d2('L394 — particular to this lesson', () => {
  const all = JSON.stringify(lesson);
  const places = [lesson.lesson, ...Object.values(lesson.levels)];
  i2('names no link, and does not name the attorney (the captions spell her name two ways)', () => {
    e2(all).not.toMatch(/https?:|www\.|\.com\b|youtu/i);
    e2(all).not.toMatch(/Anderson|Shanice|Chenise/);
  });
  i2('Psalms 24:1 comes before the episode in every teaching place', () => {
    for (const t of places) {
      e2(t.indexOf('(Psalms 24:1)')).toBeGreaterThan(0);
      e2(t.indexOf('(Psalms 24:1)')).toBeLessThan(t.search(/Earn Your Leisure|a lawyer|lawyer talk/));
    }
  });
  i2('every teaching place affirms prudence before it draws the honest-debt line', () => {
    for (const t of places) {
      e2(t.indexOf('A prudent man foreseeth the evil')).toBeGreaterThan(0);
      e2(t.indexOf('A prudent man foreseeth the evil')).toBeLessThan(t.indexOf('The wicked borroweth, and payeth not again'));
    }
  });
  i2('the adult, teen and senior texts correct the will and community-property over-reach', () => {
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) {
      e2(t).toMatch(/generally carr(y|ied) out/);
      e2(t).toMatch(/nine community-property states/);
    }
  });
  i2('names the neighbor lessons L319 and L351 in the adult and senior texts', () => {
    for (const t of [lesson.lesson, lesson.levels.senior]) {
      e2(t).toMatch(/Living Lesson 319/);
      e2(t).toMatch(/Living Lesson 351/);
    }
  });
  i2('names the Legacy Provisions course where the heir under governors is taught (DR-0610)', () => {
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) {
      e2(t).toMatch(/Legacy Provisions course/);
    }
  });
  i2('says plainly it is principle, not legal or tax advice', () => {
    e2(lesson.inApp).toMatch(/not as legal or tax advice/);
    e2(lesson.lesson).toMatch(/not legal or tax advice/);
  });
});
