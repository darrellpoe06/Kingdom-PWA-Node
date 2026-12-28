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
  academy_certificates: [],
  academy_quizzes: [{ id: 'q1', title: 'Check yourself', pass_pct: 70 }],
  academy_quiz_questions: [{ id: 'n1', prompt: 'Sample question?', choices: ['Yes', 'No'] }],
};
const asked = [];
const rpc = {
  academy_submit_quiz: { score: 100, passed: true, passPct: 70 },
  academy_verify_certificate: {
    holderName: 'Ada',
    courseTitle: 'Becoming a Real Estate Investor',
    issuedBy: 'Poe Properties Academy',
    issuedAt: '2026-12-28T18:00:00Z',
    revoked: false,
  },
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
      rpc: async (name, args) => (asked.push([name, args]), { data: rpc[name], error: null }),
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
  it('takes a quiz and sends only the choices for grading', async () => {
    const el = await open('/academy/lesson/l1');
    const submit = [...el.querySelectorAll('button')].find((b) => b.textContent === 'Submit answers');
    expect(submit.disabled).toBe(true);
    await act(async () => el.querySelector('input[type="radio"]').click());
    await act(async () => submit.click());
    expect(asked.at(-1)).toEqual(['academy_submit_quiz', { p_quiz: 'q1', p_answers: { n1: 0 } }]);
    expect(el.textContent).toContain('You scored 100%. Passed.');
  });
  it('shows a certificate to whoever holds the code, with what it is not', async () => {
    const el = await open('/academy/verify/ABC');
    expect(el.textContent).toContain('Ada');
    expect(el.textContent).toContain('December 28, 2026');
    expect(el.textContent).toContain('not an academic credential');
  });
});
