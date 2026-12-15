// L377 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll377-one-blood-every-nation-the-christians-of-north-africa-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll377-one-blood-every-nation-the-christians-of-north-africa-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 377,
  added: '2026-12-08',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Acts 17:26', 'hath made of one blood all nations of men'],
    ['Romans 2:11', 'there is no respect of persons with God'],
    ['Mark 15:21', 'one Simon a Cyrenian'],
    ['Acts 8:37', 'If thou believest with all thine heart, thou mayest'],
    ['James 2:9', 'if ye have respect to persons, ye commit sin'],
    ['Revelation 7:9', 'of all nations, and kindreds, and people, and tongues'],
    ['Galatians 3:28', 'for ye are all one in Christ Jesus'],
    ['Romans 11:18', 'Boast not against the branches'],
    ['Ephesians 2:14', 'hath broken down the middle wall of partition between us'],
  ],
});

// What is particular to L377: the Word comes before the record, no skin color is
// assigned to the North African teachers, the 1667 act is set beside Philemon, the
// boast is refused from every side, and the neighbor lesson (L315) is named.
// Amended 2026-12-15: the contested points are named, not left out.
import { describe as d2, it as i2, expect as e2 } from 'vitest';
import { figureProblems } from '../lib/lesson-figures.js';
d2('L377 — particular to this lesson', () => {
  const places = [lesson.lesson, ...Object.values(lesson.levels)];
  i2('the Word (Acts 17:26) comes before the Moors and before Virginia in every teaching place', () => {
    for (const t of places) {
      const word = t.indexOf('hath made of one blood all nations of men');
      e2(word).toBeGreaterThan(0);
      e2(word).toBeLessThan(t.search(/Moors?\b/));
      e2(word).toBeLessThan(t.indexOf('Virginia'));
    }
  });
  i2('assigns no skin color to Tertullian, Cyprian or Augustine, and never says Mauri meant dark', () => {
    const all = JSON.stringify(lesson);
    e2(all).not.toMatch(/(Augustine|Tertullian|Cyprian)[^.]{0,80}\b(was|were) (Black|black|dark|brown|white)\b/);
    e2(all).not.toMatch(/Mauri[^.]{0,60}\b(meant|means) (dark|black)/i);
  });
  i2('every teaching place sets the 1667 act under 1 Timothy 6:10 and James 2:9', () => {
    for (const t of places) {
      e2(t).toMatch(/1667/);
      e2(t.indexOf('1667')).toBeLessThan(t.indexOf('if ye have respect to persons, ye commit sin'));
      e2(t).toContain('the love of money is the root of all evil');
    }
  });
  i2('the boast of bloodline is answered with the creature and the Creator in youth, teen, senior and adult', () => {
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) {
      e2(t).toContain('worshipped and served the creature more than the Creator');
    }
  });
  i2('names its neighbor, Of One Blood, and carries no web address or living private person', () => {
    e2(lesson.lesson).toMatch(/Of One Blood/);
    e2(lesson.inApp).toMatch(/Of One Blood/);
    e2(JSON.stringify(lesson)).not.toMatch(/https?:|www\.|Darrell/);
  });
  i2('the figures can render, the steps are in order, and every dated year stands in the lesson’s own text', () => {
    e2(lesson.figures.length).toBe(2);
    for (const f of lesson.figures) e2(figureProblems(f)).toEqual([]);
    const steps = lesson.figures.find((f) => f.kind === 'sequence').steps;
    const firstYear = (d) => Number(String(d).match(/\d+/)[0]);
    const dated = steps.filter((s) => s.date);
    e2(dated.length).toBeGreaterThanOrEqual(12);
    for (let i = 1; i < dated.length; i += 1) e2(firstYear(dated[i].date)).toBeGreaterThan(firstYear(dated[i - 1].date));
    e2(steps.findIndex((s) => s.date)).toBe(steps.filter((s) => !s.date).length);
    for (const s of dated) for (const y of s.date.match(/\d+/g)) e2(lesson.lesson, `step year ${y}`).toContain(y);
    for (const g of lesson.figures.find((f) => f.kind === 'span-chart').groups)
      for (const r of g.rows) for (const y of [r.from, r.to]) e2(lesson.lesson, `span year ${y}`).toContain(String(y));
  });
  i2('the false reading of Genesis 9 is answered by the verse, and no blanket charge is made', () => {
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) {
      e2(t).toContain('Cursed be Canaan');
      e2(t).toContain('searched the scriptures daily, whether those things were so');
    }
    e2(JSON.stringify(lesson)).not.toMatch(/\b(all|every) (schools?|seminar(y|ies)|teachers?) (lied|hid|knew)/i);
  });
  i2('every teaching place ends on enemies made family: Romans 5:10, Luke 9:23 and Matthew 5:44, after the contested points', () => {
    for (const t of places) {
      e2(t).toContain('when we were enemies, we were reconciled to God by the death of his Son');
      e2(t).toContain('let him deny himself, and take up his cross daily, and follow me');
      e2(t).toContain('Love your enemies');
    }
    // In the child band the family comes first and the arguments after; everywhere else the contested points lead into it.
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen]) {
      e2(t.indexOf('when we were enemies')).toBeGreaterThan(t.indexOf('He that is first in his own cause seemeth just'));
    }
  });
  i2('the contested points are named in every teaching place, under Proverbs 18:17, and none is turned against the Word', () => {
    for (const t of places) {
      e2(t).toContain('He that is first in his own cause seemeth just');
      e2(t).toMatch(/Were the Moors Black|whether the Moors were Black/i);
    }
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) {
      e2(t).toMatch(/Dake/);
      e2(t).toMatch(/Umar ibn Hafsun/);
      e2(t).toMatch(/millions/);
    }
    e2(lesson.lesson).toContain('Behold an Israelite indeed, in whom is no guile');
    e2(lesson.lesson).toMatch(/earliest Virginia law on record/);
  });
});
