// @vitest-environment node
// DR-2561. Darrell 2026-12-30: "Why is there pain in the world?" was told we have no lesson, and "What does Jesus look like?" got words
// about listening. "Make sure that our children can actually get answers directly from our lessons."
import { beforeAll, describe, expect, it } from 'vitest';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';
import { LITTLE_LEARNERS_MODULES } from '../lib/little-learners-class.js';
import { askTheLessons, buildAsk } from '../lib/ask-the-lessons.js';
import { askAri } from '../lib/ask-ari.js';
import { ALL_QUESTIONS, firstFound } from '../lib/first-questions.js';
import { LESSON_NAMES, MORE_QUESTIONS } from '../lib/first-questions-more.js';
import { bareQuoteFaults, verbatimFaults } from './helpers/living-lesson-gate.js';

const ALL = [...LIVING_LESSONS_MODULES, ...LITTLE_LEARNERS_MODULES];
let index;
beforeAll(() => {
  const of = (list, courseKey) => list.filter((m) => m.levels?.child).map((module) => ({ module, courseKey }));
  index = buildAsk([...of(LIVING_LESSONS_MODULES, 'living-lessons'), ...of(LITTLE_LEARNERS_MODULES, 'little-learners')], 'child');
}, 60000);

describe('the written answers', () => {
  it('every quotation is the King James text it names, and none stands without its verse', () => {
    const answers = MORE_QUESTIONS.map((x) => x[1]);
    expect(answers.length).toBeGreaterThan(50);
    expect(verbatimFaults(answers)).toEqual([]);
    expect(bareQuoteFaults(answers)).toEqual([]);
  });
  it('our own voice says Yahweh and stays short enough for a child', () => {
    for (const { answer } of ALL_QUESTIONS) {
      expect(answer.replace(/"[^"]*"/g, ''), answer.slice(0, 40)).not.toMatch(/\b(God|GOD|LORD)\b|\b(Satan|Lucifer|Devil)\b/);
      expect(answer.split(/\s+/).length, answer.slice(0, 40)).toBeLessThan(115);
    }
  });
  it('every lesson named is a real lesson written for children, by its own name', () => {
    for (const [id, name] of Object.entries(LESSON_NAMES)) {
      const m = ALL.find((x) => x.id === id);
      expect(m?.levels?.child, id).toBeTruthy();
      expect(m.title.startsWith(name), id).toBe(true);
    }
    for (const [, , id] of MORE_QUESTIONS) if (id) expect(LESSON_NAMES[id], id).toBeTruthy();
  });
  it.each([
    ['What does Jesus look like?', /white like wool.*flame of fire.*fine brass.*meek and lowly/, 'll456-'],
    ['Why is there pain in the world?', /neither shall there be any more pain/, 'll374-'],
    ['Lies are not good even when they protect you?', /speak every man truth/, 'll485-'],
    ['Why do people get sick?', /hard question/, 'll374-'],
    ['How do I hear God?', /My sheep hear my voice/, 'll161-'],
    ['Religious', /fatherless and widows/, 'll79-'],
  ])('%s', (q, says, id) => {
    const found = firstFound(q);
    expect(found.answer).toMatch(says);
    expect(found.lesson.lessonId.startsWith(id)).toBe(true);
  });
  it('Ari gives the answer and the lesson together', async () => {
    const r = await askAri({ id: 'x' }, [{ role: 'user', content: 'Why is there pain in the world?' }], { band: 'child', hasKey: () => false });
    expect(r).toMatchObject({ ok: true, source: 'word', lesson: { title: 'Look to the King in Pain' } });
  });
});

describe('the lessons', () => {
  it.each([
    ['Are there giants in the Bible?', 'll261-'],
    ['Is magic real?', 'll'],
    ['Who is Bishop Gwin?', 'll354-'],
    ['Is Egypt in Africa?', 'll'],
    ['Who was Malcolm X?', 'll'],
  ])('%s is taken to a lesson that is about it', (q, id) => {
    const r = askTheLessons(index, q);
    expect((r.lesson || r.near)?.lessonId.startsWith(id)).toBe(true);
  });
  it('PROVEN TO CATCH: words that only stand near what was asked are not handed to a child as the answer', () => {
    for (const q of [
      'What does God look like?',
      'How do I hear God?',
      'What did Jesus eat?',
      'Is God a boy or a girl?',
      'Why do I have to tell the truth?',
      'What is hope?',
    ])
      expect(askTheLessons(index, q).ok, q).toBe(false);
  });
  it('a question no lesson is about is said to have none', () => {
    for (const q of ['How do airplanes fly?', 'Why is the sky blue?', 'What is 2 plus 2?']) expect(askTheLessons(index, q), q).toEqual({ ok: false });
  });
});
