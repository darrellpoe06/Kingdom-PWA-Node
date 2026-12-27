// The people who told us how they use mathematics, and how they build, are heard in those courses (DR-2450).
// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { allPeople, heardAcross, peopleReading, withPeople } from '../lib/lesson-people.js';
import { MATHEMATICS_MODULES } from '../lib/mathematics-class.js';
import { DEVELOPMENT_MODULES } from '../lib/development-class.js';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';
import { HeardAcross } from '../components/LessonPeople.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const course = [...MATHEMATICS_MODULES, ...DEVELOPMENT_MODULES];
const records = allPeople().filter((r) => /^(mat|dev)\d/.test(r.lesson));
const living = new Map(LIVING_LESSONS_MODULES.map((m) => [m.id, m]));
const corpus = (book) => JSON.parse(readFileSync(join(__dirname, '../../public/bible/kjv', `${book.replace(/ /g, '')}.json`), 'utf8'));

describe('people who use it, in the course', () => {
  it('every record is a real course lesson, and every person spoke in a real living lesson', () => {
    expect(records.length).toBeGreaterThanOrEqual(11);
    for (const r of records) {
      expect(
        course.some((m) => m.id === r.lesson),
        r.lesson
      ).toBe(true);
      for (const p of r.people) expect(living.has(p.from), `${r.lesson}: ${p.from}`).toBe(true);
    }
  });
  it('a person who is named is named in the lesson they are said to have spoken in', () => {
    for (const r of records)
      for (const p of r.people.filter((x) => !/^A /.test(x.name))) expect(living.get(p.from).lesson, p.name).toContain(p.name.split(' ')[0]);
  });
  it('every verse is the verse, whole', () => {
    let n = 0;
    for (const r of records)
      for (const p of r.people)
        for (const s of p.said) {
          const [, words, book, c, v] = /"([^"]+)" \(([1-3]? ?[A-Z][A-Za-z ]+) (\d+):(\d+)\)/.exec(s.word) || [];
          expect(corpus(book).chapters[c - 1][v - 1], `${r.lesson} ${book} ${c}:${v}`).toBe(words);
          n += 1;
        }
    expect(n).toBeGreaterThanOrEqual(12);
  });
  it('the sums we worked are right', () => {
    expect([700 + 200 + 100, 700 + 250 + 100, 7 + 2 + 1, 7 + 3 + 1, 40 * 20, 4 * 2]).toEqual([1000, 1050, 10, 11, 800, 8]);
    expect(Math.round(846 / 2.7)).toBe(313);
    expect(20 / 100).toBe(1 / 5);
  });
  it('is read aloud at every age, and not one word of the lesson is lost', () => {
    for (const r of records) {
      const m = course.find((x) => x.id === r.lesson);
      for (const level of ['child', 'youth', 'teen', 'adult', 'senior']) {
        const part = peopleReading(m, level);
        expect(part.length, `${m.id} ${level}`).toBeGreaterThan(80);
        const own = level === 'adult' ? m.lesson : m.levels[level] || m.lesson;
        const text = withPeople(own, m, level);
        for (const para of own.split(/\n\n+/)) expect(text).toContain(para);
      }
    }
  });
  it('leads across from both sides', async () => {
    const mat2 = records.find((r) => r.lesson.startsWith('mat2-'));
    const there = mat2.people[0].from;
    expect(heardAcross(mat2.lesson).from.map((l) => l.id)).toEqual([there]);
    expect(heardAcross(there).to.map((l) => l.id)).toEqual([mat2.lesson]);
    const box = document.createElement('div');
    const root = createRoot(box);
    await act(async () => root.render(<HeardAcross lesson={{ id: there }} />));
    expect(box.querySelector('a').getAttribute('href')).toContain(`course=mathematics&lesson=${mat2.lesson}`);
    await act(async () => root.render(<HeardAcross lesson={{ id: 'll1-nobody' }} />));
    expect(box.textContent).toBe('');
    act(() => root.unmount());
  });
});
