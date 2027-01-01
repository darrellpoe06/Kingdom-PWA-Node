// Nobody is left not knowing (DR-2609): a time called off, a driver who is already somewhere else, and when a pickup is. All made up.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ calls: [], else: [], saved: [] }));
vi.mock('../lib/supabase.js', () => {
  const supabase = {
    auth: {
      getSession: async () => ({ data: { session: { user: { id: 'me' } } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
    from: () => ({}),
    storage: { from: () => ({}) },
    rpc: async (fn, args) => (db.calls.push([fn, args]), { data: fn === 'serving_elsewhere' ? db.else : fn === 'shift_drop' ? 2 : true, error: null }),
  };
  return { default: supabase, supabase, onAuthChange: () => () => {} };
});
vi.mock('../lib/church-instance.js', () => ({ churchInstanceId: async () => 'church', churchInstanceResolve: async () => ({ ok: true, value: 'church' }) }));
vi.mock('../lib/bus-ministry-sync.js', async (real) => ({ ...(await real()), saveScheduleRow: async (r) => (db.saved.push(r), { saved: true }) }));
import { SchedulePanel } from '../components/BusMinistry.jsx';
import BeingGiven from '../components/clothes/BeingGiven.jsx';
import { planWords, setMeet } from '../lib/clothes-giving.js';
import { dropTime, whereElse } from '../lib/serving.js';
import { messageWords } from '../../functions/api/rental-alert.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let el;
let root;
let rang;
beforeEach(() => {
  rang = [];
  Object.assign(db, { calls: [], else: [], saved: [] });
  vi.stubGlobal('fetch', async (u, i) => (rang.push(JSON.parse(i.body)), new Response('{}')));
  el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
});
afterEach(async () => {
  await act(async () => root.unmount());
  el.remove();
  vi.unstubAllGlobals();
});
const button = (re) => [...el.querySelectorAll('button')].find((b) => re.test(b.textContent));
const press = (b) => act(async () => b.click());
const set = (input, value) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value').set.call(input, value);
    input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
const HIT = { ministry: 'security', starts_at: '2027-01-10T16:00:00Z', ends_at: '2027-01-10T18:00:00Z' };

describe('the bus', () => {
  const draw = () =>
    act(async () =>
      root.render(
        <SchedulePanel
          slots={null}
          schedule={[]}
          routes={[{ id: 'r1', name: 'North' }]}
          vans={[]}
          drivers={[{ id: 'd1', displayName: 'Pat Example', userId: 'u1' }]}
          canEdit
          reportSkip={() => {}}
        />
      )
    );
  const pick = () =>
    set(
      [...el.querySelectorAll('select')].find((s) => /Pat Example/.test(s.textContent)),
      'd1'
    );
  it('says where a driver already is before they are put on, and the coordinator may still do it', async () => {
    db.else = [HIT];
    await draw();
    await pick();
    expect(el.querySelector('[role=alert]').textContent).toContain('Pat Example is already on Security, 10:00 AM to 12:00 PM.');
    expect(db.saved).toEqual([]);
    await press(button(/on it anyway/));
    expect(db.saved).toMatchObject([{ driverId: 'd1', routeName: 'North' }]);
  });
  it('puts on a driver who is free with nothing asked', async () => {
    await draw();
    await pick();
    expect(el.querySelector('[role=alert]')).toBeNull();
    expect(db.saved).toHaveLength(1);
  });
});

describe('who is told', () => {
  it('whoever was on a time hears that it is called off', async () => {
    expect(await dropTime('s1', true)).toBe(true);
    await new Promise((r) => setTimeout(r, 0));
    expect(rang).toEqual([{ kind: 'serve', key: 's1' }]);
    expect(messageWords({ side: 'serveoff' }).title).toContain('called off');
  });
  it('a day away is said, and never why', () => {
    expect(whereElse([HIT, { ministry: 'choir', away: true }], () => 'Security')).toBe('on Security, 10:00 AM to 12:00 PM; and away that day');
  });
});

describe('a pickup', () => {
  const gift = {
    id: 'g1',
    name: 'Mia Example',
    what: 'Boots',
    who_for: 'boys',
    how_many: 1,
    how: 'picked_up',
    status: 'offered',
    offered_at: '2026-12-31T18:00:00Z',
    pictures: [],
  };
  it('has a day and a time, and the giver is told and can read it', async () => {
    const io = { lookAt: async () => ({}), setMeet: vi.fn(async () => ({ ok: true })) };
    await act(async () => root.render(<BeingGiven gifts={[gift]} io={io} run={(go) => go()} />));
    await press(button(/Choose a day and place/));
    expect(button(/Ask if that works/).disabled).toBe(true);
    await set(el.querySelector('input[type=date]'), '2027-01-09');
    await set(el.querySelector('input[type=time]'), '14:00');
    await press(button(/Ask if that works/));
    const plan = { day: '2027-01-09', clock: '14:00', where: '' };
    expect(io.setMeet).toHaveBeenCalledWith('g1', plan);
    await setMeet('g1', plan);
    await new Promise((r) => setTimeout(r, 0));
    expect(rang).toEqual([{ kind: 'clothes', key: 'g1' }]);
    expect(planWords({ ...gift, pickup_at: '2027-01-09T20:00:00Z' })).toContain('Pickup: Saturday, January 9 at 2:00 PM.');
  });
  it('is called a drop-off when they are bringing it', async () => {
    await act(async () => root.render(<BeingGiven gifts={[{ ...gift, how: 'dropped_off' }]} io={{ lookAt: async () => ({}) }} run={() => {}} />));
    expect(el.textContent).toContain('No day yet for the drop-off.');
  });
});
