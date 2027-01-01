// Trivia is new every day, from our own lessons (DR-2598).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import POOL from '../lib/trivia-questions.json';
import { playable } from '../lib/trivia-pool.js';
import { churchDay, triviaFor } from '../lib/trivia-day.js';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';

const sent = vi.hoisted(() => ({ answers: [] }));
vi.mock('../lib/engagement-sync.js', () => ({ uploadTriviaAnswer: (a) => sent.answers.push(a) }));
import TriviaToday from '../components/TriviaToday.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const days = (n, from = '2027-01-01') => Array.from({ length: n }, (_, i) => new Date(Date.parse(from) + i * 86400000).toISOString().slice(0, 10));

describe('the questions', () => {
  it('are enough for the better part of a year, each one from a lesson and answered by a verse it shows', () => {
    expect(POOL.length).toBeGreaterThan(300);
    const at = new Map(LIVING_LESSONS_MODULES.map((m) => [m.id, m]));
    for (const l of POOL) {
      expect(l.questions).toHaveLength(3);
      for (const q of l.questions) {
        const own = at.get(l.id).quiz.questions.find((x) => x.q === q.q);
        expect(own.options[own.answer], l.id).toBe(q.options[q.answer]);
        expect(q.explain, l.id).toContain(q.ref);
        expect(playable(q), l.id).toBe(true);
      }
    }
  });
  it('leave out what is not for a table with children at it', () => {
    const q = {
      q: 'What does Micah 6:8 ask?',
      options: ['To do justly', 'Nothing at all', 'To win'],
      answer: 0,
      explain: '"to do justly, and to love mercy" (Micah 6:8)',
    };
    expect(playable(q)).toBe(true);
    expect(playable({ ...q, options: ['To do justly', 'Adultery', 'To win'] })).toBe(false);
    expect(playable({ ...q, explain: 'Be just.' })).toBe(false);
    expect(playable({ ...q, options: [`To do justly ${'and more '.repeat(8)}`, 'Nothing', 'To win'] })).toBe(false);
  });
});

describe('the day', () => {
  it('is the same for everyone, and no lesson comes round again within two months', () => {
    const ids = days(120).map((d) => triviaFor(POOL, d).id);
    expect(triviaFor(POOL, '2027-01-01')).toEqual(triviaFor(POOL, '2027-01-01'));
    ids.forEach((id, i) => expect(ids.slice(Math.max(0, i - 60), i), `day ${i}`).not.toContain(id));
  });
  it('keeps its set when a lesson joins, nearly always', () => {
    const joined = [...POOL, { ...POOL[0], id: 'll9999-new' }];
    const same = days(60).filter((d) => triviaFor(POOL, d).id === triviaFor(joined, d).id);
    expect(same.length).toBeGreaterThan(55);
  });
  it('turns at midnight at the church', () => {
    expect(churchDay(new Date('2027-01-01T05:30:00Z'))).toBe('2026-12-31');
    expect(churchDay(new Date('2027-01-01T06:30:00Z'))).toBe('2027-01-01');
  });
  it('does not keep the right answer in one place', () => {
    const at = days(90).flatMap((d) => triviaFor(POOL, d).questions.map((q) => q.options.findIndex((o) => o.right)));
    for (const place of [0, 1, 2]) expect(at.filter((x) => x === place).length / at.length).toBeGreaterThan(0.22);
  });
});

describe('the page', () => {
  let el;
  let root;
  beforeEach(() => {
    sent.answers.length = 0;
    el = document.body.appendChild(document.createElement('div'));
    root = createRoot(el);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    el.remove();
  });
  const get = async () => POOL;
  const show = (props) => act(async () => root.render(<TriviaToday today="2027-01-01" get={get} {...props} />));
  const tap = (b) => act(async () => b.click());

  it('asks, shows the verse, keeps the first answer, and scores the set', async () => {
    await show({ signedIn: true });
    const set = triviaFor(POOL, '2027-01-01');
    expect(el.textContent).toContain(set.title.split(/:| — | \(/)[0]);
    expect(el.textContent).not.toContain(set.questions[0].explain);
    for (const g of el.querySelectorAll('[role="group"]')) {
      const q = set.questions.find((x) => g.getAttribute('aria-labelledby') === `q-${x.key}`);
      const buttons = [...g.querySelectorAll('button')];
      await tap(buttons.find((b) => b.textContent === q.options.find((o) => o.right).text));
      await tap(buttons.find((b) => !b.textContent.startsWith('✓')));
      expect(el.textContent).toContain(q.explain);
    }
    expect(el.querySelector('[data-testid="trivia-score"]').textContent).toBe('You got 3 of 3.');
    expect(sent.answers.map((a) => a.isCorrect)).toEqual([true, true, true]);
    expect(el.querySelector('a').getAttribute('href')).toContain(set.id);
  });
  it('gives another set when asked', async () => {
    await show({ signedIn: true });
    const before = el.querySelector('h3').textContent;
    await tap([...el.querySelectorAll('button')].find((b) => b.textContent === 'Three more questions'));
    expect(el.querySelector('h3').textContent).not.toBe(before);
  });
  it('falls back to the kept questions when today’s cannot load', async () => {
    await show({ get: () => Promise.reject(new Error('offline')), backup: <p>kept questions</p> });
    expect(el.textContent).toBe('kept questions');
  });
});
