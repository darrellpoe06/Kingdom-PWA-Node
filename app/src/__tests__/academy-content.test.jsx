// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { importLessons, importQuizzes, outline, addProductFile } from '../modules/academy/admin.js';

const saved = [];
vi.mock('../lib/supabase.js', () => {
  const q = {
    select: () => q,
    eq: () => q,
    maybeSingle: () => q,
    upsert: (row) => (saved.push(row), q),
    then: (f) => Promise.resolve({ data: { answers: { '1-0': '250' } }, error: null }).then(f),
  };
  return { default: { from: () => q } };
});
const { default: LessonText } = await import('../modules/academy/LessonText.jsx');

const [first, second] = outline('investor');
const file = (lessons) => JSON.stringify({ format: 'poe-academy-lessons', version: 1, lessons });
function database(have) {
  const did = { inserted: [], updated: [] };
  const client = {
    from: () => ({
      select: async () => ({ data: have, error: null }),
      insert: async (rows) => (did.inserted.push(...rows), { error: null }),
      update: (patch) => ({ eq: async (_, id) => (did.updated.push([id, patch.body]), { error: null }) }),
    }),
  };
  return { client, did };
}

describe('loading the book', () => {
  it('adds new lessons as drafts, fills empty ones and never overwrites written ones', async () => {
    const { client, did } = database([{ id: second.id, body: 'my own edit' }]);
    const r = await importLessons(
      client,
      file([
        { id: first.id, body: 'One', status: 'published' },
        { id: second.id, body: 'Two' },
        { id: 'made-up', body: 'x' },
      ])
    );
    expect(did.inserted).toEqual([{ ...first, body: 'One' }]);
    expect(did.updated).toEqual([]);
    expect(r.message).toContain('1 already had text');
    const blank = database([{ id: first.id, body: '' }]);
    await importLessons(blank.client, file([{ id: first.id, body: 'One' }]));
    expect(blank.did.updated).toEqual([[first.id, 'One']]);
  });
  it('refuses other files', async () => {
    for (const text of ['not json', '{}', file([{ id: 'nope', body: 'x' }])]) expect((await importLessons({}, text)).ok).toBe(false);
    expect((await addProductFile({}, 'digital', { name: 'x.exe' })).ok).toBe(false);
  });
});

describe('loading quizzes', () => {
  const quiz = (lesson_id) => ({ lesson_id, title: 'Check', pass_pct: 70, text: 'Why?\n* because\n- never' });
  const pack = (...ids) => JSON.stringify({ format: 'poe-academy-quizzes', quizzes: ids.map(quiz) });
  function database(lessons, quizzes) {
    const made = [];
    const from = (table) => {
      const q = {
        select: () => {
          if (table === 'academy_lessons') return Promise.resolve({ data: lessons, error: null });
          return table === 'academy_quizzes' ? Promise.resolve({ data: quizzes, error: null }) : q;
        },
        insert: (row) => (made.push([table, row]), q),
        update: () => q,
        eq: () => q,
        maybeSingle: () => q,
        then: (f) => Promise.resolve({ data: [{ id: 'q1', position: 1 }], error: null }).then(f),
      };
      return q;
    };
    return { client: { from }, made };
  }
  it('publishes each new quiz and keeps one already there', async () => {
    const d = database([{ id: first.id }, { id: second.id }], [{ lesson_id: second.id, status: 'published' }]);
    const r = await importQuizzes(d.client, pack(first.id, second.id, 'made-up'));
    expect(r.message).toBe('1 quizzes loaded and published. 1 lessons already had one.');
    expect(d.made.map(([t]) => t)).toEqual(['academy_quizzes', 'academy_quiz_questions', 'academy_quiz_keys']);
  });
  it('asks for the lessons first', async () => {
    const r = await importQuizzes(database([], []).client, pack(first.id));
    expect(r.message).toBe('Load the lessons first, then the quizzes.');
  });
});

describe('a worksheet in a lesson', () => {
  it('turns printed blanks into boxes, brings answers back and saves them', async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const el = document.body.appendChild(document.createElement('div'));
    await act(async () => createRoot(el).render(<LessonText body={'Read this.\n\nMy monthly tithe: $________'} user={{ id: 'u' }} lessonId="l1" />));
    await act(async () => new Promise((r) => setTimeout(r, 0)));
    const box = el.querySelector('input');
    expect(box.getAttribute('aria-label')).toBe('My monthly tithe, answer 1');
    expect(box.value).toBe('250');
    await act(async () => el.querySelector('button').click());
    expect(saved[0]).toMatchObject({ user_id: 'u', worksheet_key: 'lesson:l1', answers: { '1-0': '250' } });
  });
});
