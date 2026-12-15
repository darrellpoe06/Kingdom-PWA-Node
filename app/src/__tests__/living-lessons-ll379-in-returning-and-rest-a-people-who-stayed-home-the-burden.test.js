// L379 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll379-in-returning-and-rest-a-people-who-stayed-home-the-burden.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll379-in-returning-and-rest-a-people-who-stayed-home-the-burden',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 379,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Isaiah 30:15', 'In returning and rest shall ye be saved'],
    ['Isaiah 30:15', 'in quietness and in confidence shall be your strength'],
    ['Matthew 11:28', 'I will give you rest'],
    ['Exodus 18:18', 'thou art not able to perform it thyself alone'],
    ['Galatians 6:2', 'Bear ye one another’s burdens'],
    ['James 1:19', 'swift to hear, slow to speak'],
    ['Jeremiah 29:7', 'seek the peace of the city'],
  ],
});

// What is particular to L379: the Word opens every place before the video; the
// harm is named plainly; the claims no record backs are left out; no politician
// or private person is named; the earlier lesson on Acts 17:26 is named.
import { describe as d2, it as i2, expect as e2 } from 'vitest';
import { processLanguage } from '../lib/process-language.js';
d2('L379 — particular to this lesson', () => {
  const places = [lesson.lesson, ...Object.values(lesson.levels)];
  i2('Isaiah 30:15 comes before the video in every teaching place', () => {
    for (const t of places) {
      e2(t.indexOf('(Isaiah 30:15)')).toBeGreaterThan(0);
      e2(t.indexOf('(Isaiah 30:15)')).toBeLessThan(t.search(/video|compilation|clips/));
    }
  });
  i2('the harm is named plainly by the Word in every place', () => {
    for (const t of places) e2(t).toMatch(/\(Exodus 3:7\)/);
  });
  i2('the claims no record backs are left out, and the rest are attributed', () => {
    e2(lesson.lesson).toMatch(/no public record backs them/);
    e2(lesson.lesson).toMatch(/\$56,490/);
    e2(lesson.lesson).toMatch(/the pollsters’ estimate/);
    e2(UNCHECKED).toMatch(/Disney/);
    e2(JSON.stringify(lesson)).not.toMatch(/Disney/);
  });
  i2('names no politician, no link, and the earlier lesson on one blood', () => {
    const all = JSON.stringify(lesson);
    e2(all).not.toMatch(/Trump|Harris|Newsom|Kamala|https?:|www\./);
    e2(lesson.lesson).toMatch(/Of One Blood/);
  });
  i2('the reader hears the subject, not our errand (DR-1689)', () => {
    e2(processLanguage(lesson)).toEqual([]);
  });
});
