import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';

const who = vi.hoisted(() => ({ email: '' }));
vi.mock('../lib/supabase.js', () => ({
  default: { auth: { getSession: async () => ({ data: { session: who.email ? { user: { email: who.email } } : null } }) } },
}));
import AcademyLink from '../modules/properties/AcademyLink.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

async function draw(email) {
  who.email = email;
  const el = document.createElement('div');
  const root = createRoot(el);
  await act(async () => root.render(<AcademyLink />));
  const html = el.innerHTML;
  const href = el.querySelector('a')?.getAttribute('href');
  await act(async () => root.unmount());
  return { html, href };
}

describe('the landlord screen has a way into the Academy', () => {
  it('shows a steward a link to /academy/', async () => {
    expect((await draw('darrellpoe06@gmail.com')).href).toBe('/academy/');
  });
  it.each(['tenant@example.org', ''])('shows nobody else (%s)', async (email) => {
    expect((await draw(email)).html).toBe('');
  });
});
