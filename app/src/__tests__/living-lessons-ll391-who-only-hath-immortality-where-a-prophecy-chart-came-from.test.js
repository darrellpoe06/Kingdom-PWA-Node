// L391 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll391-who-only-hath-immortality-where-a-prophecy-chart-came-from.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll391-who-only-hath-immortality-where-a-prophecy-chart-came-from',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 391,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['1 Timothy 6:16', 'Who only hath immortality'],
    ['1 Corinthians 15:53', 'this mortal must put on immortality'],
    ['John 5:28', 'all that are in the graves shall hear his voice'],
    ['Matthew 24:22', 'those days shall be shortened'],
    ['Proverbs 30:6', 'Add thou not unto his words'],
    ['Acts 17:11', 'searched the scriptures daily'],
    ['2 Timothy 2:24', 'be gentle unto all men'],
  ],
});

// What is particular to L391: the material is a video studied from machine
// captions, so no speaker is quoted or named from them; the chart's history is
// credited and tiered as reported; the Word opens every teaching place; both
// halves of the Word on the life to come are kept; and ll23 is named, not redone.
import { describe as d2, it as i2, expect as e2 } from 'vitest';
import { processLanguage } from '../lib/process-language.js';
d2('L391 — particular to this lesson', () => {
  const places = [lesson.lesson, ...Object.values(lesson.levels)];
  i2('the Word comes before the video in every teaching place', () => {
    for (const t of places) {
      e2(t.indexOf('(1 Timothy 6:16)')).toBeGreaterThan(0);
      e2(t.indexOf('(1 Timothy 6:16)')).toBeLessThan(t.search(/video/));
    }
  });
  i2('immortality as His gift and the resurrection of all are taught together in every place', () => {
    for (const t of places) {
      e2(t).toMatch(/this mortal must put on immortality/);
      e2(t).toMatch(/all that are in the graves shall hear his voice/);
    }
  });
  i2('the seven years is named as an inference, not a quotation, in the adult and older bands', () => {
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) e2(t).toMatch(/inference/);
  });
  i2('the history is credited and reported, never asserted from a primary record', () => {
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) {
      e2(t).toMatch(/Darby/);
      e2(t).toMatch(/Scofield/);
      e2(t).toMatch(/report/);
    }
    e2(UNCHECKED).toMatch(/britannica\.com/);
  });
  i2('names no preacher from the machine captions, and no link', () => {
    const all = JSON.stringify(lesson);
    e2(all).not.toMatch(/Mitchell|Parsley|https?:|youtu/i);
  });
  i2('the adult text names the earlier lesson it does not redo', () => {
    e2(lesson.lesson).toMatch(/The Blessed Hope, Living Lesson 23/);
  });
  i2('the reader hears the subject, not our errand (DR-1689)', () => {
    e2(processLanguage(lesson)).toEqual([]);
  });
});
