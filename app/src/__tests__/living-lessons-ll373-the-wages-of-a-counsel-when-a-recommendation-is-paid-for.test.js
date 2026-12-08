// L373 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll373-the-wages-of-a-counsel-when-a-recommendation-is-paid-for.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll373-the-wages-of-a-counsel-when-a-recommendation-is-paid-for',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 373,
  added: '2026-12-08',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['2 Peter 2:15', 'who loved the wages of unrighteousness'],
    ['Numbers 22:18', 'I cannot go beyond the word of the LORD my God'],
    ['Exodus 23:8', 'the gift blindeth the wise'],
    ['Luke 10:7', 'the labourer is worthy of his hire'],
    ['2 Corinthians 8:21', 'not only in the sight of the Lord, but also in the sight of men'],
    ['Matthew 10:8', 'freely ye have received, freely give'],
    ['John 10:13', 'careth not for the sheep'],
  ],
});

// What is particular to L373: the pitch is taught generically (no company, no link),
// the wage is affirmed before the warning, and the buyer-side neighbor (sov59) is named.
import { describe as d2, it as i2, expect as e2 } from 'vitest';
d2('L373 — particular to this lesson', () => {
  const all = JSON.stringify(lesson);
  i2('names no company, link or address from the forward', () => {
    e2(all).not.toMatch(/https?:|www\.|@[a-z]+\.|\.com\b/i);
  });
  i2('every teaching place affirms the wage before it warns about the hidden interest', () => {
    for (const t of [lesson.lesson, ...Object.values(lesson.levels)]) {
      e2(t.indexOf('the labourer is worthy of his hire')).toBeLessThan(t.indexOf('put a stumblingblock before the blind'));
    }
  });
  i2('the Word comes before the email in every teaching place', () => {
    for (const t of [lesson.lesson, ...Object.values(lesson.levels)]) {
      e2(t.indexOf('Numbers 22:7')).toBeGreaterThan(0);
      e2(t.indexOf('Numbers 22:7')).toBeLessThan(t.search(/newsletter|email/));
    }
  });
  i2('names the earlier buyer-side lesson (Sovereign A.I. week 59) in the adult and senior texts', () => {
    e2(lesson.lesson).toMatch(/week 59/);
    e2(lesson.levels.senior).toMatch(/week 59/);
  });
});
