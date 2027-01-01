// @vitest-environment jsdom
// DR-2620: a home says Pending while somebody approved is getting the money together. Never who, how many, or when.
// Darrell 2026-12-31: "show something like pending on, not necessarily a name, of course, just pending".
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ rpc: null }));
vi.mock('../lib/supabase.js', () => {
  const none = {
    select: () => none,
    eq: () => none,
    is: () => none,
    order: () => none,
    in: () => none,
    limit: async () => ({ data: [] }),
    maybeSingle: async () => ({ data: null }),
  };
  const client = { rpc: (...a) => db.rpc(...a), from: () => none, auth: { getSession: async () => ({ data: { session: null } }) } };
  return { default: client, supabase: client, onAuthChange: () => () => {}, phoneLoginEmail: (x) => x, normalizePhone: (x) => x };
});

import { loadPublicVacancies } from '../modules/properties/cloud.js';
import { vacancyUnits } from '../modules/properties/vacancy-unit.js';
import { VacancyCard } from '../modules/properties/Storefront.jsx';
import { heroSlides } from '../modules/properties/hero-slides.js';
import WaitingList from '../modules/properties/WaitingList.jsx';
import { PENDING_LINE, THE_RULE } from '../modules/properties/waiting-list.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = '';
});
const draw = async (el) => {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  await act(async () => root.render(el));
  await act(async () => new Promise((r) => setTimeout(r, 0)));
};
const byId = (id) => document.querySelector(`[data-testid="${id}"]`);

const HOMES = [
  { id: 'h1', label: 'Practice House', city: 'Champaign', state: 'IL', rent: 900, offering: 'long-term' },
  { id: 'h2', label: 'Second House', city: 'Champaign', state: 'IL', rent: 800, offering: 'long-term' },
  { id: 'h3', label: 'Night House', city: 'Champaign', state: 'IL', nightly_rate: 90, offering: 'short-term' },
];
const answers = (more) => {
  db.rpc = vi.fn(async (fn) => (fn === 'public_vacancies' ? { data: HOMES } : (more[fn] ?? { data: [] })));
};
const read = async () => vacancyUnits((await loadPublicVacancies()).vacancies);

describe('which homes are pending', () => {
  it('the one the database names, and no other; a stay by the night never is', async () => {
    answers({ public_pending_homes: { data: [{ id: 'h1' }, { id: 'h3' }] } });
    expect((await read()).map((u) => u.pending)).toEqual([true, false, false]);
  });
  it('the homes still show when that answer does not come', async () => {
    answers({ public_pending_homes: { error: { message: 'could not find the function' } } });
    expect((await read()).map((u) => [u.label, u.pending])).toEqual([
      ['Practice House', false],
      ['Second House', false],
      ['Night House', false],
    ]);
    db.rpc = vi.fn((fn) => (fn === 'public_vacancies' ? Promise.resolve({ data: HOMES }) : Promise.reject(new Error('away'))));
    expect(await read()).toHaveLength(3);
  });
  it('and the family’s own words for a home are kept beside it', async () => {
    answers({ public_pending_homes: { data: [{ id: 'h1' }] }, public_listing_lines: { data: [{ id: 'h1', lines: [{ id: 'rent' }] }] } });
    expect((await read())[0]).toMatchObject({ pending: true, lines: [{ id: 'rent' }] });
  });
});

describe('what somebody looking for a home sees', () => {
  it('Pending on the picture, why in plain words, and Apply still there', async () => {
    answers({ public_pending_homes: { data: [{ id: 'h1' }] } });
    const [one, two] = await read();
    const apply = vi.fn();
    await draw(
      <ul>
        <VacancyCard unit={one} photos={[]} onApply={apply} />
        <VacancyCard unit={two} photos={[]} onApply={apply} />
      </ul>
    );
    expect(document.querySelectorAll('[data-testid="vacancy-pending"]')).toHaveLength(1);
    expect(byId('vacancy-card-h1').textContent).toContain(PENDING_LINE);
    expect(byId('vacancy-card-h2').textContent).not.toMatch(/pending/i);
    await act(async () => byId('vacancy-card-h1').querySelector('[data-testid="vacancy-apply"]').click());
    expect(apply).toHaveBeenCalledWith('h1');
  });
  it('says the same rule everybody is told, and no name, number or day', () => {
    expect(PENDING_LINE).toContain(THE_RULE);
    expect(PENDING_LINE).toContain('You can still apply.');
    expect(PENDING_LINE).not.toMatch(/\d/);
  });
  it('the big picture at the top says it too', async () => {
    answers({ public_pending_homes: { data: [{ id: 'h1' }] } });
    const slides = heroSlides(await read(), { h1: [{ id: 'p' }], h2: [{ id: 'q' }] });
    expect(slides.map((s) => s.title)).toEqual(['Practice House · Pending', 'Second House']);
  });
});

describe('what the landlord is told', () => {
  const app = (id, more) => ({ id, applicant_name: id, rental_id: 'h1', status: 'waitlisted', created_at: '2026-12-29T12:00:00Z', answers: {}, ...more });
  const rental = { id: 'h1', slug: 'h1', display_name: 'Practice House', address: '1 Practice Way', status: 'vacant' };
  it('that the home shows Pending, until it has gone to somebody', async () => {
    await draw(<WaitingList applications={[app('Ada')]} rentals={[rental]} />);
    expect(byId('waiting-pending-h1').textContent).toMatch(/see Pending on it. They never see who/);
    act(() => root.unmount());
    await draw(<WaitingList applications={[app('Ada'), app('Bea', { status: 'approved', decided_at: '2026-12-30T12:00:00Z' })]} rentals={[rental]} />);
    expect(byId('waiting-pending-h1')).toBe(null);
  });
});
