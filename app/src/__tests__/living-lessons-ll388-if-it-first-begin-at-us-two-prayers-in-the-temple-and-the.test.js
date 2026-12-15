// L388 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll388-if-it-first-begin-at-us-two-prayers-in-the-temple-and-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll388-if-it-first-begin-at-us-two-prayers-in-the-temple-and-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 388,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['1 Peter 4:17', 'judgment must begin at the house of God'],
    ['Luke 18:11', 'I thank thee, that I am not as other men are'],
    ['Luke 18:13', 'God be merciful to me a sinner'],
    ['Luke 13:3', 'except ye repent, ye shall all likewise perish'],
    ['Romans 2:24', 'the name of God is blasphemed among the Gentiles through you'],
    ['Matthew 16:18', 'the gates of hell shall not prevail against it'],
    ['Ephesians 6:12', 'we wrestle not against flesh and blood'],
    ['James 4:7', 'Resist the devil, and he will flee from you'],
    ['2 Timothy 2:24', 'the servant of the Lord must not strive'],
  ],
});

// What is particular to L388: the material is machine captions of a commentary
// video that names and accuses real people. The Word opens every place; the
// sayings are reported, never quoted; the documented harm is stated plainly
// without names; the charges against named people are not repeated; and the
// critic is weighed by the Word as well as the preacher.
import { describe as d2, it as i2, expect as e2 } from 'vitest';
import { processLanguage } from '../lib/process-language.js';
d2('L388 — particular to this lesson', () => {
  const places = [lesson.lesson, ...Object.values(lesson.levels)];
  i2('1 Peter 4:17 comes before the video in every teaching place', () => {
    for (const t of places) {
      e2(t.indexOf('(1 Peter 4:17)')).toBeGreaterThan(0);
      e2(t.indexOf('(1 Peter 4:17)')).toBeLessThan(t.search(/video/));
    }
  });
  i2('credit is given by name where the video gives it, and the channel is named in the adult text', () => {
    e2(lesson.lesson).toMatch(/Scripture Over Everything/);
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior])
      e2(t).toMatch(/names? as Pastor Philip Anthony Mitchell|identifies as Pastor Philip Anthony Mitchell/);
  });
  i2('the charges against named people are not repeated, and the place says so', () => {
    const all = JSON.stringify(lesson);
    for (const name of ['Robert Morris', 'Lamb who', 'Jakes', 'Lawson', 'Olsteen', 'Osteen', 'Doug Weiss', 'witch', 'Daystar', 'Day Star'])
      e2(all).not.toContain(name);
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) e2(t).toMatch(/not repeated here/);
  });
  i2('the documented harm is stated plainly, not hedged (DR-0100)', () => {
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior, lesson.inApp]) e2(t).toMatch(/on the record in courts and/);
  });
  i2('the critic is weighed by the Word too: 2 Timothy 2:24 and 1 Timothy 5:19 in the adult text', () => {
    e2(lesson.lesson).toMatch(/\(2 Timothy 2:24\)/);
    e2(lesson.lesson).toMatch(/\(1 Timothy 5:19\)/);
  });
  i2('the captions’ Ephesians 7:11 is corrected to Ephesians 6:11-13', () => {
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) e2(t).toMatch(/Ephesians 6:11-13/);
  });
  i2('the reader hears the subject, not our errand (DR-1689), and no link is printed', () => {
    e2(processLanguage(lesson)).toEqual([]);
    e2(JSON.stringify(lesson)).not.toMatch(/https?:|www\.|youtu\.be/i);
  });
  i2('UNCHECKED names what the captions could not settle', () => {
    e2(UNCHECKED).toMatch(/machine captions/);
    e2(UNCHECKED).toMatch(/NOT checked and NOT taught/);
  });
});
