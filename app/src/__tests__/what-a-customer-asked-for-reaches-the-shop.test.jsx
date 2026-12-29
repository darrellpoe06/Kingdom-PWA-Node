// DR-2509: a request sent from the shop's app is on the shop's board, and a form starts with what we already hold.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, createElement, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { arrivalLanding, arrivalNotification, arrivalsAtDoor, claimArrivals, shopArrivals } from '../lib/arrivals.js';

const db = vi.hoisted(() => ({ rows: [], fail: false, refuse: false, moved: [], orders: [], session: null, ways: { phones: [], email: '' } }));
vi.mock('../lib/supabase.js', () => {
  const supabase = {
    from: () => ({
      select: () => ({
        eq: () => ({ eq: () => ({ in: () => ({ order: async () => (db.fail ? { data: null, error: {} } : { data: db.rows, error: null }) }) }) }),
      }),
      update: (patch) => ({
        eq: (_, id) => ({
          select: async () => {
            if (db.refuse) return { data: [], error: null };
            db.moved.push([id, patch.stage, patch.history.length]);
            db.rows = db.rows.filter((r) => r.id !== id);
            return { data: [{ id }], error: null };
          },
        }),
      }),
    }),
    rpc: async (name) => (name === 'my_ways_in' ? { data: db.ways, error: null } : { data: [{ customer_user_id: 'c1', name: 'Tia Cole' }], error: null }),
  };
  return { default: supabase, supabase, readPersistedSession: () => db.session };
});
vi.mock('../lib/use-moore-orders.js', () => ({ addOrder: async (o) => db.orders.push(o) }));
const { default: ShopRequests } = await import('../components/ShopRequests.jsx');
const { customerNames } = await import('../lib/shop-requests.js');
const { cellWords, useWhatWeHave } = await import('../lib/what-we-have.js');

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box, root;
const settle = () =>
  act(async () => {
    for (let i = 0; i < 12; i += 1) await Promise.resolve();
  });
const show = async (el) => {
  box = document.body.appendChild(document.createElement('div'));
  await act(async () => {
    root = createRoot(box);
    root.render(el);
  });
  await settle();
};
const press = async (words) => {
  await act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent === words).click());
  await settle();
};
beforeEach(() => {
  Object.assign(db, { fail: false, refuse: false, moved: [], orders: [], session: null });
  db.rows = [
    { id: 'l1', name: 'Tia Cole', contact_value: 'tia@practice.test', notes: 'A blue dress', stage: 'new', created_at: '2026-12-28T18:00:00Z', history: [{}] },
  ];
});
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  if (box) box.remove();
  root = null;
  box = null;
});

it('shows who asked and their own words, and starts the order from them', async () => {
  await show(createElement(ShopRequests));
  expect(box.textContent).toMatch(/Asked for from your app: 1/);
  expect(box.textContent).toMatch(/A blue dress/);
  await press('Start the order');
  expect(db.moved).toEqual([['l1', 'booked', 2]]);
  expect(db.orders).toEqual([{ customerName: 'Tia Cole', contactValue: 'tia@practice.test', channel: 'other', description: 'A blue dress' }]);
});
it('a request the database will not move makes no order, and says so', async () => {
  db.refuse = true;
  await show(createElement(ShopRequests));
  await press('Start the order');
  expect(db.orders).toEqual([]);
  expect(box.textContent).toMatch(/Nothing changed/);
});
it('a list that cannot be read says so', async () => {
  db.fail = true;
  await show(createElement(ShopRequests));
  expect(box.textContent).toMatch(/could not be read/);
});
it('the shop reads a customer by name', async () => {
  expect(await customerNames('moore-divahs')).toEqual({ c1: 'Tia Cole' });
});

function Form({ start = '' }) {
  const [f, setF] = useState({ who: start, cell: '', mail: '' });
  useWhatWeHave(setF, { name: 'who', cell: 'cell', email: 'mail' });
  return createElement('p', null, `${f.who}|${f.cell}|${f.mail}`);
}
it('a form starts with the name, cell and email of the person signed in', async () => {
  db.session = { user: { email: '12175550161@phone.poetech.us', user_metadata: { name: 'Ida Reed' } } };
  db.ways = { phones: ['12175550161'], email: 'ida@practice.test' };
  await show(createElement(Form));
  expect(box.textContent).toBe('Ida Reed|(217) 555-0161|ida@practice.test');
});
it('never writes over what is typed, and leaves a signed-out person alone', async () => {
  db.session = { user: { email: 'ida@practice.test', user_metadata: { name: 'Ida Reed' } } };
  await show(createElement(Form, { start: 'Somebody Else' }));
  expect(box.textContent).toMatch(/^Somebody Else/);
  expect(cellWords('123')).toBe('');
});

it('the shop is told, one line for requests and one for messages, in its own app and PoeTech only (DR-2514)', () => {
  const items = shopArrivals({
    requests: [
      { stage: 'new', name: 'Tia Cole', created_at: '2026-12-28T18:00:00Z' },
      { stage: 'new', name: 'Bea Lyon', created_at: '2026-12-29T18:00:00Z' },
      { stage: 'contacted', name: 'Old One', created_at: '2026-12-29T19:00:00Z' },
    ],
    threads: [{ unansweredFromCustomer: true, name: 'Tia Cole', lastAt: '2026-12-28T19:00:00Z' }, { unansweredFromCustomer: false, lastAt: '2026-12-29T19:00:00Z' }],
  });
  expect(items.map((i) => i.title)).toEqual(['2 customers asked for something to be made', 'A customer wrote to the shop']);
  expect(items[0].detail).toMatch(/^Bea Lyon is the newest/);
  expect(JSON.stringify(items.map(arrivalNotification))).not.toMatch(/Tia|Bea/);
  expect(arrivalLanding({ pathname: '/moore/app/', item: items[0] })).toBe('/moore/app/');
  const at = (pathname) => arrivalsAtDoor(items, { pathname }).here.length;
  expect([at('/moore/app/'), at('/poetech-app/'), at('/lovecorner/app/'), at('/tlc/app/'), at('/properties/app/')]).toEqual([2, 2, 0, 0, 0]);
  expect(shopArrivals()).toEqual([]);
});

it('a parent is told that somebody opened the invite, in PoeTech only, and lands on the approval (DR-2515)', () => {
  const [one, ...more] = claimArrivals([{ invite_id: 'i1', email: 'joel@practice.test', claimed_at: '2026-12-29T15:00:00Z' }, { invite_id: 'i2', email: 'x@practice.test' }]);
  expect(more).toEqual([]);
  expect(one).toMatchObject({ id: 'claim-new:i1', waiting: true });
  expect(JSON.stringify(arrivalNotification(one))).not.toMatch(/joel/);
  expect(arrivalLanding({ pathname: '/lovecorner/app/', item: one })).toBe('/poetech-app/?view=admin&open=invites');
  const at = (pathname) => arrivalsAtDoor([one], { pathname }).here.length;
  expect([at('/poetech-app/'), at('/moore/app/'), at('/lovecorner/app/'), at('/properties/app/')]).toEqual([1, 0, 0, 0]);
});
