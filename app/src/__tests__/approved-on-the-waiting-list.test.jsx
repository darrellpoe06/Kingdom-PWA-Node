// @vitest-environment jsdom
// Approved, on the waiting list: whoever brings the rent and the deposit first gets the home (DR-2566).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ApplicationsTab from '../modules/properties/ApplicationsTab.jsx';
import ApplicationStatus from '../modules/properties/ApplicationStatus.jsx';
import { planDecision } from '../modules/properties/applications.js';
import { statusText } from '../modules/properties/application-status.js';
import { dayIsHere, dayLine, homesToOffer, planDay, waitingLists, waitingText, whoHasIt } from '../modules/properties/waiting-list.js';
import { readPastApplications } from '../modules/properties/past-applications.js';
import { applicationArrivals } from '../lib/arrivals.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
const all = (q) => [...document.querySelectorAll(q)];
const byId = (id) => document.querySelector(`[data-testid="${id}"]`);
const rest = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
const draw = async (el) => {
  const box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(el));
  await rest();
};
const press = async (el) => {
  if (!el) throw new Error('nothing there to press');
  await act(async () => el.click());
  await rest();
};
const button = (words) => all('button').find((b) => (words instanceof RegExp ? words.test(b.textContent) : b.textContent.trim() === words));
const put = async (el, value) => {
  await act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
};
const labelled = (words) =>
  all('label')
    .find((l) => l.textContent.includes(words))
    .querySelector('input,select,textarea');

const HOME = { id: 'h1', slug: 'h1', display_name: 'Practice House', address: '1 Practice Way', status: 'vacant', listed_at: '2026-12-01', instance_id: 'i' };
const OTHER = { id: 'h2', slug: 'h2', display_name: 'Second House', address: '2 Practice Way', status: 'vacant', instance_id: 'i' };
const person = (id, name, more = {}) => ({
  id,
  applicant_name: name,
  applicant_phone: '2175550100',
  rental_id: 'h1',
  status: 'reviewing',
  answers: {},
  created_at: '2026-12-29T12:00:00Z',
  ...more,
});
const later = person('a', 'Ada Later', {
  status: 'waitlisted',
  money_on: '2099-01-08',
  decided_at: '2026-12-30T12:00:00Z',
  decision_reason: 'Meets our standard.',
});
const sooner = person('b', 'Ben Sooner', {
  status: 'waitlisted',
  money_on: '2099-01-02',
  decided_at: '2026-12-30T13:00:00Z',
  decision_reason: 'Meets our standard.',
});

async function shown(rows, extra = {}) {
  let held = rows.map((r) => ({ ...r }));
  const io = {
    loadApplications: vi.fn(async () => ({ ok: true, applications: held })),
    patchApplication: vi.fn(async (id, patch) => {
      held = held.map((r) => (r.id === id ? { ...r, ...patch } : r));
      return { ok: true };
    }),
    moveIn: vi.fn(),
    ...extra,
  };
  await draw(<ApplicationsTab rentals={[HOME, OTHER]} canBringIn io={io} />);
  return io;
}
afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = '';
});

describe('approving somebody who does not have it yet', () => {
  it('puts them on the list with their day, and the home is not promised', async () => {
    const io = await shown([person('a', 'Ada Later', { answers: { 'unit.moneyOn': '2099-01-08' } })]);
    await press(byId('application-open-a'));
    await press(button('Approve'));
    await press(byId('money-later'));
    expect(byId('money-day').value).toBe('2099-01-08');
    await press(button('Record it'));
    expect(io.patchApplication).toHaveBeenCalled();
    expect(io.patchApplication.mock.calls[0][1]).toMatchObject({ status: 'waitlisted', money_on: '2099-01-08', money_in_on: null });
    expect(byId('waiting-a').textContent).toMatch(/Thursday, January 8/);
    expect(button(/set up the home/)).toBeFalsy();
  });
  it('a plain approval still works, and never says money came when nobody said so', async () => {
    const io = await shown([person('a', 'Ada Later')]);
    await press(byId('application-open-a'));
    await press(button('Approve'));
    await put(byId('application-reason'), 'Income and references meet our standard.');
    await press(button('Record it'));
    expect(io.patchApplication).toHaveBeenCalled();
    expect(io.patchApplication.mock.calls[0][1].status).toBe('approved');
    expect(io.patchApplication.mock.calls[0][1]).not.toHaveProperty('money_in_on');
  });
  it('somebody already approved can be put on the list', async () => {
    const io = await shown([person('a', 'Ada Later', { status: 'approved', decision_reason: 'Meets our standard.', decided_at: '2026-12-30T12:00:00Z' })]);
    await press(byId('application-open-a'));
    await press(byId('to-waiting-a'));
    expect(io.patchApplication.mock.calls[0][1].status).toBe('waitlisted');
  });
});

describe('the first to bring it gets the home', () => {
  it('soonest day is first; paid gives the home and keeps the others approved', async () => {
    const io = await shown([later, sooner]);
    const list = byId('waiting-list');
    expect(list.textContent.indexOf('Ben Sooner')).toBeLessThan(list.textContent.indexOf('Ada Later'));
    await press(byId('waiting-paid-b'));
    expect(io.patchApplication).not.toHaveBeenCalled(); // asked once more first
    await press(byId('waiting-yes-b'));
    expect(io.patchApplication.mock.calls[0]).toMatchObject(['b', { status: 'approved', money_in_on: expect.stringMatching(/^\d{4}-/) }]);
    expect(byId('waiting-gone-h1').textContent).toMatch(/went to Ben Sooner/);
    expect(byId('waiting-paid-a')).toBeFalsy();
    expect(byId('applications-said').textContent).toMatch(/text the other person/);
    expect(button(/set up the home/)).toBeTruthy();
    await press(byId('waiting-home-a'));
    await put(labelled('Which home?'), 'h2');
    await press(button('Put them on that list'));
    expect(io.patchApplication.mock.calls[1]).toMatchObject(['a', { rental_id: 'h2' }]);
    expect(byId('waiting-paid-a')).toBeTruthy();
  });
  it('a save that fails says so and changes nothing', async () => {
    await shown([later], { patchApplication: vi.fn(async () => ({ ok: false, error: 'no road' })) });
    await press(byId('waiting-paid-a'));
    await press(byId('waiting-yes-a'));
    expect(document.body.textContent).toMatch(/That was not saved: no road/);
    expect(byId('waiting-a')).toBeTruthy();
  });
});

describe('the rules', () => {
  it('knows when the day is here, and who already has the home', () => {
    expect(dayIsHere({ ...later, money_on: '2026-12-30' }, '2026-12-30')).toBe(true);
    expect(dayLine({ money_on: '2026-12-29' }, '2026-12-30')).toMatch(/gone by/);
    expect(whoHasIt(later, [later, { ...sooner, status: 'approved' }]).id).toBe('b');
    expect(whoHasIt(later, [later, { ...sooner, status: 'approved', decided_at: '2024-01-01T00:00:00Z' }])).toBeFalsy();
    expect(waitingLists([person('x', 'X')], [HOME])).toEqual([]);
    expect(homesToOffer(later, [HOME, OTHER, { id: 'h3', status: 'occupied' }]).map((r) => r.id)).toEqual(['h2']);
    expect(() => planDay(later, '2020-01-01')).toThrow(/gone by/);
    expect(() => planDecision(person('a', 'A'), { status: 'waitlisted' })).toThrow();
  });
  it('tells everybody the same rule, and never says who got it', () => {
    expect(statusText(later)).toMatch(/first approved person who brings/);
    expect(waitingText(later, { gone: true, link: 'L' })).not.toMatch(/Ben/);
    expect(statusText(later, { chosen: true })).toMatch(/still approved/);
  });
  it('the alert comes on the day, and stops when the home has gone', () => {
    const due = { ...later, money_on: '2026-12-01' };
    expect(applicationArrivals([later])).toEqual([]);
    expect(applicationArrivals([due])[0]).toMatchObject({ waiting: true, kind: 'application-new' });
    expect(applicationArrivals([due, { ...sooner, status: 'approved' }])).toEqual([]);
  });
});

describe('the one who is waiting', () => {
  const io = (more = {}) => ({
    iLooked: vi.fn(),
    tellThisPhone: vi.fn(),
    myApplicationStatus: vi.fn(async () => ({
      ok: true,
      status: 'waitlisted',
      sentAt: '2026-12-29',
      decidedAt: '2026-12-30',
      moneyOn: '2099-01-08',
      homeGone: false,
      ...more,
    })),
    myApplicationAnswered: vi.fn(async () => ({ ok: false })),
    myMoneyDay: vi.fn(async () => ({ ok: true })),
  });
  it('reads the rule and their day, and can change it', async () => {
    const it1 = io();
    await draw(<ApplicationStatus id="a" io={it1} />);
    expect(byId('application-status').textContent).toBeTruthy();
    const box = byId('my-money-day');
    expect(box.textContent).toMatch(/January 8/);
    await put(labelled('Has the day changed?'), '2099-01-03');
    await press(button('Save this day'));
    expect(it1.myMoneyDay).toHaveBeenCalledWith('a', '2099-01-03');
  });
  it('is told when the home has gone, and is not asked for a day', async () => {
    await draw(<ApplicationStatus id="a" io={io({ homeGone: true })} />);
    expect(document.body.textContent).toMatch(/You are still approved, and we will call/);
    expect(byId('my-money-day')).toBeFalsy();
  });
});

describe('the old link', () => {
  it('a recent answer comes in as new; an old one is history', () => {
    const d = new Date(Date.now() - 2 * 86400000);
    const csv = `Timestamp,First Name,Last Name,Phone\n${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()} 10:00:00,New,Person,2175550101\n3/5/2021 10:00:00,Past,Person,2175550102\n`;
    expect(readPastApplications(csv).rows.map((r) => r.fresh)).toEqual([true, false]);
  });
});
