// L629 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477), then what is particular to it:
// the limits are taught in every band beside the finds, and the lesson agrees with the timeline it sends people to.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll629-out-of-the-ground-how-the-bible-came-to-us.js';
import { BIBLE_CAME } from '../lib/how-the-bible-came.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll629-out-of-the-ground-how-the-bible-came-to-us',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 629,
  added: '2026-12-24',
  minQuoted: 85,
  spine: [
    ['Jeremiah 32:14', 'put them in an earthen vessel, that they may continue many days'],
    ['Jeremiah 36:32', 'Then took Jeremiah another roll'],
    ['2 Corinthians 4:7', 'we have this treasure in earthen vessels'],
    ['Isaiah 40:8', 'the word of our God shall stand for ever'],
    ['2 Kings 20:20', 'how he made a pool, and a conduit, and brought water into the city'],
    ['Psalms 119:11', 'Thy word have I hid in mine heart'],
    ['Acts 17:11', 'searched the scriptures daily, whether those things were so'],
    ['Matthew 13:44', 'like unto treasure hid in a field'],
    ['Psalms 12:6', 'as silver tried in a furnace of earth, purified seven times'],
  ],
});

describe('L629: the finds and their limits, together', () => {
  const texts = { adult: lesson.lesson, ...lesson.levels };
  it('every band says we have copies and not the first page', () => {
    for (const [band, t] of Object.entries(texts)) expect(t, band).toMatch(/first page/);
  });
  it('youth and up tell the differences beside the thousand years', () => {
    for (const band of ['adult', 'youth', 'teen', 'senior']) {
      expect(texts[band], band).toMatch(/thousand/i);
      expect(texts[band], band).toMatch(/differences/);
    }
  });
  it('every band says the app is the jar and not the treasure', () => {
    for (const [band, t] of Object.entries(texts)) {
      expect(t, band).toMatch(/\bapp\b/);
      expect(t, band).toMatch(/\bjar\b/);
    }
  });
  it('its dates are the dates on the timeline', () => {
    const when = Object.fromEntries(BIBLE_CAME.map((e) => [e.id, e.when]));
    expect(when['isaiah-scroll']).toContain('125 to 100 BC');
    expect(when.aleppo).toContain('930');
    expect(when.leningrad).toContain('1008');
    expect(when.tyndale).toContain('1526');
    for (const y of ['930', '1008', '1526', '1611', '382']) expect(lesson.lesson, y).toContain(y);
  });
});
