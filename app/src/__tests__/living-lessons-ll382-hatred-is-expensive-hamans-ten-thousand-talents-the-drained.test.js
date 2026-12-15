// L382 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll382-hatred-is-expensive-hamans-ten-thousand-talents-the-drained.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll382-hatred-is-expensive-hamans-ten-thousand-talents-the-drained',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 382,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Esther 3:9', 'I will pay ten thousand talents of silver'],
    ['Esther 5:13', 'Yet all this availeth me nothing'],
    ['Galatians 5:15', 'take heed that ye be not consumed one of another'],
    ['James 2:9', 'if ye have respect to persons, ye commit sin'],
    ['1 John 3:15', 'Whosoever hateth his brother is a murderer'],
    ['Proverbs 11:25', 'he that watereth shall be watered also himself'],
    ['Romans 12:21', 'overcome evil with good'],
  ],
});

// What is particular to L382: Esther comes before the record in every teaching
// place, the documented closings are stated plainly while the unverified claims
// are never asserted, contempt is refused in every direction, no speaker is
// quoted or politician named, and the neighbors are named.
import { describe as d2, it as i2, expect as e2 } from 'vitest';
d2('L382 — particular to this lesson', () => {
  const places = [lesson.lesson, ...Object.values(lesson.levels)];
  const all = JSON.stringify(lesson);
  i2('Haman’s price (Esther 3:9) comes before the record of the closings in every teaching place', () => {
    for (const t of places) {
      const word = t.indexOf('I will pay ten thousand talents of silver');
      e2(word).toBeGreaterThan(0);
      e2(word).toBeLessThan(t.search(/Montgomery|Long ago some towns/));
    }
  });
  i2('the documented closings are stated with their place and year in the adult, youth, teen and senior texts', () => {
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) {
      e2(t).toMatch(/Montgomery/);
      e2(t).toMatch(/1959/);
    }
    e2(lesson.lesson).toMatch(/Gilmore v\. City of Montgomery/);
    e2(lesson.lesson).toMatch(/Palmer v\. Thompson/);
  });
  i2('the unverified claims are named as unverified, never asserted', () => {
    e2(lesson.lesson).toMatch(/claim about motive that no record we read establishes/);
    e2(lesson.lesson).toMatch(/circulated, not documented/);
    e2(all).not.toMatch(/(college|tuition)[^.]{0,40}(was|were) raised (to|because)[^.]{0,30}Black(?![^.]*(claim|not establish|do not establish))/i);
    e2(UNCHECKED).toMatch(/re-review: \d{4}-\d{2}-\d{2}/);
  });
  i2('contempt for a whole people is answered in every direction by Ezekiel 18:20 in the adult, youth, teen and senior texts', () => {
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen]) e2(t).toContain('The son shall not bear the iniquity of the father');
    e2(lesson.levels.senior).toMatch(/Ezekiel 18:20/);
    for (const t of places) e2(t).toMatch(/Haman/);
  });
  i2('no speaker is quoted, no politician of today is named, and no web address is carried', () => {
    e2(all).not.toMatch(/Trump|Huckabee|Sanders|vice president|governor/i);
    e2(all).not.toMatch(/https?:|www\.|youtu|Darrell/);
  });
  i2('names its neighbors: Of One Blood and the World Issues issue on college', () => {
    e2(lesson.inApp).toMatch(/Of One Blood/);
    e2(lesson.lesson).toMatch(/World Issues course/);
  });
});
