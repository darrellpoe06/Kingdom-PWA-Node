// @vitest-environment jsdom
// DR-2618: one live calendar. Darrell 2026-12-31: "digital, data-driven live calendar... timeline views... every Sunday, every Wednesday."
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../lib/supabase.js', () => ({ default: { rpc: async () => ({ data: null }) }, supabase: {} }));
import CalendarRecord from '../components/calendar/CalendarRecord.jsx';
import LiveCalendar from '../components/calendar/LiveCalendar.jsx';
import { announcedBy, weeklyServices } from '../lib/default-church.js';
import * as cal from '../lib/live-calendar.js';
import { fromOfficeRows } from '../lib/church-calendar.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { choose, clashes, happening, marks, nextWeekday, occurrences, phoneEvents, rangeOf, readThing, stepDay, timeline, whatIsMissing } = cal;
const T = (raw) => readThing({ kind: 'event', id: raw.title, ...raw });
const days = (t, a, b) => occurrences(t, a, b).map((o) => o.on);

import { existsSync } from 'node:fs';
import { BISHOP, SEAL, SUNDAY as BASIC, faceOf, flyersOf } from '../lib/live-calendar.js';
import { PUT_OUT } from '../lib/church-flyers-put-out.js';

describe('a service that runs past midnight', () => {
  const at = (ends_at) => readThing({ kind: 'event', id: 'n', title: 'Watch Night', starts_at: '2027-01-01T04:30:00Z', ends_at });
  const days = (t) => ['2026-12-31', '2027-01-01', '2027-01-02'].filter((d) => occurrences(t, d, d).length);
  it('is on its own night and not on the next day, and says when it ends', () => {
    expect(at('2027-01-01T06:15:00Z')).toMatchObject({ day: '2026-12-31', clock: '22:30', clockTo: '00:15' });
    expect(days(at('2027-01-01T06:15:00Z'))).toEqual(['2026-12-31']);
    expect(days(readThing({ kind: 'event', title: 'Watch Night', day: '2026-12-31', last: '2027-01-01', clock: '22:30', clock_to: '00:15' }))).toEqual([
      '2026-12-31',
    ]);
  });
  it('one that goes on through the next day, or for days, is on each of them', () => {
    expect(days(at('2027-01-01T20:00:00Z'))).toEqual(['2026-12-31', '2027-01-01']);
    expect(days(readThing({ kind: 'event', title: 'Revival', day: '2026-12-31', last: '2027-01-02' }))).toHaveLength(3);
  });
});

describe('one shape for everything', () => {
  it('a moment lands on its day and clock in Champaign, across midnight in London', () => {
    expect(
      readThing({
        kind: 'serving',
        id: 's',
        title: 'Ushers',
        area: 'ushers',
        starts_at: '2027-01-04T01:00:00Z',
        ends_at: '2027-01-04T03:30:00Z',
        needs: 4,
        has: 1,
      })
    ).toMatchObject({ day: '2027-01-03', clock: '19:00', clockTo: '21:30', short: 3 });
  });
  it('a church event is read from its own lines, whatever clock it was typed in', () => {
    expect(
      readThing({
        kind: 'church-event',
        id: 'e',
        title: 'Concert',
        day: '2027-01-03',
        detail: 'Time: 6:00 PM – 8:00 PM\nPlace: Sanctuary\nThrough: 2027-01-04\nBring a friend',
      })
    ).toMatchObject({ clock: '18:00', clockTo: '20:00', place: 'Sanctuary', last: '2027-01-04', note: 'Bring a friend' });
    expect(readThing({ kind: 'church-event', id: 'e', title: 'Prayer', day: '2027-01-03', detail: 'Time: After service' }).note).toContain('After service');
  });
  it('with no name, no real day, or a kind nobody knows, it is left out and not guessed', () => {
    expect([T({ title: '', day: '2027-01-01' }), T({ title: 'x', day: '2027-02-30' }), readThing({ kind: 'zebra', title: 'x', day: '2027-01-01' })]).toEqual([
      null,
      null,
      null,
    ]);
  });
});

describe('what repeats lands on each of its days', () => {
  it('weekly, without the one called off, until it stops', () => {
    const t = T({ title: 'Rehearsal', day: '2026-12-02', repeats: 'weekly', until: '2027-01-20', skips: ['2027-01-13'] });
    expect(days(t, '2027-01-01', '2027-02-28')).toEqual(['2027-01-06', '2027-01-20']);
  });
  it('monthly on the 31st takes the last day of a short month; every bill schedule is known', () => {
    expect(days(T({ title: 'a', day: '2027-01-31', repeats: 'monthly' }), '2027-02-01', '2027-04-30')).toEqual(['2027-02-28', '2027-03-31', '2027-04-30']);
    expect(days(T({ title: 'b', day: '2027-01-15', repeats: 'quarterly' }), '2027-01-01', '2027-12-31')).toHaveLength(4);
    expect(days(T({ title: 'c', day: '2024-02-29', repeats: 'annual' }), '2027-01-01', '2027-12-31')).toEqual(['2027-02-28']);
    expect(days(T({ title: 'd', day: '2027-01-15', repeats: 'one-time' }), '2027-01-01', '2027-12-31')).toHaveLength(1);
  });
  it('one that runs three days shows when only its last day is in sight', () => {
    expect(occurrences(T({ title: 'Trip', day: '2026-12-30', last: '2027-01-01' }), '2027-01-01', '2027-01-07')).toMatchObject([
      { on: '2026-12-30', ends: '2027-01-01' },
    ]);
    expect(occurrences(T({ title: 'Camp', day: '2026-12-25', last: '2026-12-27', repeats: 'weekly' }), '2027-01-03', '2027-01-03')).toMatchObject([
      { on: '2027-01-01' },
    ]);
  });
  it('the page everybody already reads draws a repeating church event too, and never a team’s own', () => {
    const row = {
      id: '1',
      ministry: 'calendar',
      title: 'Prayer',
      week_of: '2027-01-06',
      detail: '',
      member_visible: true,
      area: null,
      repeats: 'weekly',
      repeat_until: '2027-01-27',
      skips: ['2027-01-13'],
    };
    expect(fromOfficeRows([row]).events.map((e) => e.date)).toEqual(['2027-01-06', '2027-01-20', '2027-01-27']);
    expect(fromOfficeRows([{ ...row, area: 'choir', member_visible: false }]).events).toEqual([]);
    expect(fromOfficeRows([{ id: '2', ministry: 'calendar', title: 'Old', week_of: '2027-01-06', detail: '' }]).events).toHaveLength(1);
  });
});

const SERVICES = [
  { id: 'sun', day: 'Sunday', label: 'Sunday Worship', time: '11:00 AM', endTime: '1:00 PM' },
  { id: 'wed', day: 'Wednesday', label: 'Bible Study', time: '7:00 PM' },
];
describe('every Sunday and every Wednesday', () => {
  const list = happening(
    [readThing({ kind: 'serving', id: 'u', title: 'Ushers', area: 'ushers', starts_at: '2027-01-03T16:30:00Z', ends_at: '2027-01-03T19:00:00Z' })],
    SERVICES,
    '2027-01-01',
    '2027-01-31'
  );
  it('the services take their place by themselves', () => {
    expect(list.filter((o) => o.title === 'Sunday Worship').map((o) => o.on)).toEqual(['2027-01-03', '2027-01-10', '2027-01-17', '2027-01-24', '2027-01-31']);
    expect(list.filter((o) => o.title === 'Bible Study')).toHaveLength(4);
  });
  it('on the timeline each is one row with a bar for each week, and a Sunday opens by the hour, a lane for each ministry', () => {
    const month = timeline(list, 'month', '2027-01-15');
    expect(month[0].lane).toBe('The whole church');
    expect(month[0].rows.find((r) => r.title === 'Sunday Worship').bars).toHaveLength(5);
    const sunday = timeline(list, 'day', '2027-01-03');
    expect(sunday.map((l) => l.rows.length)).toEqual([1, 1]);
    const [ushers, worship] = [sunday[1].rows[0].bars[0], sunday[0].rows[0].bars[0]];
    expect(ushers.left).toBeLessThan(worship.left);
    expect(ushers.left + ushers.width).toBeCloseTo(worship.left + worship.width, 5);
  });
  it('knows this Sunday and this Wednesday from any day', () => {
    expect([nextWeekday('2026-12-31', 0), nextWeekday('2026-12-31', 3), nextWeekday('2027-01-03', 0)]).toEqual(['2027-01-03', '2027-01-06', '2027-01-03']);
  });
});

describe('the timeline as a project plan', () => {
  it('a project is a bar from its first day to its last, cut where the view ends', () => {
    const list = happening([readThing({ kind: 'project', id: 'p', title: 'Roof', day: '2026-12-15', last: '2027-01-10' })], [], '2027-01-01', '2027-01-31');
    const bar = timeline(list, 'month', '2027-01-15')[0].rows[0].bars[0];
    expect(bar.left).toBe(0);
    expect(bar.width).toBeCloseTo(10 / 31, 5);
  });
  it('steps and measures every length of time', () => {
    expect(rangeOf('quarter', '2026-12-31')).toEqual({ from: '2026-12-01', to: '2027-02-28' });
    expect([stepDay('month', '2026-12-31', 1), stepDay('year', '2026-12-31', 1), stepDay('day', '2026-12-31', 1)]).toEqual([
      '2027-01-01',
      '2027-01-01',
      '2027-01-01',
    ]);
    for (const s of ['day', 'week', 'month', 'quarter', 'year']) expect(marks(s, '2027-01-15').length).toBeGreaterThan(3);
  });
});

describe('who sees what, and what runs into what', () => {
  const list = happening(
    [T({ title: 'A', day: '2027-01-03' }), { ...readThing({ kind: 'church-event', id: 'b', title: 'B', day: '2027-01-03', area: 'media', team: true }) }],
    [],
    '2027-01-03',
    '2027-01-03'
  );
  it('the layers', () => {
    expect(choose(list, { who: 'everybody' }).map((o) => o.title)).toEqual(['A']);
    expect(choose(list, { who: 'team' }).map((o) => o.title)).toEqual(['B']);
    expect(choose(list, { groups: ['ours'] }).map((o) => o.title)).toEqual(['A']);
  });
  it('each app holds its own, and TLC nothing but its own practice dates', () => {
    const all = Object.keys(cal.KINDS).map((kind) => readThing({ kind, id: kind, title: kind, day: '2027-01-03' }));
    expect(all.filter(cal.onlyTlc).map((t) => t.kind)).toEqual(['practice']);
    expect(all.filter(cal.onlyHomes).every((t) => t.group === 'homes')).toBe(true);
    expect(all.filter(cal.onlyChurch).some((t) => ['money', 'homes', 'ours'].includes(t.group))).toBe(false);
    expect([T({ title: 'x', day: '2027-01-03', area: 'tlc' })].filter(cal.onlyTlc)).toHaveLength(1);
  });
  it('two things in one place at one time are said; one after the other are not', () => {
    const at = (title, clock, clock_to, place = 'Fellowship Hall') => ({
      ...T({ title, day: '2027-01-03', clock, clock_to, place }),
      on: '2027-01-03',
      ends: '2027-01-03',
    });
    expect(
      clashes([at('A', '10:00', '12:00'), at('B', '11:00', '13:00', 'fellowship hall'), at('C', '13:00', '14:00'), at('D', '11:00', '12:00', 'Gym')]).map(
        ([a, b]) => a.title + b.title
      )
    ).toEqual(['AB']);
  });
  it('what is wrong is said in plain words', () => {
    const f = { title: 'x', day: '2027-01-03', last: '', from: '', to: '', until: '', area: '', who: 'church' };
    expect(whatIsMissing(f)).toBe('');
    expect(whatIsMissing({ ...f, from: '10:00', to: '09:00' })).toBe('It ends before it starts.');
    expect(whatIsMissing(f, { church: true, all: false })).toBe('Choose your ministry.');
    expect(whatIsMissing({ ...f, who: 'team' }, { church: true, all: true })).toBe('Choose which team it is for.');
  });
});

// ── the page, as people meet it ─────────────────────────────────────────────
const NOW = '2027-01-01';
const CHURCH = { instance: 'c', name: 'Practice Church', kind: 'church', all: false, oversees: false, areas: ['choir'] };
const FAMILY = { instance: 'f', name: 'Practice Family', kind: 'family', all: true, oversees: false, areas: [] };
let root, io, rows;
const el = (q) => document.querySelector(q);
const by = (id) => el(`[data-testid="${id}"]`);
const wait = () => act(async () => new Promise((r) => setTimeout(r, 0)));
const button = (words, within = document) =>
  [...within.querySelectorAll('button')].find((b) => (words instanceof RegExp ? words.test(b.textContent) : b.textContent.trim() === words));
const press = async (x) => {
  if (!x) throw new Error('nothing there to press');
  await act(async () => x.click());
  await wait();
};
const type = async (words, value) => {
  const at = [...document.querySelectorAll('label')].find((l) => l.textContent.startsWith(words)).querySelector('input,select,textarea');
  await act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(at), 'value').set.call(at, value);
    at.dispatchEvent(new Event(at.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
};
const show = async (props = {}) => {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  await act(async () => root.render(<LiveCalendar now={NOW} io={io} services={SERVICES} {...props} />));
  await wait();
};
beforeEach(() => {
  window.localStorage.clear();
  rows = [
    {
      kind: 'church-event',
      id: 'e1',
      inst: 'c',
      title: 'Choir concert',
      day: '2027-01-03',
      detail: 'Time: 6:00 PM',
      area: 'choir',
      repeats: 'none',
      skips: [],
      mine: true,
      team: false,
    },
    {
      kind: 'church-event',
      id: 'e2',
      inst: 'c',
      title: 'Robes',
      day: '2027-01-06',
      detail: '',
      area: 'choir',
      repeats: 'weekly',
      skips: [],
      mine: true,
      team: true,
    },
    { kind: 'bill', id: 'b1', inst: 'f', title: 'Water bill', day: '2027-01-05', repeats: 'monthly' },
  ];
  io = {
    readCalendar: vi.fn(async () => ({ ok: true, things: rows.map(readThing), notRead: [] })),
    whereIMayAdd: vi.fn(async () => [CHURCH, FAMILY]),
    saveThing: vi.fn(async () => ({ ok: true })),
    callOff: vi.fn(async () => ({ ok: true })),
  };
});
afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = '';
});

describe('the page', () => {
  it('opens on the month; a day tapped shows its things; the week, the list and the timeline hold the same ones', async () => {
    await show();
    expect(by('calendar-month')).toBeTruthy();
    await press(el('[aria-label^="Sunday, January 3, 2027"]'));
    expect(by('live-calendar').textContent).toMatch(/Sunday Worship.*Choir concert/s);
    for (const v of ['7 days', 'List', 'Timeline']) {
      await press(button(v));
      expect(by('live-calendar').textContent, v).toContain('Bible Study');
    }
  });
  it('a regular calendar: a square opens its day under its week and closes again, and days stand side by side by the hour', async () => {
    await show();
    const sunday = () => el('[aria-label^="Sunday, January 3, 2027"]');
    await press(sunday());
    expect(sunday().closest('tr').nextSibling.textContent).toMatch(/Sunday, January 3, 2027.*Sunday Worship/s);
    await press(sunday());
    expect(by('calendar-open-day')).toBeNull();
    await press(button('7 days'));
    expect(by('calendar-seven').querySelectorAll('[data-column]')).toHaveLength(7);
    await press(button('5 days'));
    expect([...by('calendar-five').querySelectorAll('[data-column]')].map((c) => c.dataset.column)).toEqual([
      '2027-01-04',
      '2027-01-05',
      '2027-01-06',
      '2027-01-07',
      '2027-01-08',
    ]);
    expect(by('calendar-five').textContent).toContain('Bible Study');
    await press(button('Day'));
    expect(by('calendar-day').querySelectorAll('[data-column]')).toHaveLength(1);
  });
  it('things at one time stand side by side and none is hidden', () => {
    const t = (id, clock, clockTo = '') => ({
      ...readThing({ kind: 'event', id, title: id, day: '2027-01-06', clock, clock_to: clockTo }),
      on: '2027-01-06',
      ends: '2027-01-06',
    });
    const list = [t('a', '18:00', '20:00'), t('b', '18:30'), t('c', '19:45'), t('d', '20:30'), t('e', '')];
    expect(cal.blocksOf(list, '2027-01-06').map((b) => [b.o.id, b.col, b.cols])).toEqual([
      ['a', 0, 2],
      ['b', 1, 2],
      ['c', 1, 2],
      ['d', 0, 2],
    ]);
    expect(cal.allDayOf(list, '2027-01-06').map((o) => o.id)).toEqual(['e']);
    expect(cal.hoursOf([t('x', '22:30', '23:45')], ['2027-01-06'])).toEqual([8, 24]);
    expect(weeklyServices({ services: [] }).filter((s) => s.day === 'Wednesday')).toHaveLength(2);
    // A visitor's blank church, and the church's own app whatever the phone holds (2027-01-01).
    const visitor = { name: 'Your home church', services: [] };
    expect(weeklyServices(visitor).map((s) => s.day)).toEqual(['Sunday', 'Wednesday', 'Wednesday']);
    expect(happening([], weeklyServices(visitor), '2027-01-03', '2027-01-06').map((o) => `${o.on} ${o.clock} ${o.title}`)).toEqual([
      '2027-01-03 11:00 Sunday Worship',
      '2027-01-06 13:00 Bible Study',
      '2027-01-06 18:00 Bible Study',
    ]);
    expect(weeklyServices({ name: 'Another Church', services: [] })).toEqual([]);
    window.history.replaceState(null, '', '/lovecorner/app/');
    expect(weeklyServices({ name: 'Home', services: [] })).toHaveLength(3);
    window.history.replaceState(null, '', '/');
  });
  it('a Wednesday by the hour is one press, and how it was left is how it opens', async () => {
    await show();
    await press(button('Timeline'));
    await press(button('This Wednesday'));
    expect(by('calendar-timeline').textContent).toMatch(/Robes/);
    expect(by('calendar-timeline').textContent).toMatch(/7:00 PM/);
    act(() => root.unmount());
    await show();
    expect([button('Timeline'), button('One day')].map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'true']);
  });
  it('a bill says where it comes from, opens there, and cannot be changed here', async () => {
    const go = vi.fn(() => true);
    await show({ onOpen: go });
    await press(button('List'));
    await press(button(/^Water bill/));
    expect(by('calendar-thing').textContent).toContain('This comes from Money');
    expect(button('Change it')).toBeUndefined();
    await press(button('Open it'));
    expect(go).toHaveBeenLastCalledWith({ view: 'books', sub: 'calendar' });
  });
  it('a choir member adds for the choir, and says who can see it', async () => {
    await show();
    await press(button('Add to the calendar'));
    await press(button('Save'));
    expect(el('[role="alert"]').textContent).toBe('Give it a name.');
    await type('What is it?', 'Sectionals');
    await press([...document.querySelectorAll('input[type=radio]')][2]);
    await press(button('Save'));
    expect(io.saveThing.mock.calls[0][0]).toMatchObject({ title: 'Sectionals', area: 'choir', who: 'team', day: NOW });
    expect(io.saveThing.mock.calls[0][1]).toEqual({ id: null, instance: 'c', church: true });
    expect(by('live-calendar').textContent).toContain('Sectionals is on the calendar.');
  });
  it('two quick presses of Save are one, and what was typed stays when it does not save', async () => {
    let done;
    io.saveThing = vi.fn(() => new Promise((r) => (done = r)));
    await show();
    await press(button('Add to the calendar'));
    await type('What is it?', 'Sectionals');
    const save = button('Save');
    await act(async () => {
      save.click();
      save.click();
    });
    expect(io.saveThing).toHaveBeenCalledTimes(1);
    await act(async () => done({ ok: false, words: 'That did not save.' }));
    expect(el('input[maxlength="200"]').value).toBe('Sectionals');
  });
  it('one week of a weekly thing is called off, or all of it, after being asked', async () => {
    await show();
    await press(button('List'));
    await press(button(/^Robes/));
    await press(button('Delete it'));
    expect(io.callOff).not.toHaveBeenCalled();
    await press(button('Only this day'));
    expect(io.callOff).toHaveBeenCalledWith('e2', '2027-01-06');
  });
  it('deleted, or deleted and never brought back, or only its flyer: each asked first, and each says what it did (DR-2641)', async () => {
    io.deleteIt = vi.fn(async () => ({ ok: true }));
    io.flyerOff = vi.fn(async () => ({ ok: true }));
    await show();
    await press(button('List'));
    await press(button(/^Robes/));
    await press(button('Delete it'));
    expect(io.deleteIt).not.toHaveBeenCalled();
    await press(button('Every time'));
    expect(io.deleteIt).toHaveBeenLastCalledWith('e2', false);
    expect(by('live-calendar').textContent).toContain('Ari will not put it back.');
    await press(button(/^Robes/));
    await press(button('Delete it'));
    await press(button('Delete it and never bring it back'));
    expect(io.deleteIt).toHaveBeenLastCalledWith('e2', true);
    expect(by('live-calendar').textContent).toContain('It will not come back in any year.');
  });
  it('somebody who may add nowhere has no way to add, and still reads', async () => {
    io.whereIMayAdd = async () => [{ ...CHURCH, areas: [] }];
    await show();
    expect(button('Add to the calendar')).toBeUndefined();
    expect(by('calendar-month')).toBeTruthy();
  });
  it('a list that could not be read is named, and a calendar that could not be read never looks empty', async () => {
    io.readCalendar = async () => ({ ok: true, things: [], notRead: ['bill'] });
    await show();
    expect(by('live-calendar').textContent).toContain('Not read just now: bill');
    act(() => root.unmount());
    io.readCalendar = async () => ({ ok: false, things: [], notRead: [] });
    await show();
    expect(el('[role="alert"]').textContent).toMatch(/could not be read just now/);
  });
  it('signed out, it says to sign in and asks the database nothing', async () => {
    await show({ signedIn: false });
    expect(by('live-calendar').textContent).toMatch(/Sign in to see/);
    expect(io.readCalendar).not.toHaveBeenCalled();
  });
  it('on the church calendar anybody sees what is for the community, signed in or not, and only that', async () => {
    const picnic = readThing({ kind: 'church-event', id: 'p', title: 'Church picnic', day: NOW, detail: 'Time: 2:00 PM', community: true });
    io.readCommunity = vi.fn(async () => ({ ok: true, things: [picnic] }));
    await show({ signedIn: false, community: true });
    expect(by('live-calendar').textContent).toContain('Church picnic');
    expect(by('live-calendar').textContent).toContain('Sign in to add your own');
    const times = by('live-calendar').textContent.split('Church picnic').length;
    expect(button('Where I serve')).toBeUndefined();
    expect(io.readCalendar).not.toHaveBeenCalled();
    expect(io.whereIMayAdd).not.toHaveBeenCalled();
    act(() => root.unmount());
    io.readCalendar = vi.fn(async () => ({ ok: true, things: [{ ...picnic, mine: true }], notRead: [] }));
    await show({ community: true });
    expect(by('live-calendar').textContent.split('Church picnic').length).toBe(times); // theirs and everybody's are one thing
  });
  it('one written on this phone is marked, shared only by his own press, and shown once after', async () => {
    const events = [
      { id: 'x', title: 'Dentist', date: '2027-01-04', allDay: true },
      { id: 'y', title: 'Done one', date: '2027-01-04', completedAt: 'z' },
    ];
    expect(phoneEvents(events)).toHaveLength(1);
    await show({ events });
    await press(button('List'));
    await press(button(/^Dentist/));
    expect(by('calendar-thing').textContent).toContain('On this phone only');
    await press(button('Put it on the shared calendar'));
    expect(el('input[maxlength="200"]').value).toBe('Dentist');
    expect(io.saveThing).not.toHaveBeenCalled();
    act(() => root.unmount());
    rows.push({ kind: 'event', id: 'z', inst: 'f', title: 'Dentist', day: '2027-01-04', repeats: 'none', mine: true });
    await show({ events });
    expect(document.body.textContent.match(/Dentist/g)).toHaveLength(1);
  });
});

// Darrell 2026-12-31, 7:36 PM: "How could nothing be going on this day when we're literally about to go to an event tonight?"
describe('what the church has on is on the calendar', () => {
  const day = (things, church, d) => happening(things, weeklyServices(church), d, d, announcedBy(church)).map((o) => `${o.clock} ${o.title}`);
  it('New Year’s Eve is there when its order of service is not published, and once when it is', () => {
    expect(day([], undefined, '2026-12-31')).toEqual(['22:30 New Year’s Eve Service']);
    const order = readThing({ kind: 'service', id: 's', title: "New Year's Eve Service", day: '2026-12-31', clock: '11:00' });
    expect(day([order], undefined, '2026-12-31')).toEqual(["22:30 New Year's Eve Service"]);
  });
  it('a phone with an old copy of the church still has Sunday worship, both Bible Studies and what was announced', () => {
    for (const old of [
      undefined,
      {},
      { name: 'The Church of the Living God', services: [] },
      { name: 'The Church of the Living God', services: [{ name: 'Sunday', time: '' }], announcedEvents: [] },
    ]) {
      expect(day([], old, '2026-12-27')).toEqual(['11:00 Sunday Worship']);
      expect(day([], old, '2026-12-30')).toEqual(['13:00 Bible Study', '18:00 Bible Study']);
      expect(day([], old, '2026-12-31')).toHaveLength(1);
    }
  });
  it('another church is never given our times', () => {
    expect(day([], { name: 'Another Church', services: [] }, '2026-12-27')).toEqual([]);
  });
});

// Darrell 2026-12-31: "The calendar should be able to show the event flyer on that day... like a corral where you could just slide it."
describe('a flyer is on its day', () => {
  const pic = '/uploads/6/0/6/7/1/night.jpg';
  const NIGHT = { kind: 'church-event', id: 'n', title: 'New Year’s Eve Worship Celebration', day: '2026-12-31', detail: 'Time: 10:30 PM', picture: pic };
  it('fills its square, and the day goes by the clock, left to right (DR-2645)', async () => {
    const io = {
      readCalendar: async () => ({
        ok: true,
        things: [readThing({ kind: 'church-event', id: 'o', title: 'Office opens', day: '2026-12-31', detail: 'Time: 7:30 PM' }), readThing(NIGHT)],
        notRead: [],
      }),
      whereIMayAdd: async () => [],
    };
    const box = document.createElement('div');
    const r = createRoot(box);
    await act(async () => r.render(<LiveCalendar now="2026-12-31" io={io} services={[]} />));
    expect(box.querySelector('[data-flyer]').getAttribute('src')).toContain(encodeURIComponent(pic));
    const cards = [...box.querySelectorAll('[data-testid="day-cards"] li')].map((c) => c.textContent);
    expect(cards).toHaveLength(2);
    expect(cards[0]).toMatch(/Office opens.*7:30 PM/);
    expect(cards[1]).toMatch(/New Year’s Eve.*10:30 PM/);
    expect([...box.querySelectorAll('[data-face]')].map((i) => i.dataset.face)).toEqual(['seal', 'flyer']);
    await act(async () => r.unmount());
  });
  it('every flyer the church put out is on its day, several on a day that had several, and none twice (DR-2667)', () => {
    const visitor = { name: 'Your home church', services: [] };
    const at = (d, things = []) => happening(things, weeklyServices(visitor), d, d);
    const names = (d, things) =>
      at(d, things)
        .filter((o) => o.picture)
        .map((o) => o.title);
    expect(names('2026-05-30')).toEqual(['The Love Clinic', 'Men’s Fellowship']);
    expect(names('2026-05-31')).toEqual(['Sunday Worship', 'Communion Sunday']);
    expect(at('2026-08-30').find((o) => o.kind === 'weekly').said).toContain('Ken McCray');
    const sweater = readThing({ kind: 'church-event', id: 's', title: 'Church Sweater Day', day: '2026-12-20' });
    expect(
      at('2026-12-20', [sweater])
        .filter((o) => o.picture)
        .map((o) => o.title)
    ).toEqual(['Sunday Worship']);
    // The one the office already has on its day keeps its own flyer and is not shown again.
    const theirs = readThing({
      kind: 'church-event',
      id: 'g',
      title: 'Meet and Greet for High School Teens',
      day: '2026-11-22',
      clock: '12:30',
      picture: 'https://x.test/own.jpg',
    });
    expect(
      at('2026-11-22', [theirs])
        .filter((o) => /meet and greet/i.test(o.title))
        .map((o) => o.picture)
    ).toEqual([theirs.picture]);
    // This list is what was. It never puts anything on a day still to come, nor gives one a picture (DR-2700).
    for (const d of ['2027-01-22', '2027-02-19', '2027-03-05', '2027-04-23', '2027-05-14']) expect(names(d), d).toEqual([]);
    expect(PUT_OUT.filter((f) => f.day > '2027-01-02')).toEqual([]);
    expect(names('2026-10-23')).toEqual(['Friday Family Fun Night: Game Night']);
    const coming = readThing({ kind: 'church-event', id: 'c', title: 'Haircuts', day: '2027-01-03', clock: '12:30', picture: 'https://x.test/cuts.jpg' });
    // No church on this calendar, no church flyers on it.
    expect(happening([], [], '2026-05-30', '2026-05-31')).toEqual([]);
    for (const f of PUT_OUT) if (f.sunday) expect(new Date(`${f.day}T12:00:00Z`).getUTCDay(), f.day).toBe(0);
    const wall = flyersOf([...happening([], weeklyServices(visitor), '2026-01-01', '2026-12-31'), ...at('2027-01-03', [coming])], '2027-01-01');
    expect(wall.coming.map((x) => x.o.title)).toEqual(['Haircuts']);
    expect(wall.been[0].o.on).toBe('2026-12-27');
    expect(new Set(wall.been.map((x) => x.o.picture)).size).toBe(wall.been.length);
  });
  it('a service shows its own flyer, a guest’s set for that hour, or Bishop Gwin; never a blank card', () => {
    const SUNDAY = { kind: 'weekly', group: 'church', title: 'Sunday Worship', clock: '11:00', picture: '' };
    const cuts = { kind: 'church-event', group: 'church', title: 'Haircuts', clock: '12:30', picture: 'cuts.jpg' };
    const guest = { kind: 'church-event', group: 'church', title: 'Pastor Guest', clock: '11:00', picture: 'guest.jpg' };
    expect(faceOf(SUNDAY, [SUNDAY, cuts])).toBe(BASIC); // Bishop Gwin is speaking: the flyer the church always uses (DR-2666)
    expect(faceOf({ ...SUNDAY, on: '2026-12-20' }).alt).toContain('Pastor Ken McCray');
    expect(faceOf({ ...SUNDAY, title: 'Bible Study' })).toBe(BISHOP);
    expect(BISHOP.src).toContain('1200'); // the whole picture, not the close crop
    for (const f of [BASIC.src, ...PUT_OUT.map((x) => `/lovecorner/sundays/${x.file}.webp`)]) expect(existsSync(`public${f}`), f).toBe(true);
    expect(faceOf(SUNDAY, [SUNDAY, cuts, guest]).src).toBe('guest.jpg');
    expect(faceOf(SUNDAY, [SUNDAY, { ...guest, off: true }])).toBe(BASIC);
    expect(faceOf(cuts, []).src).toBe('cuts.jpg');
    expect(faceOf({ kind: 'church-event', group: 'church', title: 'Office closed', picture: '' })).toBe(SEAL);
    expect(faceOf({ kind: 'bill', group: 'money', title: 'Rent', picture: '' })).toBeNull();
    for (const f of [BISHOP, SEAL])
      expect(existsSync(`${process.cwd().endsWith('app') ? '' : 'app/'}public/${f.src.slice(f.src.indexOf('lovecorner/'))}`)).toBe(true);
  });
  it('the announced one and the one on record are one event, with the flyer', () => {
    const list = happening([readThing(NIGHT)], [], '2026-12-31', '2026-12-31', announcedBy());
    expect(list).toHaveLength(1);
    expect(list[0].picture).toContain('night.jpg');
  });
});

it('whoever oversees it can read what Ari did and what people did', async () => {
  const read = async () => ({
    ok: true,
    rows: [
      {
        id: 2,
        at: '2027-01-01T02:00:00Z',
        who: 'Ari',
        did: 'left off',
        title: 'Night of Praise',
        day: '2027-01-09',
        words: 'Somebody took it off, so it was not put back.',
      },
      { id: 1, at: '2027-01-01T01:00:00Z', who: 'Olive', did: 'changed', title: 'Fest', day: '2027-01-08', words: 'was Gospel Fest' },
    ],
  });
  const box = document.createElement('div');
  await act(async () => createRoot(box).render(<CalendarRecord instance="c" read={read} />));
  expect(box.textContent).not.toContain('Olive');
  await act(async () => box.querySelector('button').click());
  expect(box.textContent).toMatch(/Ari left it off: Night of Praise.*not put back.*Olive changed: Fest.*Was Gospel Fest\./);
});
it('on a narrow phone the squares can be made big enough for the words, and it is remembered', async () => {
  const io = {
    readCalendar: async () => ({
      ok: true,
      things: [readThing({ kind: 'church-event', id: 'o', title: 'Women’s Fellowship', day: '2026-12-19', detail: 'Time: 10:30 AM' })],
      notRead: [],
    }),
    whereIMayAdd: async () => [],
  };
  const box = document.createElement('div');
  const r = createRoot(box);
  await act(async () => r.render(<LiveCalendar now="2026-12-31" io={io} services={[]} />));
  const words = () => box.querySelector('[data-words]').className;
  expect(words()).toMatch(/^hidden sm:block/);
  await act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent === 'Bigger squares').click());
  expect(words()).toMatch(/^block/);
  expect(window.localStorage.getItem('poetech.calendar.big')).toBe('yes');
  await act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent === 'Fit the whole month').click());
  expect(words()).toMatch(/^hidden/);
  await act(async () => r.unmount());
});
