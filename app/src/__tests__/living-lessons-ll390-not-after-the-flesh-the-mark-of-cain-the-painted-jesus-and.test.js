// L390 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll390-not-after-the-flesh-the-mark-of-cain-the-painted-jesus-and.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll390-not-after-the-flesh-the-mark-of-cain-the-painted-jesus-and',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 390,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['2 Corinthians 5:16', 'know we no man after the flesh'],
    ['Genesis 1:27', 'in the image of God created he him'],
    ['Genesis 4:15', 'lest any finding him should kill him'],
    ['Isaiah 53:2', 'he hath no form nor comeliness'],
    ['Romans 9:8', 'the children of the promise are counted for the seed'],
    ['Acts 10:34', 'God is no respecter of persons'],
    ['Galatians 3:13', 'Christ hath redeemed us from the curse of the law'],
    ['Romans 11:28', 'beloved for the fathers’ sakes'],
  ],
});

// What is particular to L390: the material is a montage heard only through machine
// captions, so the Word opens every place before the video is named; the mark of
// Cain is read as the verse says it; no people is called the devil's by birth; the
// earlier lessons on the same ground are named, not repeated (DR-0610).
import { describe as d2, it as i2, expect as e2 } from 'vitest';
import { processLanguage } from '../lib/process-language.js';
d2('L390 — particular to this lesson', () => {
  const places = [lesson.lesson, ...Object.values(lesson.levels)];
  i2('the Word comes before the video in every teaching place', () => {
    for (const t of places) {
      const word = t.indexOf('(2 Corinthians 5:16)');
      e2(word).toBeGreaterThan(0);
      e2(word).toBeLessThan(t.search(/video/));
    }
  });
  i2('the mark on Cain is taught as protection, with no color in the verse, in every place', () => {
    for (const t of places) e2(t).toMatch(/lest any finding him should kill him/);
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) e2(t).toMatch(/1978/);
  });
  i2('Romans 11:28 stands in every place, so no people is left cursed by birth', () => {
    for (const t of places) {
      e2(t).toMatch(/beloved for the fathers’ sakes/);
      e2(t).toMatch(/\(Romans 11:28\)/);
    }
  });
  i2('the adult text names the earlier lessons it builds on and does not repeat', () => {
    e2(lesson.lesson).toMatch(/That Rock Was Christ \(L251\)/);
    e2(lesson.lesson).toMatch(/One Blood, Every Nation \(L377\)/);
    e2(lesson.lesson).toMatch(/\(L140\)/);
    e2(lesson.lesson).toMatch(/\(L244\)/);
  });
  i2('claims with no record shown are held as claims, and UNCHECKED is dated', () => {
    e2(lesson.lesson).toMatch(/no record shown/);
    e2(UNCHECKED).toMatch(/re-review: \d{4}-\d{2}-\d{2}/);
    e2(UNCHECKED).toMatch(/machine captions/);
  });
  i2('the reader hears the subject, not our errand (DR-1689)', () => {
    e2(processLanguage(lesson)).toEqual([]);
  });
  i2('names no link and no row id', () => {
    e2(JSON.stringify(lesson)).not.toMatch(/https?:|www\.|youtu|b103e4e2/i);
  });
});
