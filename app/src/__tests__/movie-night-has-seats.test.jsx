// Movie night (DR-2583): the exact seat, a gift toward a cause, and nobody turned away.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MovieNight from '../components/movie/MovieNight.jsx';
import MovieOffice from '../components/movie/MovieOffice.jsx';
import { churchDayAndTime, churchTime, countRoom, keptCodes, plainWhy, readMoney, readRows, rowLetter, seatWords } from '../lib/movie-night.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const room = {
  sections: [
    { name: 'Left', rows: [3, 2] },
    { name: 'Right', rows: [2] },
  ],
  off: ['1-2-2'],
  wheel: ['1-1-1'],
};
const night = {
  id: 'n1',
  title: 'Movie night',
  about: '',
  starts_at: '2027-01-13T01:00:00Z',
  place: 'Main sanctuary',
  room,
  min_cents: 500,
  status: 'open',
  taken: ['1-1-3'],
  cause: { name: 'A bigger screen', why: '', goal_cents: 100000, got_cents: 2500 },
};
let box, root;
beforeEach(() => {
  window.localStorage.clear();
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});
const show = (el) => act(async () => root.render(el));
const button = (words) => [...box.querySelectorAll('button')].find((b) => b.textContent.trim() === words);
const press = (b) => act(async () => b.click());
const seat = (id) => box.querySelector(`[data-seat="${id}"]`);
const field = (words) => [...box.querySelectorAll('label')].find((l) => l.textContent.trim().startsWith(words)).querySelector('input, select, textarea');
const type = (el, value) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
const make = (over = {}) => ({
  openNights: vi.fn(async () => ({ ok: true, data: [night] })),
  askForSeats: vi.fn(async () => ({ ok: true, code: 'ABCD2345' })),
  mySeats: vi.fn(async (code) => ({
    ok: true,
    data: {
      code,
      title: 'Movie night',
      starts_at: night.starts_at,
      room,
      people: 2,
      seats: ['1-1-1', '1-1-2'],
      gift_cents: 1000,
      until: '2027-01-02T01:00:00Z',
      state: 'waiting',
    },
  })),
  letSeatsGo: vi.fn(async () => ({ ok: true, data: true })),
  ...over,
});

describe('the room', () => {
  it('is rows a person can say, and counts only seats that are used', () => {
    expect([0, 25, 26, 51, 52].map(rowLetter)).toEqual(['A', 'Z', 'AA', 'AZ', 'BA']);
    expect(seatWords(room, '2-1-2')).toBe('Right, row A, seat 2');
    expect(countRoom(room, night.taken)).toEqual({ all: 6, open: 5 });
    expect(readRows('10, 12 x 99\n8')).toEqual([10, 12, 8]);
  });
  it('is in the church’s own time, in winter and in summer', () => {
    expect(churchTime('2027-01-12', '19:00')).toBe('2027-01-13T01:00:00.000Z');
    expect(churchTime('2027-07-13', '19:00')).toBe('2027-07-14T00:00:00.000Z');
    expect(churchDayAndTime('2027-07-14T00:00:00.000Z')).toEqual({ day: '2027-07-13', time: '19:00' });
    expect(churchTime('', '19:00')).toBeNull();
  });
  it('reads an amount, and nothing that is not one', () => {
    expect(['5', '$7.50', '1,000', 'five', ''].map(readMoney)).toEqual([500, 750, 100000, null, null]);
  });
});

describe('picking a seat', () => {
  it('holds the exact seats, says the gift, and keeps the code', async () => {
    const api = make();
    await show(<MovieNight api={api} />);
    expect(box.textContent).toContain('5 of 6 seats are open');
    expect(box.textContent).toContain('$25 received of $1,000');
    expect(seat('1-1-3').disabled).toBe(true);
    expect(seat('1-2-2').disabled).toBe(true);
    await press(seat('1-1-1'));
    await press(seat('1-1-2'));
    await press(button('Right · 2 open'));
    await press(seat('2-1-1'));
    await press(seat('2-1-1'));
    await type(field('Your name'), 'Ann');
    await type(field('Your cell'), '2175550101');
    await press(button('Hold my seats'));
    expect(api.askForSeats).toHaveBeenCalledWith({ night: 'n1', name: 'Ann', reach: '2175550101', seats: ['1-1-1', '1-1-2'], people: 2, giftCents: 1000 });
    expect(box.querySelector('[data-testid="held"]').textContent).toContain('ABCD2345');
    expect(keptCodes()).toEqual(['ABCD2345']);
    const mine = box.querySelector('[data-testid="my-seats"]').textContent;
    expect(mine).toContain('Left, row A, seat 1; Left, row A, seat 2');
    expect(mine).toContain('Give $10');
    expect([...box.querySelectorAll('[data-testid="how-to-give"] a')].map((a) => a.textContent)).toEqual(['Zelle', 'Cash App', 'Givelify', 'PayPal']);
  });
  it('does not send less than the gift, and lets a person give more', async () => {
    const api = make();
    await show(<MovieNight api={api} />);
    await press(seat('1-1-1'));
    await type(field('Your gift'), '4');
    await press(button('Hold my seats'));
    expect(api.askForSeats).not.toHaveBeenCalled();
    expect(box.querySelector('[role="alert"]').textContent).toContain('$5 or more');
    await type(field('Your gift'), '20');
    await press(button('Hold my seats'));
    expect(api.askForSeats.mock.calls[0][0].giftCents).toBe(2000);
  });
  it('says so when somebody else was first, and drops only that seat', async () => {
    const api = make({ askForSeats: vi.fn(async () => ({ ok: false, why: 'taken', seats: ['1-1-1'] })) });
    await show(<MovieNight api={api} />);
    await press(seat('1-1-1'));
    await press(seat('1-1-2'));
    await press(button('Hold my seats'));
    expect(box.querySelector('[role="alert"]').textContent).toContain('just took one');
    expect(seat('1-1-2').getAttribute('aria-pressed')).toBe('true');
    expect(seat('1-1-1').getAttribute('aria-pressed')).toBe('false');
    expect(api.openNights).toHaveBeenCalledTimes(2);
  });
  it('turns nobody away for not giving', async () => {
    const api = make();
    await show(<MovieNight api={api} />);
    await press(button('Come without giving'));
    expect(box.textContent).toContain('Everybody is welcome');
    await type(field('How many'), '4');
    await press(button('Tell them we are coming'));
    expect(api.askForSeats.mock.calls[0][0]).toMatchObject({ seats: [], people: 4, giftCents: 0 });
  });
  it('says what is true with nothing open, and when it could not ask', async () => {
    await show(<MovieNight api={make({ openNights: async () => ({ ok: true, data: [] }) })} />);
    expect(box.textContent).toContain('No movie night is open yet');
    expect(box.querySelector('[data-testid="movie-office"]')).toBeNull();
    await show(<MovieNight key="2" api={make({ openNights: async () => ({ ok: false }) })} />);
    expect(box.textContent).toContain('could not reach');
    expect(box.textContent).not.toContain('No movie night is open yet');
  });
});

describe('running it', () => {
  const kept = { ...night, title: 'The Movie', permission: 'event_license', permission_note: '1', cause_id: 'c1', hold_hours: 24 };
  const rows = [
    { id: 'h1', code: 'ABCD2345', name: 'Ann', reach: '2175550101', people: 1, seats: ['1-1-3'], got: false, gift_cents: 500, until: '2027-01-02T01:00:00Z' },
  ];
  const office = (over = {}) => ({
    church: async () => 'i1',
    nightsWeKeep: async () => ({ ok: true, data: [kept] }),
    causesWeKeep: async () => ({ ok: true, data: [{ id: 'c1', name: 'A bigger screen' }] }),
    addCause: vi.fn(),
    saveNight: vi.fn(async () => ({ ok: true, data: {} })),
    whoIsComing: async () => ({ ok: true, data: rows }),
    markHold: vi.fn(async () => ({ ok: true })),
    ...over,
  });
  it('carries the room over, adds a part, and closes a seat', async () => {
    const api = office();
    await show(<MovieOffice api={api} isOffice />);
    await press(button('Plan a movie night'));
    expect(box.textContent).toContain('The room: 6 seats');
    await type(field('Rows'), '2');
    await type(field('Seats in a row'), '4');
    await press(button('Add this part of the room'));
    expect(box.textContent).toContain('The room: 14 seats');
    await press(seat('1-1-2'));
    expect(box.textContent).toContain('The room: 13 seats');
    await press(seat('1-1-2'));
    expect(box.textContent).toContain('The room: 14 seats');
    expect(seat('1-1-2').textContent).toContain('♿');
    await type(field('The movie'), 'The Movie');
    await type(field('Day'), '2027-01-12');
    await press(button('Open it for seats'));
    const sent = api.saveNight.mock.calls[0];
    expect(sent[0]).toBe('i1');
    expect(sent[1]).toMatchObject({ starts_at: '2027-01-13T01:00:00.000Z', min_cents: 500, status: 'open', room: { wheel: ['1-1-1', '1-1-2'] } });
    expect(sent[1].room.sections[2]).toEqual({ name: 'Middle', rows: [4, 4] });
  });
  it('says plainly why a night cannot open', async () => {
    await show(<MovieOffice api={office({ saveNight: async () => ({ ok: false, why: 'permission: write down who gave permission to show it' }) })} isOffice />);
    await press(button('Change it'));
    await press(button('Save'));
    expect([...box.querySelectorAll('[role="alert"]')].map((x) => x.textContent).join()).toContain('who gave permission');
    expect(plainWhy('church_license: x')).toContain('yearly church license');
  });
  it('marks a gift for the office only', async () => {
    const api = office();
    await show(<MovieOffice api={api} isOffice />);
    await press(button('Who is coming'));
    await press(button('Mark it received'));
    expect(api.markHold).toHaveBeenCalledWith('h1', 'got', 500);
    await show(<MovieOffice key="2" api={office()} />);
    await press(button('Who is coming'));
    expect(button('Mark it received')).toBeUndefined();
    expect(button('They are here')).toBeTruthy();
    expect(box.querySelector('[data-testid="who-is-coming"]').textContent).not.toContain('$');
  });
});
