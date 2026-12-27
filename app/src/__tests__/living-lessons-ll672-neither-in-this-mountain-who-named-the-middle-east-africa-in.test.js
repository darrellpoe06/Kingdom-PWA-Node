// L672 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll672-neither-in-this-mountain-who-named-the-middle-east-africa-in.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll672-neither-in-this-mountain-who-named-the-middle-east-africa-in',
  lesson,
  ORDER,
  ADDED,
  order: 672,
  added: '2026-12-27',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['John 4:23', 'the true worshippers shall worship the Father in spirit and in truth'],
    ['Genesis 2:13', 'compasseth the whole land of Ethiopia.'],
    ['Matthew 2:15', 'Out of Egypt have I called my son.'],
    ['Acts 17:26', 'of one blood'],
    ['Colossians 1:18', 'And he is the head of the body, the church'],
    ['Philippians 2:10', 'every knee should bow'],
    ['Acts 8:27', 'a man of Ethiopia'],
  ],
});

// The research is told the same way at every age: Egypt is in Africa, and nobody is told that all of the region is.
describe('LL672: what is so, and no more than that', () => {
  const places = { adult: lesson.lesson, ...lesson.levels };
  it('every telling puts Egypt in Africa and says that other lands there are in Asia', () => {
    for (const [who, t] of Object.entries(places)) {
      expect(t, who).toMatch(/Egypt (is|belongs) (in|to) Africa|Egypt is in Africa/);
      expect(t, who).toMatch(/Asia/);
    }
  });
  it('no telling says that Israel is in Africa as a fact', () => {
    for (const [who, t] of Object.entries(places)) expect(t, who).not.toMatch(/(^|[.!?] )Israel is (in|part of) (northeast )?Africa/);
  });
});
