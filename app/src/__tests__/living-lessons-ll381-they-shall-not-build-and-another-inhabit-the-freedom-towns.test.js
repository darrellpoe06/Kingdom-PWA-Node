// L381 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll381-they-shall-not-build-and-another-inhabit-the-freedom-towns.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { describe, it, expect } from 'vitest';

livingLessonGate({
  id: 'll381-they-shall-not-build-and-another-inhabit-the-freedom-towns',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 381,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Isaiah 65:22', 'They shall not build, and another inhabit'],
    ['Leviticus 25:23', 'for the land is mine'],
    ['Proverbs 22:28', 'Remove not the ancient landmark'],
    ['1 Kings 21:3', 'the inheritance of my fathers'],
    ['Micah 4:4', 'and none shall make them afraid'],
    ['Proverbs 13:23', 'there is that is destroyed for want of judgment'],
    ['Isaiah 10:1', 'Woe unto them that decree unrighteous decrees'],
    ['Deuteronomy 15:8', 'surely lend him sufficient for his need'],
    ['Hebrews 11:10', 'For he looked for a city which hath foundations'],
  ],
});

// What is particular to L381: the Word comes before any town, each quiet way is
// named, the corrected claims stay out, and the neighbor (Greenwood) is named.
describe('L381 — particular to this lesson', () => {
  const places = [lesson.lesson, ...Object.values(lesson.levels)];
  it('the land is Yahweh’s (Leviticus 25:23) before Nicodemus in every teaching place', () => {
    for (const t of places) {
      const word = t.indexOf('for the land is mine');
      expect(word).toBeGreaterThan(0);
      expect(word).toBeLessThan(t.indexOf('Nicodemus'));
    }
  });
  it('every place names the railroad, the vote, the park and the bank', () => {
    for (const t of places) {
      expect(t).toMatch(/Nicodemus/);
      expect(t).toMatch(/vot/i);
      expect(t).toMatch(/Seneca Village/);
      expect(t).toMatch(/lend/);
    }
  });
  it('keeps out the claims the checking corrected or could not confirm as fact', () => {
    const all = JSON.stringify(lesson);
    expect(all).not.toMatch(/130,000|1,300 /);
    expect(all).not.toMatch(/between 1865 and 1920/);
    expect(all).not.toMatch(/first town in the state/);
    expect(lesson.lesson).toMatch(/documentary reports that the land deed promised/);
  });
  it('names its neighbor, the Greenwood unit, and carries no web address or private person', () => {
    expect(lesson.inApp).toMatch(/Greenwood/);
    expect(JSON.stringify(lesson)).not.toMatch(/https?:|www\.|youtu|Darrell/);
  });
  it('ends in its own prayer in Jesus’ Name', () => {
    expect(lesson.prayer).toMatch(/In Jesus’ Name, Amen\.$/);
  });
});
