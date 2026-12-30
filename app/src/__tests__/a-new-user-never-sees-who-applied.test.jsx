// A new user never sees who applied for a home (DR-2504).
// Darrell, 2026-12-28, in reviewer mode "as a new user", with an applicant's name and the
// home on the screen: "Everyone should not be able to see that we have a tenant that's
// asking to be a tenant." The watcher here is the real one, given every kind of private row.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { startArrivalsWatch, strangerLoaders } from '../lib/arrivals-watch.js';
import { REVIEWER_MODE_KEY } from '../lib/reviewer-lens.js';
import RentalsWaiting from '../components/RentalsWaiting.jsx';
import ArrivalsBell from '../components/ArrivalsBell.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const APPLIED = { id: 'a1', applicant_name: 'Ada Sample', status: 'submitted', created_at: '2026-12-23T20:00:00Z', rental_id: 'h1' };
let reads;
let stop;
let root;
const client = {
  rpc: async () => ({ data: null, error: null }),
  channel: () => ({
    on() {
      return this;
    },
    subscribe() {
      return this;
    },
  }),
  removeChannel: () => {},
};
const priv = (name, answer) => async () => async () => {
  reads.push(name);
  return answer;
};
const start = async () => {
  stop = startArrivalsWatch(window, {
    supabase: client,
    onAuthChange: (cb) => {
      cb({ user: { id: 'landlord' } });
      return () => {};
    },
    loaders: {
      catalog: async () => () => [],
      services: async () => async () => null,
      applications: priv('applications', { ok: true, applications: [APPLIED] }),
      homes: async () => {
        reads.push('homes');
        return { h1: '1 Oak' };
      },
      tenantForms: priv('tenantForms', { ok: true, requests: [{ id: 't1', status: 'pending', first_name: 'Bo', requested_by: 'other' }] }),
      jobs: priv('jobs', { ok: true, jobs: [] }),
      lessons: priv('lessons', { ok: true, items: [], owner: true }),
      queue: priv('queue', { ok: true, rows: [] }),
      feedback: priv('feedback', { ok: true, items: [] }),
      graceHelp: priv('graceHelp', null),
    },
  });
  await vi.waitFor(() => expect(window.__ptArrivals?.uid).toBe('landlord'));
  await act(
    async () =>
      new Promise((go) => {
        setTimeout(go, 50);
      })
  );
};
const show = async (el) => {
  const box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(el));
  return box;
};

beforeEach(() => {
  reads = [];
  window.localStorage.clear();
  delete window.__ptArrivals;
  window.history.replaceState({}, '', '/poetech-app/');
});
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  if (stop) stop();
  document.body.innerHTML = '';
  window.localStorage.clear();
  window.history.replaceState({}, '', '/');
});

describe('who applied for a home', () => {
  it('is shown to the landlord, so nothing that worked is lost', async () => {
    await start();
    expect((await show(createElement(RentalsWaiting))).textContent).toMatch(/2 rental forms|Ada Sample/);
    expect(reads).toContain('applications');
  });
  it('as a new user: no private row is even read, and no name is held on the page', async () => {
    window.localStorage.setItem(REVIEWER_MODE_KEY, 'stranger');
    await start();
    expect(reads).toEqual([]);
    expect(JSON.stringify(window.__ptArrivals)).not.toMatch(/Ada|Oak|Bo/);
    expect((await show(createElement(RentalsWaiting))).textContent).toBe('');
    act(() => root.unmount());
    expect((await show(createElement(ArrivalsBell))).textContent).not.toMatch(/Ada|Oak|Poe Properties has/);
  });
  it('as a new user: the bar stays shut even if the feed ever holds a name', async () => {
    window.localStorage.setItem(REVIEWER_MODE_KEY, 'stranger');
    window.__ptArrivals = { all: [{ id: 'x', kind: 'application-new', waiting: true, who: 'Ada Sample', at: APPLIED.created_at }] };
    expect((await show(createElement(RentalsWaiting))).textContent).toBe('');
  });
  it('a loader added later is hidden until it is named public', async () => {
    const out = strangerLoaders({ catalog: 'c', services: 's', somethingNew: async () => async () => ['private'] });
    expect([out.catalog, out.services]).toEqual(['c', 's']);
    expect(await (await out.somethingNew())()).toBe(null);
  });
});
