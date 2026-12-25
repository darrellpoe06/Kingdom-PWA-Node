// Every lesson rule can be run before a lesson is sent (DR-2352).
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { lessonWideTests, SKIP } from '../../../scripts/check-lesson.mjs';

describe('check-lesson finds the rules itself', () => {
  const found = lessonWideTests(readdirSync(__dirname), (f) => readFileSync(`${__dirname}/${f}`, 'utf8'));
  it('PROVEN TO CATCH: both rules that went red late on 2026-12-24 are in it', () => {
    expect(found).toContain('adversary-is-never-capitalized.test.js');
    expect(found).toContain('title-in-narrative-gate.test.js');
    expect(found).toContain('quoted-verse-is-the-verse.test.js');
    expect(found.length).toBeGreaterThan(80);
  });
  it('takes in a new rule the day it is written, and says why it skips one', () => {
    const read = (f) => (f === 'a-new-rule.test.js' ? "import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js'" : 'nothing');
    expect(lessonWideTests(['a-new-rule.test.js', 'other.test.js'], read)).toEqual(['a-new-rule.test.js']);
    for (const why of Object.values(SKIP)) expect(why.length).toBeGreaterThan(20);
  });
});
