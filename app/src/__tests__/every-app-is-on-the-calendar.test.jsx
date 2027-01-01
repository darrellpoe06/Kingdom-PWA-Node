// @vitest-environment jsdom
// DR-2663. Darrell 2027-01-01, over a list holding only his family and the church: "where are the other apps data? Like, we should be able to
// pick anything from Poe Properties to the Love Corner to whatever we want."
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import LiveCalendar from '../components/calendar/LiveCalendar.jsx';
import { moneyDays } from '../lib/calendar-money.js';
import { APPS, KINDS, appFor, onlyHomes, readThing } from '../lib/live-calendar.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const place = (instance, name, kind) => ({ instance, name, kind, all: false, oversees: false, areas: [] });
const PLACES = [
  place('f', 'Poe Family', 'family'),
  place('c', 'The Church of the Living God', 'church'),
  place('p', 'Poe Properties', 'landlord'),
  place('t', 'TLC Therapy Solutions', 'therapy-practice'),
  place('m', 'Moore Divahs', 'business'),
];
const thing = (kind, title, inst) => readThing({ kind, id: title, title, day: '2027-01-05', inst });
const THINGS = [
  thing('work', 'Fix the sink', 'f'),
  thing('bill', 'Water bill', 'f'),
  thing('meeting', 'Choir talk', 'c'),
  thing('order', 'Order due: Jacket', 'm'),
];
const io = {
  readCalendar: async () => ({ ok: true, things: THINGS, notRead: [] }),
  readCommunity: async () => ({ ok: true, things: [] }),
  whereIMayAdd: async () => PLACES,
};
let host;
let root;
const show = async (props = {}) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(createElement(LiveCalendar, { now: '2027-01-04', io, ...props })));
  await act(async () => [...host.querySelectorAll('button')].find((b) => b.textContent === 'List').click());
};
const press = (w) => act(async () => [...host.querySelectorAll('[data-testid="calendar-apps"] button')].find((b) => b.textContent.startsWith(w)).click());
const seen = () => THINGS.map((t) => t.title).filter((t) => host.textContent.includes(t));
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  window.localStorage.clear();
});

describe('any app can be picked on the calendar', () => {
  it('all five are there, with how many each has, even the one with nothing in these days', async () => {
    await show();
    expect([...host.querySelectorAll('[data-testid="calendar-apps"] button')].map((b) => b.textContent)).toEqual([
      'Every app',
      'PoeTech (1)',
      'The Love Corner (1)',
      'Poe Properties (1)',
      'TLC Therapy Solutions (0)',
      'Moore Divahs (1)',
    ]);
    expect(seen()).toHaveLength(4);
  });
  it('one, or several together, or every one again', async () => {
    await show();
    await press('Poe Properties');
    expect(seen()).toEqual(['Fix the sink']);
    await press('The Love Corner');
    expect(seen()).toEqual(['Fix the sink', 'Choir talk']);
    await press('TLC');
    expect(host.textContent).toContain('Nothing in these days from TLC Therapy Solutions');
    await press('Every app');
    expect(seen()).toHaveLength(4);
  });
  it('an app’s own calendar opens on its own, and another can be put beside it', async () => {
    await show({ id: 'properties', only: onlyHomes });
    expect(seen()).toEqual(['Fix the sink']);
    await press('Moore Divahs');
    expect(seen()).toEqual(['Fix the sink', 'Order due: Jacket']);
  });
  it('every kind of thing belongs to one app, and a bill goes with the place it is for', () => {
    const appOf = appFor(PLACES);
    for (const kind of Object.keys(KINDS)) expect(APPS[appOf(thing(kind, 'x', 'f'))], kind).toBeTruthy();
    expect(appOf(thing('bill', 'x', 'p'))).toBe('properties');
    expect(appOf(thing('bill', 'x', 't'))).toBe('tlc');
  });

  const DATA = {
    entities: [
      { id: 'e-personal', name: 'Personal', type: 'personal' },
      { id: 'e-homes', name: 'Poe Properties', type: 'business' },
    ],
    accounts: [],
    transactions: [],
    inflows: { salaries: [], rentals: [{ id: 'r', name: 'A door', rent: 900, entityId: 'e-homes', status: 'paying' }] },
    recurringObligations: [
      { id: 'b1', name: 'Water', amount: 40, frequency: 'monthly', nextDue: '2027-01-08', entityId: 'e-personal', enabled: true },
      { id: 'b2', name: 'House insurance', amount: 90, frequency: 'monthly', nextDue: '2027-01-15', entityId: 'e-homes', enabled: true },
      { id: 'b3', name: 'Stopped', amount: 9, frequency: 'monthly', nextDue: '2027-01-09', enabled: false },
    ],
    taxCalendar: [{ id: 't', month: 1, day: 15, name: 'Q4 estimated tax', applies: true, amount: 100, entityIds: ['e-personal'] }],
  };
  it('the bills and taxes kept in Money are on it, in the app each is for, with no amount, and rent is not told twice', () => {
    const got = moneyDays(DATA, '2026-12-27', '2027-02-10', '2027-01-04');
    expect(got.map((t) => `${t.day} ${t.title} ${t.app}`).sort()).toEqual([
      '2027-01-08 Water poetech',
      '2027-01-15 House insurance properties',
      '2027-01-15 Q4 estimated tax poetech',
      '2027-02-08 Water poetech',
    ]);
    expect(JSON.stringify(got)).not.toMatch(/40|\$|900/);
    expect(new Set(got.map((t) => t.key)).size).toBe(got.length);
    expect(moneyDays(DATA, '2026-11-01', '2026-11-30', '2027-01-04')).toEqual([]);
    expect(moneyDays({}, '2027-01-01', '2027-01-31', '2027-01-04')).toEqual([]);
  });
  it('and they are drawn', async () => {
    await show({ money: (a, b, t) => moneyDays(DATA, a, b, t) });
    expect(host.textContent).toContain('Water');
    expect(host.querySelector('[data-testid="calendar-apps"]').textContent).toContain('Poe Properties (');
  });
});
