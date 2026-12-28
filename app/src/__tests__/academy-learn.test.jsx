// @vitest-environment jsdom
// The signed-in screens, rendered: a stubbed client answers as the database would.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';

const rows = {
  academy_entitlements: [{ product_id: 'investor', revoked_at: null }],
  academy_lessons: [{ id: 'l1', course_id: 'investor', chapter: 1, title: 'Sample lesson', status: 'published', body: 'First part.\n\nSecond part.' }],
  academy_progress: [],
  academy_media: [],
  academy_notes: [],
};
vi.mock('../lib/supabase.js', () => {
  const table = (name) => {
    let one = false;
    const q = {
      select: () => q,
      eq: () => q,
      order: () => q,
      maybeSingle: () => ((one = true), q),
      then: (f, r) => Promise.resolve({ data: one ? (rows[name][0] ?? null) : rows[name], error: null }).then(f, r),
    };
    return q;
  };
  const session = { user: { id: 'u1', email: 'ada@example.org' } };
  return {
    default: {
      from: table,
      auth: {
        getSession: async () => ({ data: { session } }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      },
    },
  };
});

const { default: AcademyApp } = await import('../modules/academy/AcademyApp.jsx');

async function open(path) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.history.pushState(null, '', path);
  window.scrollTo = () => {};
  const el = document.body.appendChild(document.createElement('div'));
  const root = createRoot(el);
  await act(async () => root.render(<AcademyApp preview={false} holding={<p>holding</p>} />));
  for (let i = 0; i < 5; i += 1) await act(async () => new Promise((r) => setTimeout(r, 0)));
  return el;
}

describe('a signed-in student', () => {
  it('sees only the course they hold, with its lesson', async () => {
    const el = await open('/academy/dashboard');
    expect(el.textContent).toContain('Becoming a Real Estate Investor');
    expect(el.textContent).toContain('Sample lesson');
    expect(el.textContent).not.toContain('Becoming a Homeowner');
  });
  it('reads the lesson in paragraphs', async () => {
    const el = await open('/academy/lesson/l1');
    expect(el.querySelector('h1').textContent).toBe('Sample lesson');
    expect([...el.querySelectorAll('p')].map((p) => p.textContent)).toEqual(expect.arrayContaining(['First part.', 'Second part.']));
    expect(el.textContent).toContain('Mark as complete');
  });
});
