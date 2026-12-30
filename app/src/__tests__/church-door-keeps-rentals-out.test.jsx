// @vitest-environment jsdom
// The church door never lists rental business (DR-2329).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import ArrivalsBell from '../components/ArrivalsBell.jsx';
import { applicationArrivals, arrivalNotification, arrivalsAtDoor, ARRIVALS_EVENT } from '../lib/arrivals.js';
import { startArrivalsWatch } from '../lib/arrivals-watch.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const [app] = applicationArrivals([{ id: 'a1', status: 'submitted', applicant_name: 'Ann Lee', created_at: '2026-12-24T10:00:00Z' }]);
const service = { kind: 'service-new', id: 's1', title: 'New service to watch' };
const message = { kind: 'message', id: 'm', count: 2 };
const all = [app, service, message];
const kinds = (pathname) => arrivalsAtDoor(all, { pathname }).here.map((i) => i.kind);

it('each door lists its own business', () => {
  expect(kinds('/lovecorner/app/')).toEqual(['service-new', 'message']);
  expect(kinds('/tlc/app/')).toEqual(['service-new', 'message']);
  expect(kinds('/properties/app/')).toEqual(['application-new', 'message']);
  expect(kinds('/poetech-app/')).toEqual(['application-new', 'service-new', 'message']);
  expect(arrivalsAtDoor(all, { pathname: '/lovecorner/app/' }).rentals).toBe(1);
});

it('a lock screen never carries an applicant’s name', () => {
  expect(JSON.stringify(arrivalNotification(app))).not.toContain('Ann');
});

it('a landlord in the church app reads a count and no name; everybody else reads nothing', async () => {
  const el = document.body.appendChild(document.createElement('div'));
  const root = createRoot(el);
  await act(async () => root.render(<ArrivalsBell />));
  const tell = (d) =>
    act(async () => {
      window.dispatchEvent(new CustomEvent(ARRIVALS_EVENT, { detail: d }));
    });
  await tell({ count: 1, items: [service], rentals: 1, all });
  await act(async () => el.querySelector('[data-testid=arrivals-bell]').click());
  expect(document.body.textContent).toContain('Poe Properties has 1 waiting for you');
  expect(document.body.textContent).not.toContain('Ann Lee');
  await tell({ count: 1, items: [service], rentals: 0, all: [service] });
  expect(document.body.textContent).not.toContain('Poe Properties');
  await act(async () => root.unmount());
});

it('the watcher itself counts for the door it runs in', async () => {
  window.history.replaceState({}, '', '/lovecorner/app/');
  const none = async () => async () => ({ ok: false });
  const query = {
    select: () => query,
    order: () => query,
    eq: () => query,
    in: () => Promise.resolve({ data: [] }),
    then: (f) => Promise.resolve({ data: [] }).then(f),
  };
  const channel = { on: () => channel, subscribe: () => channel };
  const stop = startArrivalsWatch(window, {
    supabase: { from: () => query, channel: () => channel, removeChannel: () => {} },
    onAuthChange: (f) => {
      f({ user: { id: 'u1' } });
      return () => {};
    },
    loaders: {
      lessons: none,
      queue: none,
      feedback: none,
      jobs: none,
      tenantForms: none,
      graceHelp: async () => async () => null,
      catalog: async () => () => [],
      services: async () => async () => null,
      homes: async () => ({}),
      applications: async () => async () => ({ ok: true, applications: [{ id: 'a1', status: 'submitted', applicant_name: 'Ann Lee' }] }),
    },
  });
  await vi.waitFor(() => expect(window.__ptArrivals?.rentals).toBe(1));
  expect(window.__ptArrivals.count).toBe(0);
  expect(window.__ptArrivals.items).toEqual([]);
  stop();
});
