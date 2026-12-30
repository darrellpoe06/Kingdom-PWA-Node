// L626 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477), then what is particular to it:
// every count the lesson states is counted here, in the Bibles this app holds.
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll626-holy-ghost-or-holy-spirit-one-person-and-an-old-word-that.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll626-holy-ghost-or-holy-spirit-one-person-and-an-old-word-that',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 626,
  added: '2026-12-24',
  minQuoted: 85,
  spine: [
    ['John 14:26', 'the Comforter, which is the Holy Ghost'],
    ['Luke 11:13', 'give the Holy Spirit to them that ask him'],
    ['Luke 23:46', 'into thy hands I commend my spirit'],
    ['Matthew 14:26', 'It is a spirit'],
    ['Nehemiah 8:8', 'gave the sense'],
    ['Romans 8:16', 'beareth witness with our spirit'],
  ],
});

const bible = (edition) => {
  const dir = join(__dirname, '..', '..', 'public', 'bible', edition);
  return readdirSync(dir)
    .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')))
    .flatMap((b) => (Array.isArray(b.chapters) ? b.chapters.flat() : []))
    .join('\n');
};
const count = (text, re) => (text.match(re) || []).length;

describe('L626: what it counts is so', () => {
  const kjv = bible('kjv');
  const web = bible('web');
  it('ninety, seven and nineteen, and the nineteen are all somebody dying', () => {
    expect(count(kjv, /Holy Ghost/g)).toBe(90);
    expect(count(kjv, /holy spirit/gi)).toBe(7);
    expect(count(kjv, /\bghost\b/g)).toBe(19);
    expect(count(kjv, /(?:g[ai]v\w+|yielded) up (?:of )?the ghost/g)).toBe(19);
  });
  it('the evil ones are called spirits fifty-seven times, and never ghosts', () => {
    expect(count(kjv, /(?:evil|unclean|foul|familiar|lying) spirit/g)).toBe(57);
    expect(count(kjv, /(?:evil|unclean|foul|familiar|lying) ghost/gi)).toBe(0);
  });
  it('the words changed places: spirit in the King James, ghost in the World English', () => {
    expect(kjv).toContain('were troubled, saying, It is a spirit');
    expect(web).toMatch(/It.s a ghost!/);
    expect(count(web, /Holy Ghost/g)).toBe(0);
  });
  it('says what is not known, and calls no one a fool for asking', () => {
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) expect(t).toMatch(/no note telling why|Nobody left a note|left no reason/);
    expect(lesson.lesson).toContain('What was said was right about this much');
  });
});
