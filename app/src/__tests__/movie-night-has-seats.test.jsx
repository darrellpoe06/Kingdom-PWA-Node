// Movie night (DR-2583): the exact seat, a gift toward a cause, and nobody turned away.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MovieNight from '../components/movie/MovieNight.jsx';
import MovieOffice from '../components/movie/MovieOffice.jsx';
import SeatMap, { WhereYouSit } from '../components/movie/SeatMap.jsx';
import { planOf } from '../lib/room-plan.js';
import { bookingConflicts } from '../lib/venue-rental.js';
import {
  COUNTED,
  dayBeside,
  heldAsBookings,
  nightsAsEvents,
  churchDayAndTime,
  churchTime,
  countRoom,
  keptCodes,
  plainWhy,
  readMoney,
  readRows,
  rowLetter,
  seatWords,
  seatsWords,
  roomAsItIs,
  usualRoom,
  withExtraChairs,
} from '../lib/movie-night.js';

vi.mock('../lib/movie-vote.js', async (real) => ({ ...(await real()), picks: async () => ({ ok: true, data: [] }), allPicks: async () => ({ ok: true, data: [] }) }));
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
    expect(box.querySelector('[data-testid="seat-cart"]').textContent).toContain('2 seats: Left, row A, seats 1 and 2');
    expect(button('Left · 3 open · 2 yours')).toBeTruthy();
    expect(button('Hold my seats')).toBeUndefined();
    await press(button('Continue'));
    await type(field('Your name'), 'Ann');
    await type(field('Your cell'), '2175550101');
    await press(button('Hold my seats'));
    expect(api.askForSeats).toHaveBeenCalledWith({ night: 'n1', name: 'Ann', reach: '2175550101', seats: ['1-1-1', '1-1-2'], people: 2, giftCents: 1000 });
    expect(box.querySelector('[data-testid="held"]').textContent).toContain('ABCD2345');
    expect(keptCodes()).toEqual(['ABCD2345']);
    const mine = box.querySelector('[data-testid="my-seats"]').textContent;
    expect(mine).toContain('Left, row A, seats 1 and 2');
    expect(mine).toContain('Give $10');
    expect(box.querySelector('[data-testid="ticket"]').textContent).toContain('ABCD2345Show this at the door.');
    const where = box.querySelector('[data-testid="where-you-sit"]');
    expect([...where.querySelectorAll('[data-dot]')].filter((d) => d.className.includes('bg-[#1A1815]')).map((d) => d.dataset.dot)).toEqual(['1-1-1', '1-1-2']);
    expect([...box.querySelectorAll('[data-testid="how-to-give"] a')].map((a) => a.textContent)).toEqual(['Zelle', 'Cash App', 'Givelify', 'PayPal']);
  });
  it('does not send less than the gift, and lets a person give more', async () => {
    const api = make();
    await show(<MovieNight api={api} />);
    expect(button('Continue').disabled).toBe(true);
    await press(seat('1-1-1'));
    await press(button('Continue'));
    await press(button('Change my seats'));
    expect(seat('1-1-1').getAttribute('aria-pressed')).toBe('true');
    await press(button('Continue'));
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
    await press(button('Continue'));
    await press(button('Hold my seats'));
    expect(box.querySelector('[role="alert"]').textContent).toContain('just took one');
    expect(seat('1-1-2').getAttribute('aria-pressed')).toBe('true');
    expect(seat('1-1-1').getAttribute('aria-pressed')).toBe('false');
    expect(api.openNights).toHaveBeenCalledTimes(2);
  });
  it('says several seats the short way', () => {
    expect(seatsWords(room, ['1-1-2', '1-1-1', '1-1-3', '2-1-1'])).toBe('Left, row A, seats 1, 2 and 3; Right, row A, seat 1');
  });
  it('draws the whole room at once: every seat, which are gone, and which are mine', async () => {
    await show(<MovieNight api={make()} />);
    await press(seat('1-1-1'));
    const dot = (id) => box.querySelector(`[data-dot="${id}"]`).className;
    expect(box.querySelectorAll('[data-dot]')).toHaveLength(7);
    expect(dot('1-1-1')).toContain('bg-[#1A1815]');
    expect(dot('1-1-3')).toContain('bg-[#8A857C]');
    expect(dot('2-1-2')).toContain('border');
  });
  it('on a wide screen shows every seat in the house at once, larger or smaller', async () => {
    globalThis.ResizeObserver = class {
      constructor(f) {
        this.f = f;
      }
      observe() {
        this.f([{ contentRect: { width: 700 } }]);
      }
      disconnect() {}
    };
    await show(<MovieNight api={make()} />);
    delete globalThis.ResizeObserver;
    expect(box.querySelectorAll('[data-seat]')).toHaveLength(7);
    await press(seat('1-1-1'));
    await press(seat('2-1-1'));
    expect(box.querySelector('[data-testid="seat-cart"]').textContent).toContain('Left, row A, seat 1; Right, row A, seat 1');
    const was = parseInt(seat('1-1-1').style.width, 10);
    await press(box.querySelector('[aria-label="Larger seats"]'));
    expect(parseInt(seat('1-1-1').style.width, 10)).toBe(was + 8);
  });
  it('says how full it is, and that it is full', async () => {
    await show(<MovieNight api={make()} />);
    expect(box.querySelector('[aria-label="1 of 6 seats are held"]')).toBeTruthy();
    const taken = ['1-1-1', '1-1-2', '1-1-3', '1-2-1', '2-1-1', '2-1-2'];
    await show(<MovieNight key="full" api={make({ openNights: async () => ({ ok: true, data: [{ ...night, taken }] }) })} />);
    expect(box.textContent).toContain('Every seat is held. All 6 are taken.');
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

const held = [
  { id: 's', kind: 'service', title: 'Sunday Service', space: 'north-sanctuary', starts: '2027-01-10T17:00:00Z', ends: '2027-01-10T19:30:00Z', sure: true },
  { id: 'r', kind: 'rental', title: 'A dinner', space: 'south-fellowship', starts: '2027-01-11T00:00:00Z', ends: '2027-01-11T03:00:00Z', sure: true },
  { id: 'm', kind: 'movie', title: 'Late movie', space: 'north-sanctuary', starts: '2027-01-13T04:00:00Z', ends: '2027-01-13T07:00:00Z', sure: true },
];
describe('one calendar for both buildings', () => {
  const at = (time, space = 'north-sanctuary') =>
    dayBeside(held, '2027-01-10', { starts: churchTime('2027-01-10', time), minutes: 180, space })
      .filter((r) => r.clash)
      .map((r) => r.title);
  it('service at 11 and a movie at 6 the same day is fine; the same room at the same time is not', () => {
    expect(at('18:00')).toEqual([]);
    expect(at('12:00')).toEqual(['Sunday Service']);
    expect(at('12:00', 'south-sanctuary')).toEqual([]);
    expect(at('19:00', 'south-fellowship')).toEqual(['A dinner']);
    expect(dayBeside(held, '2027-01-10', { minutes: 180, space: 'north-sanctuary' })[0].words).toBe('11:00 AM to 1:30 PM · Sunday Service (Service)');
  });
  it('Campus Rentals is stopped by a service or a movie night, and never by its own rental twice', () => {
    const ours = heldAsBookings(held);
    expect(ours.map((b) => b.id)).toEqual(['service-s', 'movie-m']);
    expect(ours[1]).toMatchObject({ eventDate: '2027-01-12', startTime: '22:00', endTime: '23:59' });
    const rent = (startTime, endTime, spaceId = 'north-sanctuary') =>
      bookingConflicts(ours, { id: 'x', campus: spaceId.split('-')[0], spaceId, eventDate: '2027-01-10', startTime, endTime, status: 'requested' }).length;
    expect([rent('12:00', '14:00'), rent('12:00', '14:00', 'north-whole'), rent('14:00', '16:00'), rent('12:00', '14:00', 'south-sanctuary')]).toEqual([
      1, 1, 0, 0,
    ]);
  });
  it('an open night is on the church calendar', () => {
    expect(nightsAsEvents([night, { ...night, id: 'n2', status: 'called_off' }])).toMatchObject([
      { id: 'movie-n1', name: 'Movie night', date: '2027-01-12', time: '7:00 PM' },
    ]);
  });
});

describe('running it', () => {
  const kept = {
    ...night,
    space: 'north-sanctuary',
    minutes: 180,
    title: 'The Movie',
    permission: 'event_license',
    permission_note: '1',
    cause_id: 'c1',
    hold_hours: 24,
  };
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
    roomsHeld: async () => ({ ok: true, data: held }),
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
  it('starts the sanctuary with the chairs counted from his pictures, and chairs can be added up to what the sign on the wall allows', async () => {
    const api = office({ nightsWeKeep: async () => ({ ok: true, data: [] }) });
    await show(<MovieOffice api={api} isOffice />);
    await press(button('Plan a movie night'));
    // Nobody counts a chair: the room is there when the form opens, and so is its map (DR-2625).
    expect(box.textContent).toContain('The room: 513 seats');
    expect(box.textContent).toContain('The sign on the wall allows 903 people in this room, balcony included.');
    expect(box.querySelector('[data-testid="movie-room"]').textContent).toContain('Left middle');
    expect(button('Put the counted chairs back')).toBeUndefined();
    expect([...box.querySelectorAll('[aria-label="Which part of the room"] button')].map((b) => b.textContent)).toEqual(['Left side · 101 open', 'Left middle · 126 open', 'Right middle · 124 open', 'Right side · 102 open', 'Balcony left · 31 open', 'Balcony right · 29 open']);
    const rows = [...box.querySelectorAll('input')].filter((i) => i.placeholder === '10, 10, 12');
    await type(rows[5], '10, 10, 9, 5');
    expect(box.textContent).toContain('The room: 518 seats');
    await type(rows[5], Array(8).fill(60).join(', '));
    expect(box.textContent).toContain('Take out 61 seats.');
    await type(field('The movie'), 'The Movie');
    await type(field('Day'), '2027-01-12');
    api.saveNight.mockClear();
    await press(button('Open it for seats'));
    expect(api.saveNight).not.toHaveBeenCalled();
    expect(box.textContent).toContain('more seats than the 903 people');
  });
  it('the same chairs every week: extra chairs are one number, for one night, and the next night has the usual ones', async () => {
    const api = office({ nightsWeKeep: async () => ({ ok: true, data: [] }) });
    await show(<MovieOffice api={api} isOffice />);
    await press(button('Plan a movie night'));
    await type(field('Extra chairs brought in, if any'), '25');
    expect(box.textContent).toContain('The room: 538 seats');
    await type(field('The movie'), 'The Movie');
    await type(field('Day'), '2027-01-12');
    await press(button('Open it for seats'));
    const room = api.saveNight.mock.calls[0][1].room;
    expect(room.sections).toHaveLength(7);
    expect(room.sections[6]).toEqual({ name: 'Extra chairs', rows: [10, 10, 5], extra: true });
    expect(countRoom(roomAsItIs('north-sanctuary', room)).all).toBe(513);
    expect(countRoom(withExtraChairs(room, 0)).all).toBe(513);
    expect(countRoom(withExtraChairs(room, '')).all).toBe(513);
    // A seat closed for good stays closed, and one closed among the extras goes with them.
    expect(usualRoom({ sections: [{ name: 'x', rows: [3], extra: true }, { name: 'y', rows: [4] }], off: ['1-1-1', '2-1-4'] })).toMatchObject({ sections: [{ name: 'y' }], off: ['1-1-4'] });
  });
  it('a night saved with no chairs opens with the chairs that are there', async () => {
    const api = office({ nightsWeKeep: async () => ({ ok: true, data: [{ ...kept, space: 'north-sanctuary', status: 'draft', room: { sections: [] } }] }) });
    await show(<MovieOffice api={api} isOffice />);
    await press(button('Change it'));
    expect(box.textContent).toContain('The room: 513 seats');
  });
  it('shows the day, says when a room is taken, and picks another day', async () => {
    const church = { services: [{ id: 'w', day: 'Wednesday', time: '6:00 PM', label: 'Bible Study' }] };
    await show(<MovieOffice api={office()} church={church} isOffice />);
    await press(button('Plan a movie night'));
    const plan = () => box.querySelector('[data-testid="day-plan"]').textContent;
    await type(field('Day'), '2027-01-10');
    await type(field('Time'), '12:00');
    expect(plan()).toContain('The same room at the same time.');
    await type(field('Time'), '18:00');
    expect(plan()).toContain('Nothing is in that room at that time.');
    expect(plan()).toContain('E-MEG');
    // The regular calendar: the service is on its square, and a square tapped is the day chosen (DR-2626).
    const square = (d) => box.querySelector(`[data-testid="calendar-month"] [aria-label^="${d}"]`);
    expect(square('Sunday, January 10, 2027').getAttribute('aria-label')).not.toContain(' 0 things');
    await press(square('Wednesday, January 13, 2027'));
    expect(field('Day').value).toBe('2027-01-13');
    expect(box.querySelector('[data-testid="calendar-open-day"]').textContent).toContain('Bible Study');
    await press(button('List'));
    const next = [...box.querySelectorAll('[data-testid="day-plan"] li')].find((l) => l.textContent.includes('Bible Study'));
    await press(next.querySelector('button'));
    expect(plan()).toContain('Bible Study (every week)');
    expect(plainWhy('clash: Sunday Service')).toContain('Sunday Service already has that room');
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

describe('the sanctuary is drawn as it looks (DR-2614)', () => {
  const room = COUNTED['north-sanctuary'];
  it('every chair has its own place, none on another, and the parts stand where they do in the room', () => {
    const plan = planOf(room);
    const seats = plan.parts.flatMap((p) => p.seats);
    expect(seats).toHaveLength(513);
    let near = Infinity;
    seats.forEach((a, i) => seats.slice(i + 1).forEach((b) => (near = Math.min(near, Math.hypot(a.x - b.x, a.y - b.y)))));
    expect(near).toBeGreaterThan(0.99);
    const x = plan.parts.map((p) => p.box.x);
    expect(x[0] < x[1] && x[1] < x[2] && x[2] < x[3]).toBe(true);
    const lowest = Math.max(...plan.parts.slice(0, 4).flatMap((p) => p.seats.map((s) => s.y)));
    expect(plan.parts[4].seats[0].y).toBeGreaterThan(lowest);
    // The main doors, where most people come in: at the back on both sides, touching no chair.
    const main = plan.around.filter((o) => o.words === 'Main doors');
    expect(main.map((o) => Math.sign(o.x + o.w / 2))).toEqual([-1, 1]);
    for (const o of main) expect(o.y).toBeGreaterThan(lowest);
    // Three doors on each side, the restrooms, and nothing drawn on a chair.
    expect(plan.around.filter((o) => o.is === 'door')).toHaveLength(6);
    const rest = plan.around.filter((o) => o.words === 'Restrooms');
    expect(rest).toHaveLength(4);
    // The front two are outside the side doors, farther from the middle than the door and beside it, never behind the platform.
    const beside = plan.around.filter((o) => o.words === 'Door' && o.turn);
    rest.slice(0, 2).forEach((r, k) => {
      expect(Math.abs(r.x + r.w / 2)).toBeGreaterThan(Math.abs(beside[k].x + beside[k].w / 2));
      expect(r.y < beside[k].y + beside[k].h && r.y + r.h > beside[k].y).toBe(true);
      expect(r.y).toBeGreaterThan(plan.around.find((o) => o.is === 'floor').y + 5.4);
    });
    for (const o of plan.around) {
      expect(seats.some((s) => s.x > o.x - 0.5 && s.x < o.x + o.w + 0.5 && s.y > o.y - 0.5 && s.y < o.y + o.h + 0.5), o.words || o.is).toBe(false);
    }
  });
  it('a part the office adds still shows, and a room nobody described is drawn as before', () => {
    const more = planOf({ ...room, sections: [...room.sections, { name: 'Folding chairs', rows: [8] }] });
    expect(more.parts[6].seats).toHaveLength(8);
    expect(more.top + more.high).toBeGreaterThan(more.parts[6].seats[0].y);
    expect(planOf({ sections: [{ name: 'Left', rows: [4] }] })).toBeNull();
  });
  it('a tap on a part of the picture opens its rows, and the ticket shows the same room', async () => {
    await show(<SeatMap room={room} />);
    await act(async () => box.querySelector('[data-part="4"]').dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(seat('5-1-1')).toBeTruthy();
    await show(<WhereYouSit room={room} seats={['4-2-3']} />);
    expect(box.querySelector('[data-testid="room-picture"]')).toBeTruthy();
    expect(box.querySelectorAll('[data-around]').length).toBeGreaterThan(8);
  });
});

describe('before a movie night is set (DR-2622)', () => {
  const none = () => make({ openNights: vi.fn(async () => ({ ok: true, data: [] })) });
  it('anybody can see the seats and what one is called, and nothing is asked for', async () => {
    const api = none();
    await show(<MovieNight api={api} />);
    expect(box.textContent).toContain('513 seats in the main sanctuary');
    expect(box.querySelector('[data-testid="practice-night"]')).toBeNull();
    await press(button('See the seats'));
    await press(seat('2-1-1'));
    expect(box.textContent).toContain('You would sit in Left middle, row A, seat 1');
    expect(api.askForSeats).not.toHaveBeenCalled();
  });
  it('the room is not shown twice once a night is open', async () => {
    await show(<MovieNight api={make()} />);
    expect(box.querySelector('[data-testid="see-the-seats"]')).toBeNull();
  });
  it('whoever runs it goes from a seat to a ticket, and nothing leaves the page', async () => {
    const api = none();
    const office = new Proxy({}, { get: () => async () => ({ ok: true, data: [] }) });
    await show(<MovieNight api={api} canRun office={office} />);
    await press(button('Practice with a $5 gift'));
    const near = () => box.querySelector('[data-testid="practice-night"]');
    const inside = (words) => [...near().querySelectorAll('button')].find((b) => b.textContent.trim() === words);
    await press(near().querySelector('[data-seat="2-1-1"]'));
    await press(inside('Continue'));
    await press(inside('Hold my seats'));
    expect(near().textContent).toContain('Please give your name');
    const fields = near().querySelectorAll('input');
    await type(field('Your name'), 'Sis. Example');
    await type(field('Your cell number'), '217-555-0100');
    expect(fields.length).toBeGreaterThan(0);
    await press(inside('Hold my seats'));
    expect(near().querySelector('[data-testid="ticket"]').textContent).toContain('TRY001');
    expect(near().querySelectorAll('a')).toHaveLength(0);
    await press(inside('Practice: the gift came'));
    expect(near().textContent).toContain('Your gift came. The seats are yours.');
    expect(near().querySelector('[data-seat="2-1-1"]').disabled).toBe(true);
    await press(inside('End the practice'));
    expect(near().querySelector('[data-testid="ticket"]')).toBeNull();
    expect(api.askForSeats).not.toHaveBeenCalled();
    expect(api.mySeats).not.toHaveBeenCalled();
    expect(keptCodes()).toEqual([]);
  });
});
