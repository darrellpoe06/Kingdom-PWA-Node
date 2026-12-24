// @vitest-environment jsdom
// DR-2274. Darrell, 2026-12-23: "We should be able to see who applied and who got
// the place.. and their history". Made-up people and homes throughout.
import { describe, it, expect, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { outcomeOf, peopleLine, peopleOfHome, tenantsOnRecord } from '../modules/properties/place-people.js';
import PlacePeople from '../modules/properties/PlacePeople.jsx';
import ApplicationsTab from '../modules/properties/ApplicationsTab.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const HOMES = [
  { id: 'h1', slug: 'oak', instance_id: 'i', display_name: '1 Oak', status: 'paying' },
  { id: 'h2', slug: 'elm', instance_id: 'i', display_name: '2 Elm', status: 'paying' },
  { id: 'h3', slug: 'ash', instance_id: 'i', display_name: '3 Ash', status: 'paying', listed_at: '2026-12-01' },
  { id: 'h4', slug: 'own', instance_id: 'i', display_name: 'Our Home', status: 'owner-occupied' },
];
const TEN = [
  { id: 't1', rental_ref: 'oak', instance_id: 'i', tenant_name: 'Ada Sample', tenant_phone: '217-555-0101', lease_start: '2026-02-01', status: 'active' },
  { id: 't0', rental_ref: 'oak', instance_id: 'i', tenant_name: 'Ben Before', lease_start: '2024-01-01', lease_end: '2026-01-15', status: 'ended' },
  { id: 't2', rental_ref: 'elm', instance_id: 'i', tenant_name: 'Cal Elsewhere', status: 'active' },
  { id: 't3', rental_ref: 'ash', instance_id: 'i', tenant_name: '', status: 'pending' },
];
const app = (id, name, home, x = {}) => ({
  id,
  applicant_name: name,
  rental_id: home,
  status: 'submitted',
  created_at: '2026-01-10T18:00:00Z',
  answers: { 'old.question': `kept for ${id}` },
  ...x,
});
const APPS = [
  app('a1', 'Ada Sample', 'h1', { applicant_phone: '(217) 555-0101', imported_from: 'past-form' }),
  app('a2', 'Ben Before', 'h1', { created_at: '2023-12-01T18:00:00Z', imported_from: 'past-form' }),
  app('a3', 'Cal Elsewhere', 'h1'),
  app('a4', 'Dee Declined', 'h1', { status: 'declined', decision_reason: 'Income below the posted figure' }),
  app('a5', 'Eli Approved', 'h3', { status: 'approved' }),
  app('a6', 'Ada Sample', 'h3', { applicant_phone: '217-555-0999' }),
  app('a7', 'Flo Past', 'h1', { imported_from: 'past-form' }),
];
const everyone = tenantsOnRecord(HOMES, TEN);
const came = (id) =>
  outcomeOf(
    APPS.find((a) => a.id === id),
    everyone
  ).words;

describe('what came of each application', () => {
  it('says who got the place, who moved out, and who lives in another home', () => {
    expect(came('a1')).toBe('Got the place, lives here now');
    expect(came('a2')).toBe('Got the place, has moved out');
    expect(came('a3')).toBe('Lives at 2 Elm now');
    expect(came('a4')).toBe('Declined');
  });
  it('an approval is not a tenancy, and an old application is not called declined', () => {
    expect(outcomeOf(APPS[4], everyone)).toMatchObject({ got: false, words: 'Approved' });
    expect(came('a7')).toBe('No tenancy on record');
  });
  it('two people with one name and two phones are two people', () => {
    expect(outcomeOf(APPS[5], everyone).got).toBe(false);
  });
  it('an unnamed unit file is nobody', () => {
    expect(everyone.some((t) => t.home === 'h3')).toBe(false);
  });
});

describe('a home and its people', () => {
  it('holds who is there, who was, and everyone who applied', () => {
    const p = peopleOfHome({ rental: HOMES[0], rentals: HOMES, tenancies: [...TEN, ...TEN], applications: APPS });
    expect(p.now.map((t) => [t.name, t.application.id])).toEqual([['Ada Sample', 'a1']]);
    expect(p.before.map((t) => t.name)).toEqual(['Ben Before']);
    expect(p.applicants.map((a) => a.app.id)).toHaveLength(5);
    expect(peopleLine(p)).toBe('Ada Sample · 5 people applied, 2 got it · 1 tenant before');
  });
  it('a paying home with nobody named says so', () => {
    expect(peopleLine(peopleOfHome({ rental: HOMES[2], rentals: HOMES }), { rented: true })).toMatch(/tenant not written down yet/);
  });
});

let root;
const show = async (el) => {
  const box = document.createElement('div');
  document.body.appendChild(box);
  root = createRoot(box);
  await act(async () => root.render(el));
  await act(async () => {});
  return box;
};
afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = '';
});

describe('on the screen', () => {
  const place = (x) =>
    createElement(PlacePeople, { rental: HOMES[0], rentals: HOMES, tenancies: TEN, owner: true, load: async () => ({ ok: true, applications: APPS }), ...x });
  it('the home shows them, and the application opens where it is', async () => {
    const box = await show(place());
    expect(box.textContent).toMatch(/Lives here now.*Ada Sample.*Lived here before.*Ben Before.*Who applied \(5\)/s);
    expect(box.textContent).not.toMatch(/kept for a1/);
    await act(async () => box.querySelector('[data-testid="applied-a1"] button').click());
    expect(box.textContent).toMatch(/kept for a1/);
  });
  it('a failed read is said, and a helper who may not read them is never told nobody applied', async () => {
    const bad = await show(place({ load: async () => ({ ok: false }) }));
    expect(bad.textContent).toMatch(/could not be read/);
    expect(bad.textContent).not.toMatch(/No application/);
    act(() => root.unmount());
    const helper = await show(place({ owner: false, load: async () => ({ ok: true, applications: [] }) }));
    expect(helper.textContent).not.toMatch(/No application/);
  });
  it('the family’s own home has no applicants to show', async () => {
    expect((await show(place({ rental: HOMES[3] }))).textContent).toBe('');
  });
  it('Applications says who got the place, and lists every home', async () => {
    const io = { loadApplications: async () => ({ ok: true, applications: APPS }), patchApplication: async () => ({ ok: true }) };
    const box = await show(createElement(ApplicationsTab, { rentals: HOMES, tenancies: TEN, io }));
    expect(box.querySelector('[data-testid="application-came-a1"]').textContent).toBe('Got the place, lives here now');
    const homes = box.querySelector('[data-testid="every-homes-people"]').textContent;
    expect(homes).toMatch(/1 Oak/);
    expect(homes).not.toMatch(/Our Home/);
  });
  it('is on both of a home’s history pages, for the landlord’s side only', () => {
    const src = readFileSync(join(__dirname, '../modules/properties/PropertiesApp.jsx'), 'utf8');
    expect(src.match(/\{homePeople\}/g)).toHaveLength(2);
    expect(src).toMatch(/homePeople = \(role === 'owner' \|\| role === 'manager'\)/);
  });
});
