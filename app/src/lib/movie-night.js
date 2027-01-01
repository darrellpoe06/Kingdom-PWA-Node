// Movie night (DR-2583, 0465): the nights that are open, the room as seats, and a person's own seats. No payment passes through
// here: a gift goes by the church's own ways to give, and the office marks it received.
import { supabase } from './supabase.js';
import { makeEvent } from './church-calendar.js';

const call = async (fn, args) => {
  try {
    const { data, error } = await supabase.rpc(fn, args);
    return error ? { ok: false, why: error.message || '' } : { ok: true, data };
  } catch {
    return { ok: false, why: 'offline' };
  }
};
export const openNights = () => call('movie_nights_open');
export const mySeats = (code) => call('movie_seats_mine', { p_code: code });
export const letSeatsGo = (code) => call('movie_seats_let_go', { p_code: code });
export const whoIsComing = (night) => call('movie_night_list', { p_night: night });
export const roomsHeld = (instance, from, to) => call('church_rooms_held', { p_instance: instance, p_from: from, p_to: to });
export const markHold = (hold, what, cents = null) => call('movie_hold_mark', { p_hold: hold, p_what: what, p_cents: cents });
export async function askForSeats({ night, name, reach, seats, people, giftCents }) {
  const r = await call('movie_seats_ask', { p_night: night, p_name: name, p_reach: reach, p_seats: seats, p_people: people, p_gift_cents: giftCents });
  return r.ok ? r.data : { ok: false, why: 'offline' };
}

const table = async (work) => {
  try {
    const { data, error } = await work();
    return error ? { ok: false, why: error.message || '' } : { ok: true, data };
  } catch {
    return { ok: false, why: 'offline' };
  }
};
export const nightsWeKeep = (instance) =>
  table(() => supabase.from('church_movie_nights').select('*').eq('instance_id', instance).order('starts_at', { ascending: false }).limit(60));
export const causesWeKeep = (instance) =>
  table(() => supabase.from('church_movie_causes').select('*').eq('instance_id', instance).order('made_at', { ascending: false }).limit(60));
export const addCause = (instance, c) =>
  table(() =>
    supabase
      .from('church_movie_causes')
      .insert({ ...c, instance_id: instance })
      .select()
      .single()
  );
export function saveNight(instance, { id, ...n }) {
  const nights = () => supabase.from('church_movie_nights');
  return table(() =>
    id
      ? nights().update(n).eq('id', id).select().single()
      : nights()
          .insert({ ...n, instance_id: instance })
          .select()
          .single()
  );
}

/** Who said it may be shown. The yearly church license allows neither a gift for a seat nor naming the movie to the public. */
export const PERMISSIONS = Object.freeze([
  {
    key: 'event_license',
    name: 'A license for this one showing',
    note: 'From the company that licenses the movie, such as Swank. Ask them to cover gifts for seats and naming the movie to the public.',
  },
  {
    key: 'church_license',
    name: 'The yearly church license (CVLI)',
    note: 'It covers showing the movie, but not a gift for a seat and not naming the movie to the public. Seats will be free, and the page will say “Movie night”.',
  },
  { key: 'maker_said_yes', name: 'The people who made it said yes', note: 'Keep what they wrote.' },
  { key: 'public_domain', name: 'It belongs to everybody now', note: 'An old movie whose copyright has ended. Write down where you checked.' },
  { key: 'ours', name: 'We made it', note: 'The church’s own film, with music the church may use.' },
]);
/** What the database said, in plain words. */
export function plainWhy(why = '') {
  if (/^permission/.test(why)) return 'Choose who gave permission to show the movie, and write down the license number or where it is kept.';
  if (/^church_license/.test(why))
    return 'The yearly church license does not cover a gift for a seat or naming the movie. Set the gift to $0 and leave the name off, or get a license for this one showing.';
  if (/^room/.test(why)) return 'Set the rows and seats first.';
  if (/^cause/.test(why)) return 'Choose what the gifts are for.';
  if (/^clash/.test(why)) return `${why.replace(/^clash:\s*/, '')} already has that room at that time. Pick another time, another day, or the other building.`;
  if (/^held/.test(why)) return 'Somebody already has a seat you took out. Let that person’s seats go first, or leave the seat in.';
  if (/^gone/.test(why)) return 'Those seats were given to somebody else after the time ran out. Speak with them about another seat.';
  return 'That did not go through. Please try again.';
}
export const WHY = Object.freeze({
  taken: 'Somebody just took one of those seats. It is marked now. Please pick another.',
  who: 'Please give your name, and a cell number or email.',
  many: 'One person can hold up to 10 seats for a night.',
  gift: 'That is less than the gift for that many seats.',
  seat: 'That seat is not open. Please pick another.',
  rest: 'Many people are asking at once. Please try again in a few minutes.',
  closed: 'This movie night is not taking seats now.',
  offline: 'We could not reach the church’s list. Nothing was held. Please try again.',
});

const same = (seats, rows) => Array(rows).fill(seats);
/** The most people a room may hold, from the sign on its wall: "Sanctuary and mezzanine total occupants 903" (photo, December 31, 2026). */
export const MOST_PEOPLE = Object.freeze({ 'north-sanctuary': 903 });
/**
 * The sanctuary as it was set up on December 31, 2026, counted seat by seat from photos taken from both ends of the balcony (DR-2614).
 * Sides are as somebody in a seat sees them, facing the screen, and rows run front to back. `up`: in the balcony, behind the rest.
 * The loose chairs by the doors, on the platform and at the ends of the balcony are not counted.
 */
export const COUNTED = Object.freeze({
  'north-sanctuary': {
    words:
      'Counted from photos of December 31, 2026: 513 chairs in rows, 453 downstairs and 60 in the balcony. Chairs can be added or taken out below, row by row.',
    look: 'sanctuary', // drawn as it is: lib/room-plan.js
    sections: [
      { name: 'Left side', rows: [7, 6, ...same(7, 10), 6, 6, 6], at: [-16.4, 1.6], turn: 9, cross: 13 },
      { name: 'Left middle', rows: same(9, 14), at: [-6.3, 0], turn: 3 },
      { name: 'Right middle', rows: [...same(9, 12), 8, 8], at: [6.3, 0], turn: -3 },
      { name: 'Right side', rows: [...same(7, 12), 6, 6, 6], at: [16.4, 1.6], turn: -9, cross: 13 },
      { name: 'Balcony left', rows: [10, 10, 11], at: [-6.6, 26.2], up: true },
      { name: 'Balcony right', rows: [10, 10, 9], at: [6.6, 26.2], up: true },
    ],
  },
});

const EXTRA = 'Extra chairs';
/** The chairs brought in for one night, kept as a part of their own so they never join the usual chairs (DR-2625). */
export const extraChairs = (room) => (room?.sections || []).filter((s) => s.extra).reduce((n, s) => n + s.rows.reduce((a, b) => a + b, 0), 0);
/** The same room with no extra chairs. A seat's number holds its part's place, so closed and wheelchair seats move with their part. */
export function usualRoom(room) {
  const all = room?.sections || [];
  const now = new Map();
  all.forEach((s, i) => !s.extra && now.set(i + 1, now.size + 1));
  const moved = (ids) =>
    (ids || []).flatMap((id) => {
      const [s, ...rest] = String(id).split('-');
      return now.has(Number(s)) ? [[now.get(Number(s)), ...rest].join('-')] : [];
    });
  return { ...room, sections: all.filter((s) => !s.extra), off: moved(room?.off), wheel: moved(room?.wheel) };
}
/** The room with this many extra chairs, in rows of ten behind the rest. None takes them out again. */
export function withExtraChairs(room, count) {
  const base = usualRoom(room);
  const n = Math.min(600, Math.max(0, Math.floor(Number(count) || 0)));
  if (!n) return base;
  const rows = Array.from({ length: Math.ceil(n / 10) }, (_, i) => Math.min(10, n - i * 10));
  return { ...base, sections: [...base.sections, { name: EXTRA, rows, extra: true }] };
}
/** The chairs as they stand every week: how this room was last set, without that night's extras, or else as they were counted. */
export function roomAsItIs(space, last) {
  const usual = usualRoom(last);
  if (usual.sections.length) return usual;
  const counted = COUNTED[space];
  return counted ? { look: counted.look, sections: counted.sections.map((s) => ({ ...s, rows: [...s.rows] })), off: [], wheel: [] } : { sections: [] };
}

/** 0 is A, 25 is Z, 26 is AA. */
export const rowLetter = (i) => (i >= 26 ? rowLetter(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));
/** The room as it is drawn: each part, its rows, and each seat with whether it can be picked. */
export function drawRoom(room, taken = []) {
  const gone = new Set(taken);
  const off = new Set(room?.off || []);
  const wheel = new Set(room?.wheel || []);
  return (room?.sections || []).map((s, si) => ({
    name: s.name || `Part ${si + 1}`,
    up: !!s.up,
    rows: (s.rows || []).map((count, ri) => ({
      letter: rowLetter(ri),
      seats: Array.from({ length: count }, (_, k) => {
        const id = `${si + 1}-${ri + 1}-${k + 1}`;
        return { id, number: k + 1, state: off.has(id) ? 'off' : gone.has(id) ? 'taken' : 'open', wheel: wheel.has(id) };
      }),
    })),
  }));
}
/** '1-2-3' as a person says it: 'Left, row B, seat 3'. */
export function seatWords(room, id) {
  const [s, r, k] = String(id).split('-').map(Number);
  return `${room?.sections?.[s - 1]?.name || `Part ${s}`}, row ${rowLetter(r - 1)}, seat ${k}`;
}
/** Several seats, short: 'Left middle, row D, seats 4 and 5'. */
export function seatsWords(room, ids) {
  const rows = new Map();
  for (const id of ids) {
    const [s, r, k] = String(id).split('-').map(Number);
    rows.set(`${s}-${r}`, [...(rows.get(`${s}-${r}`) || []), k]);
  }
  return [...rows]
    .map(([at, seats]) => {
      const [first, ...more] = seats.sort((a, b) => a - b);
      const last = more.pop();
      const where = seatWords(room, `${at}-${first}`);
      return last ? where.replace(/seat (\d+)$/, `seats ${[first, ...more].join(', ')} and ${last}`) : where;
    })
    .join('; ');
}
export function countRoom(room, taken = []) {
  const all = drawRoom(room, taken)
    .flatMap((s) => s.rows.flatMap((r) => r.seats))
    .filter((s) => s.state !== 'off');
  return { all: all.length, open: all.filter((s) => s.state === 'open').length };
}
/** '10, 12 12' is three rows. Anything that is not 1 to 60 is left out. */
export const readRows = (text) =>
  (String(text).match(/\d+/g) || [])
    .map(Number)
    .filter((n) => n >= 1 && n <= 60)
    .slice(0, 60);

export const money = (cents) => (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: cents % 100 ? 2 : 0 });
/** '7.50' is 750; what is not an amount is null. */
export function readMoney(text) {
  const t = String(text).replace(/[$,\s]/g, '');
  return /^\d+(\.\d{1,2})?$/.test(t) ? Math.round(Number(t) * 100) : null;
}
const ZONE = 'America/Chicago';
export const nightWords = (at) =>
  new Date(at).toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: ZONE });
/** A church night is in the church's own time, wherever the phone is. */
export function churchTime(day, time) {
  const guess = new Date(`${day}T${time}:00Z`);
  if (Number.isNaN(guess.getTime())) return null;
  const seen = (d) => {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', {
        timeZone: ZONE,
        hourCycle: 'h23',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
        .formatToParts(d)
        .map((x) => [x.type, x.value])
    );
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  };
  const first = new Date(guess.getTime() + (guess.getTime() - seen(guess)));
  return new Date(first.getTime() + (guess.getTime() - seen(first))).toISOString();
}
export function churchDayAndTime(at) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: ZONE,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
      .formatToParts(new Date(at))
      .map((x) => [x.type, x.value])
  );
  return { day: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

const clock = (at) => new Date(at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: ZONE });
const KIND = { service: 'Service', rental: 'Rental', movie: 'Movie night' };
const sameRoom = (a, b) => a === b || (a.split('-')[0] === b.split('-')[0] && (a.endsWith('-whole') || b.endsWith('-whole')));
/** What else is on a day, each with whether it is in this room at this time. `night` is { id, starts, minutes, space }. */
export function dayBeside(held, day, night) {
  const from = night.starts ? new Date(night.starts).getTime() : NaN;
  const to = from + (Number(night.minutes) || 180) * 60000;
  return (held || [])
    .filter((h) => h.id !== night.id && churchDayAndTime(h.starts).day === day)
    .map((h) => ({
      ...h,
      words: `${clock(h.starts)} to ${clock(h.ends)} · ${h.title} (${KIND[h.kind]}${h.sure ? '' : ', not settled yet'})`,
      clash: sameRoom(h.space, night.space) && new Date(h.starts).getTime() < to && new Date(h.ends).getTime() > from,
    }));
}
/** Services and movie nights in the shape Campus Rentals checks, so nobody is given a room the church is using. */
export function heldAsBookings(rows) {
  return (rows || [])
    .filter((h) => h.kind !== 'rental' && h.sure)
    .map((h) => {
      const a = churchDayAndTime(h.starts);
      const b = churchDayAndTime(h.ends);
      return {
        id: `${h.kind}-${h.id}`,
        campus: h.space.split('-')[0],
        spaceId: h.space,
        eventTitle: h.title,
        requesterName: 'The church',
        eventType: KIND[h.kind],
        eventDate: a.day,
        startTime: a.time,
        endTime: b.day > a.day ? '23:59' : b.time,
        status: 'scheduled',
      };
    });
}
/** The open nights as events on the church calendar. */
export const nightsAsEvents = (nights) =>
  (nights || [])
    .filter((n) => n.status === 'open')
    .map((n) =>
      makeEvent({
        id: `movie-${n.id}`,
        name: n.title,
        date: churchDayAndTime(n.starts_at).day,
        time: clock(n.starts_at),
        place: n.place,
        detail: 'Pick your seat under Movie Night.',
        source: 'movie',
      })
    )
    .filter(Boolean);

const KEPT = 'poetech.movie.codes';
export function keptCodes() {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEPT) || '[]');
    return Array.isArray(v) ? v.filter((c) => typeof c === 'string').slice(0, 12) : [];
  } catch {
    return [];
  }
}
export function keepCode(code, on = true) {
  const next = [...(on ? [code] : []), ...keptCodes().filter((c) => c !== code)].slice(0, 12);
  try {
    window.localStorage.setItem(KEPT, JSON.stringify(next));
  } catch {
    /* the code is on the screen, and the person was told to keep it */
  }
  return next;
}
