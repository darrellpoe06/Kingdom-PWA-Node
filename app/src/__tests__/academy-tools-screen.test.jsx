// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';

const saved = [];
vi.mock('../lib/supabase.js', () => {
  const q = {
    select: () => q,
    eq: () => q,
    maybeSingle: () => q,
    upsert: (row) => (saved.push(row), q),
    then: (f, r) => Promise.resolve({ data: { answers: { arv: '200000', repairs: '30000' } }, error: null }).then(f, r),
  };
  const session = { user: { id: 'u1', email: 'steward@example.org' } };
  return {
    default: {
      from: () => q,
      auth: { getSession: async () => ({ data: { session } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
});
const { default: AcademyApp } = await import('../modules/academy/AcademyApp.jsx');

describe('a tool on the screen', () => {
  it('brings back saved figures, works them out, and saves under the person’s own key', async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    window.history.pushState(null, '', '/academy/tool/seventy');
    window.scrollTo = () => {};
    const el = document.body.appendChild(document.createElement('div'));
    await act(async () => createRoot(el).render(<AcademyApp />));
    for (let i = 0; i < 5; i += 1) await act(async () => new Promise((r) => setTimeout(r, 0)));
    expect(el.textContent).toContain('$110,000');
    await act(async () => [...el.querySelectorAll('button')].find((b) => b.textContent === 'Save my figures').click());
    expect(saved[0]).toMatchObject({ user_id: 'u1', worksheet_key: 'tool:seventy' });
  });
});
