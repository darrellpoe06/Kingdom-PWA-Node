// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import * as A from '../modules/academy/admin.js';
import { CHAPTERS } from '../modules/academy/chapters.js';

const answers = { isAdmin: true };
const rows = {
  academy_customers: [{ user_id: 'u9', full_name: 'Ada Student', created_at: '2026-12-28T18:00:00Z' }],
  academy_entitlements: [],
  academy_certificates: [],
  academy_orders: [],
  academy_lessons: [],
};
vi.mock('../lib/supabase.js', () => {
  const table = (name) => {
    const q = { select: () => q, eq: () => q, neq: () => q, order: () => q, then: (f, r) => Promise.resolve({ data: rows[name], error: null }).then(f, r) };
    return q;
  };
  const session = { user: { id: 'u1', email: 'steward@example.org' } };
  return {
    default: {
      from: table,
      rpc: async () => ({ data: answers.isAdmin, error: null }),
      auth: { getSession: async () => ({ data: { session } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
});
const { default: AdminScreen } = await import('../modules/academy/AdminScreen.jsx');

async function show() {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const el = document.body.appendChild(document.createElement('div'));
  await act(async () => createRoot(el).render(<AdminScreen />));
  for (let i = 0; i < 6; i += 1) await act(async () => new Promise((r) => setTimeout(r, 0)));
  return el;
}

describe('the administration page', () => {
  it('shows the real students to an administrator', async () => {
    const el = await show();
    expect(el.textContent).toContain('Ada Student');
    expect(el.textContent).toContain('Create draft lessons');
  });
  it('shows an account the server does not call an administrator nothing', async () => {
    answers.isAdmin = false;
    const el = await show();
    expect(el.textContent).toContain('not an Academy administrator');
    expect(el.textContent).not.toContain('Ada Student');
  });
});

describe('writing a quiz', () => {
  it('reads questions, choices and the marked answer', () => {
    const r = A.parseQuiz('First?\n- a\n* b\n\nSecond?\n* c\n- d\n- e');
    expect(r.questions).toEqual([
      { prompt: 'First?', choices: ['a', 'b'], correct: 1 },
      { prompt: 'Second?', choices: ['c', 'd', 'e'], correct: 0 },
    ]);
  });
  it.each(['', 'Q?\n- a\n- b', 'Q?\n* a\n* b', 'Q?\n* a', 'Q?\nstray\n* a\n- b'])('refuses %j', (text) => {
    expect(A.parseQuiz(text).ok).toBe(false);
  });
  it('leaves the quiz a draft when an answer cannot be saved', async () => {
    const calls = [];
    const client = {
      from: (name) => {
        const q = {
          insert: () => (calls.push(`insert ${name}`), q),
          update: () => (calls.push(`update ${name}`), q),
          select: () => q,
          maybeSingle: () => q,
          eq: () => q,
          then: (f) => f(name === 'academy_quiz_keys' ? { error: { message: 'no' } } : { data: [{ id: 'n1', position: 1 }] }),
        };
        return q;
      },
    };
    const r = await A.createQuiz(client, 'l1', { title: 'T', passPct: 70, text: 'Q?\n* a\n- b' });
    expect(r.ok).toBe(false);
    expect(calls).toContain('insert academy_quiz_keys');
    expect(calls).not.toContain('update academy_quizzes');
  });
});

describe('content and access', () => {
  it('outlines a course from the book’s own headings, as drafts', () => {
    const rows9 = A.outline('homeowner');
    expect(rows9.length).toBe(CHAPTERS.slice(7, 9).reduce((n, c) => n + c.lessons.length, 0));
    expect(new Set(rows9.map((r) => r.id)).size).toBe(rows9.length);
    expect(rows9.every((r) => r.status === 'draft')).toBe(true);
  });
  it('removes a file whose record could not be written', async () => {
    const removed = [];
    const client = {
      storage: { from: () => ({ upload: async () => ({ data: {}, error: null }), remove: async (p) => (removed.push(...p), {}) }) },
      from: () => ({ insert: async () => ({ error: { message: 'refused' } }) }),
    };
    expect((await A.addFile(client, 'l1', { name: 'My Talk.MP3' }, { now: 5 })).ok).toBe(false);
    expect(removed).toEqual(['l1/5-My-Talk.MP3']);
    expect((await A.addFile(client, 'l1', { name: 'x.exe' })).ok).toBe(false);
  });
  it('does not give a student what they already hold', async () => {
    const r = await A.grant({}, 'u', 'investor', [{ user_id: 'u', product_id: 'investor', revoked_at: null }]);
    expect(r.message).toMatch(/already/);
  });
});
