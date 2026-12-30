// @vitest-environment jsdom
// A manager sees the history of a past application and cannot open it (DR-2324).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import ApplicationsTab from '../modules/properties/ApplicationsTab.jsx';
import PastApplicationDoor, { GivePastApplications, WhoOpened } from '../modules/properties/PastApplicationDoor.jsx';
import { HomePeople } from '../modules/properties/PlacePeople.jsx';
import { loadApplications } from '../modules/properties/applications-cloud.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const HOME = { id: 'r1', slug: 'one', instance_id: 'i', address: '1 Main', display_name: '1 Main', status: 'paying' };
const LIVES = [{ id: 't1', instance_id: 'i', rental_ref: 'one', status: 'active', tenant_name: 'Ann Lee', tenant_phone: '217-555-0100' }];
const past = (id, more) => ({
  id,
  instance_id: 'i',
  rental_id: 'r1',
  applicant_name: 'Ann Lee',
  status: 'submitted',
  imported_from: 'past-form',
  created_at: '2025-05-01T15:00:00Z',
  same_phone: [],
  other_phone: [],
  ...more,
});
const db = (rows, history) => {
  const q = { select: () => q, order: () => q, limit: async () => ({ data: rows, error: null }) };
  return { from: () => q, rpc: async () => history };
};
let root;
const show = async (el) => {
  const host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(el));
  return host;
};
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = '';
});

it('the history comes in beside what a manager may open, and never twice', async () => {
  const again = past('p1', { answers: { 'income.employer': 'Acme' } });
  const r = await loadApplications(db([again], { data: [past('p1'), past('p2')], error: null }));
  expect(r.applications.map((a) => [a.id, Boolean(a.closed)])).toEqual([
    ['p1', false],
    ['p2', true],
  ]);
});
it('a list that could not be read says so; an older database simply has none', async () => {
  expect((await loadApplications(db([], { data: null, error: { code: '57014', message: 'slow' } }))).ok).toBe(false);
  expect(await loadApplications(db([], { data: null, error: { code: 'PGRST202' } }))).toMatchObject({ ok: true, applications: [] });
});
it('a manager is told who got the place, and whose it is to open', async () => {
  const rows = [past('p1', { closed: true, answers: {}, same_phone: ['t1'] }), past('p2', { closed: true, answers: {}, other_phone: ['t1'] })];
  const el = await show(<ApplicationsTab rentals={[HOME]} tenancies={LIVES} io={{ loadApplications: async () => ({ ok: true, applications: rows }) }} />);
  expect(el.querySelector('[data-testid="application-came-p1"]').textContent).toBe('Got the place, lives here now');
  expect(el.querySelector('[data-testid="application-came-p2"]')).toBeNull();
  await act(async () => el.querySelector('[data-testid="application-open-p1"]').click());
  expect(el.querySelector('[data-testid="application-closed-p1"]').textContent).toMatch(/landlord can open it/);
  expect(el.querySelector('[data-testid="application-detail-p1"]')).toBeNull();
  expect(el.textContent).not.toMatch(/No phone given|Approve/);
});
it('the same on the home itself', async () => {
  const el = await show(
    <HomePeople rental={HOME} rentals={[HOME]} tenancies={LIVES} applications={[past('p1', { closed: true, answers: {}, same_phone: ['t1'] })]} />
  );
  expect(el.textContent).toMatch(/Got the place, lives here now/);
  expect(el.textContent).not.toMatch(/Read the application/);
});

it('when that person applies again it opens with one press, and the press is asked of the database', async () => {
  const asked = [];
  const openPast = async (id) => {
    asked.push(id);
    return { ok: true, data: [past(id, { applicant_phone: '217-555-0100', answers: { 'income.employer': 'Acme' } })] };
  };
  const el = await show(<PastApplicationDoor app={past('p1', { closed: true, opens: 'applied-again' })} ops={{ openPast }} />);
  expect(el.textContent).toMatch(/because they applied again\. The landlord sees that you opened it/);
  expect(el.textContent).not.toMatch(/Acme/);
  await act(async () => el.querySelector('button').click());
  expect(asked).toEqual(['p1']);
  expect(el.textContent).toMatch(/Acme/);
});
it('one that closed again in the meantime says so and shows nothing', async () => {
  const el = await show(
    <PastApplicationDoor
      app={past('p1', { closed: true, opens: 'given' })}
      ops={{ openPast: async () => ({ ok: false, reason: 'that application is the landlord\u2019s to open' }) }}
    />
  );
  await act(async () => el.querySelector('button').click());
  expect(el.querySelector('[role="alert"]').textContent).toMatch(/Not opened/);
});
it('the landlord gives it by name, takes it back, and reads who opened what', async () => {
  const said = [];
  const ops = { whoHasPast: async () => ({ ok: true, data: [] }), givePast: async (i, p, yes) => (said.push([i, p, yes]), { ok: true }) };
  let el = await show(<GivePastApplications person={{ id: 'm1', name: 'Mo' }} instanceId="i" ops={ops} />);
  const box = el.querySelector('input');
  expect(box.checked).toBe(false);
  await act(async () => box.click());
  expect(el.querySelector('[role="status"]').textContent).toMatch(/Mo can open every past application until you take it back/);
  await act(async () => box.click());
  expect(said).toEqual([
    ['i', 'm1', true],
    ['i', 'm1', false],
  ]);
  act(() => root.unmount());
  el = await show(
    <WhoOpened applicationId="p1" ops={{ whoOpened: async () => ({ ok: true, data: [{ by_name: 'Mo', reason: 'given', at: '2026-12-24T20:00:00Z' }] }) }} />
  );
  expect(el.textContent).toMatch(/Mo, .*because the landlord gave them every past application/);
});
