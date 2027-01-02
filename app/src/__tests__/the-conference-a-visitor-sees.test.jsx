// @vitest-environment jsdom
// DR-2715. Darrell 2027-01-02, over the setup list on the Conference page, signed out: "This should not be shown to just a person
// coming... set up the conference, edit, and all of that. That should be behind some sort of wall where the office is doing that."
// Measured the same hour: the 78th was up for July 2027, and the page asked that visitor to register for the 77th, over since July 2026.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const S77 = { id: 'a', name: '77th National Assembly', dates_label: null, status: 'active', created_at: '2026-06-18T01:00:00Z', sessions: [] };
const S78 = {
  id: 'b',
  name: '78th National Assembly',
  theme: 'Reviving Faith',
  dates_label: 'July 14 - 16, 2027',
  status: 'active',
  created_at: '2026-06-18T02:00:00Z',
  sessions: [{ id: 's', day: 'Wed', time: '7:00 PM', title: 'Evening Worship', room: 'Sanctuary' }],
};
const h = vi.hoisted(() => ({ access: {}, answer: null, rows: [], regs: [] }));
vi.mock('../lib/supabase.js', async (orig) => {
  const supabase = {
    rpc: async () => h.answer,
    auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
  };
  return { ...(await orig()), default: supabase, supabase };
});
vi.mock('../lib/conference-sync.js', async (orig) => {
  const real = await orig();
  const none = (cb) => (cb([]), () => {});
  return {
    ...real,
    getConferenceAccess: async () => h.access,
    subscribeConferences: (cb) => (cb(h.rows.map(real.toConferenceShape)), () => {}),
    subscribeVenues: none,
    subscribeRooms: none,
    subscribeSessions: none,
    subscribeParticipants: none,
  };
});
vi.mock('../lib/choir-sync.js', async (orig) => ({ ...(await orig()), subscribeSermons: () => () => {}, subscribeSongs: () => () => {} }));
vi.mock('../lib/conference-register.js', async (orig) => ({ ...(await orig()), subscribeRegistrations: (cb) => (cb(h.regs), () => {}) }));
import { ConferenceModule } from '../components/ConferenceModule.jsx';
import { ConferenceVariance } from '../components/ConferenceVariance.jsx';
import { EventCenterModule } from '../components/EventCenterModule.jsx';
import ConferenceRegister from '../components/ConferenceRegister.jsx';
import { isOver, lastDayOf, pickConference } from '../lib/conference-now.js';

const OUT = { signedIn: false, canSee: false, canEdit: false };
const MEMBER = { signedIn: true, canSee: true, canEdit: false };
const OFFICE = { signedIn: true, canSee: true, canEdit: true };
let root, host;
const show = async (el) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(el));
  await act(async () => {});
};
const page = () =>
  show(
    <>
      <ConferenceModule />
      <EventCenterModule />
      <ConferenceVariance />
    </>
  );
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-02T20:34:00Z') });
  h.access = OUT;
  h.answer = { data: [S77, S78], error: null };
  h.rows = [S77, S78];
  h.regs = [];
});
afterEach(async () => {
  await act(async () => root?.unmount());
  host?.remove();
  root = host = null;
  vi.useRealTimers();
});
const OFFICE_WORK = /setup|not set|sign in as a leader|Rooms|Variance|Check-in|Bishop’s feedback|✎ Edit|Buildings|capacity/i;

describe('somebody who is only coming', () => {
  for (const [who, access] of [
    ['signed out', OUT],
    ['a member', MEMBER],
  ])
    it(`PROVEN TO CATCH: ${who} sees what the office put up and the form, and none of the office's work`, async () => {
      h.access = access;
      await page();
      const text = host.textContent;
      expect(text).toContain('78th National Assembly');
      expect(text).toContain('July 14 - 16, 2027');
      expect(text).toContain('Wed, 7:00 PM: Evening Worship (Sanctuary)');
      expect(text).not.toContain('77th');
      expect(text).not.toMatch(OFFICE_WORK);
      expect(host.querySelector('#cr-name')).toBeTruthy();
    });

  it('the link people are texted says the same one', async () => {
    await show(<ConferenceRegister />);
    expect(host.textContent).toContain('78th National Assembly');
    expect(host.textContent).not.toContain('77th');
    expect(host.querySelector('#cr-name')).toBeTruthy();
  });

  it('one that is over takes no registration; nothing up yet and a read that failed each say so', async () => {
    h.answer = { data: [{ ...S78, dates_label: 'July 14 - 16, 2026' }], error: null };
    await page();
    expect(host.textContent).toMatch(/78th National Assembly is over/);
    expect(host.querySelector('#cr-name')).toBeNull();
    await act(async () => root.unmount());
    h.answer = { data: [], error: null };
    await page();
    expect(host.textContent).toMatch(/has not put up the next conference yet/);
    await act(async () => root.unmount());
    h.answer = { data: null, error: { message: 'x' } };
    await page();
    expect(host.textContent).toMatch(/could not be read just now/);
    expect(host.querySelector('#cr-name')).toBeNull();
    h.answer = { data: [S78], error: null };
    await act(async () => [...host.querySelectorAll('button')].find((b) => b.textContent === 'Try again').click());
    await act(async () => {});
    expect(host.querySelector('#cr-name')).toBeTruthy();
  });

  it('a leader whose place could not be read is told so, not shown an empty page', async () => {
    h.access = { ...MEMBER, canSee: false, unavailable: true };
    await page();
    expect(host.textContent).toMatch(/could not check your place at the church/);
  });
});

describe('the office', () => {
  it('has all of its work, on the same conference, with another year’s people kept apart', async () => {
    h.access = OFFICE;
    h.regs = [
      { id: '1', name: 'Ruth Maker', conferenceName: '78th National Assembly', partySize: 2, mealType: 'Regular', status: 'new' },
      { id: '2', name: 'Seth Quiet', conferenceName: '77th National Assembly', partySize: 1, mealType: 'Regular', status: 'new' },
    ];
    await page();
    expect(host.textContent).toMatch(/Conference setup/);
    expect(host.textContent).toMatch(/✎ Edit/);
    expect(host.textContent).toMatch(/Bishop’s feedback/);
    await act(async () => [...host.querySelectorAll('button')].find((b) => /Registrations/.test(b.textContent)).click());
    expect(host.textContent).toMatch(/Congregation registrations · 2 people/);
    const more = [...host.querySelectorAll('button')].find((b) => /Show 1 sent in for another conference/.test(b.textContent));
    await act(async () => more.click());
    expect(host.textContent).toMatch(/Seth Quiet.*for 77th National Assembly/);
  });
});

describe('which one it is', () => {
  it('reads the last day from the dates or the words, and never guesses', () => {
    expect(lastDayOf({ datesLabel: 'July 14 - 16, 2027' })).toBe('2027-07-16');
    expect(lastDayOf({ datesLabel: 'July 30 – August 2, 2027' })).toBe('2027-08-02');
    expect(lastDayOf({ datesLabel: 'July 2027' })).toBe('2027-07-31');
    expect(lastDayOf({ datesLabel: 'next summer' })).toBeNull();
    expect(lastDayOf({ startDate: '2027-07-14', endDate: '2027-07-16', datesLabel: 'x' })).toBe('2027-07-16');
    expect(isOver({ datesLabel: 'July 14 - 16, 2027' }, '2027-07-16')).toBe(false);
    expect(isOver({ datesLabel: 'July 14 - 16, 2027' }, '2027-07-17')).toBe(true);
    expect(isOver({ datesLabel: '' }, '2030-01-01')).toBe(false);
  });
  it('the next to come; an old one nobody dated never comes back; a new one begun after the last is next', () => {
    const a = { name: '77', createdAt: '2026-06-18' };
    const b = { name: '78', createdAt: '2026-06-18', datesLabel: 'July 14 - 16, 2027' };
    const c = { name: '79', createdAt: '2027-09-01' };
    expect(pickConference([a, b], '2027-01-02').name).toBe('78');
    expect(pickConference([a, b], '2027-08-01').name).toBe('78');
    expect(pickConference([a, b, c], '2027-09-02').name).toBe('79');
    expect(pickConference([{ ...b, status: 'archived' }], '2027-01-02')).toBeNull();
  });
});
