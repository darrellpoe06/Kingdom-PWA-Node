// =============================================================================
// live-calendar — one calendar that fills itself from what is on record (DR-2618)
// =============================================================================
// Darrell 2026-12-31: "an actual calendar... digital, data-driven live calendar where it can coordinate and keep track of all of the
// different workflows." calendar_things() (0483) hands back everything with a day that this person may already read. Here each becomes one
// shape, a thing that repeats lands on each of its days, and the weekly services take their place beside them. Nothing is copied: a bill is
// changed in Money and the calendar shows it changed.
// Pure: days are YYYY-MM-DD, clocks are HH:MM on Champaign time, and "today" is passed in.
// =============================================================================
import { addDays, dateKey, dayOfWeek, decodeDetail, isDateKey, monthGrid, partsOf, servicesOnDate, weekStart, fromAnnounced } from './church-calendar.js';
import { CHURCH_TIME_ZONE, parseServiceTime } from './church-live.js';
import { assetSrc } from './church-site.js';
import { ministryName } from './church-ministries.js';
import { PUT_OUT } from './church-flyers-put-out.js';

/** What each kind is called, the group it sits under, and where it is changed ({ view, sub }), if that is somewhere else. */
export const KINDS = Object.freeze({
  'church-event': { group: 'church', words: 'Church event' },
  weekly: { group: 'church', words: 'Weekly service', from: 'the church’s service times', open: { view: 'church', sub: 'home' } },
  announced: { group: 'church', words: 'Church event', from: 'the church’s announcements', open: { view: 'church', sub: 'home' } },
  flyer: { group: 'church', words: 'Church event' },
  service: { group: 'church', words: 'Special service', from: 'Order of Service', open: { view: 'church', sub: 'program' } },
  movie: { group: 'church', words: 'Movie night', from: 'Movie Night', open: { view: 'church', sub: 'movies' } },
  serving: { group: 'church', words: 'Serving', from: 'Ministries', open: { view: 'church', sub: 'ministries' } },
  choir: { group: 'church', words: 'Choir', area: 'choir', from: 'Choir', open: { view: 'church', sub: 'choir' } },
  meeting: { group: 'church', words: 'Meeting', from: 'Ministries', open: { view: 'church', sub: 'ministries' } },
  clothes: { group: 'church', words: 'Clothes plan', from: 'Clothes', open: { view: 'church', sub: 'ministries' } },
  room: { group: 'church', words: 'Room rental', from: 'Campus Rentals', open: { view: 'church', sub: 'events' } },
  'church-project': { group: 'church', words: 'Church project', from: 'Projects', open: { view: 'church', sub: 'projects' } },
  conference: { group: 'church', words: 'Conference', from: 'Conference', open: { view: 'church', sub: 'conference' } },
  event: { group: 'ours', words: 'Event' },
  phone: { group: 'ours', words: 'On this phone only' },
  bill: { group: 'money', words: 'Bill', from: 'Money', open: { view: 'books', sub: 'calendar' } },
  tax: { group: 'money', words: 'Tax date', from: 'Money', open: { view: 'books', sub: 'taxes' } },
  owed: { group: 'money', words: 'Owed', from: 'Money', open: { view: 'books', sub: 'obligations' } },
  subscription: { group: 'money', words: 'Subscription', from: 'Money', open: { view: 'books', sub: 'cart' } },
  work: { group: 'homes', words: 'Work order', from: 'Poe Properties', open: { view: 'properties' } },
  rent: { group: 'homes', words: 'Rent', from: 'Poe Properties', open: { view: 'properties' } },
  application: { group: 'homes', words: 'Application', from: 'Poe Properties', open: { view: 'properties' } },
  stay: { group: 'homes', words: 'Stay', from: 'Poe Properties', open: { view: 'properties' } },
  lease: { group: 'homes', words: 'Lease', from: 'Poe Properties', open: { view: 'properties' } },
  paper: { group: 'homes', words: 'Paper', from: 'the documents', open: { view: 'properties' } },
  project: { group: 'projects', words: 'Project', from: 'Projects', open: { view: 'projects' } },
  task: { group: 'projects', words: 'Task', from: 'Projects', open: { view: 'projects' } },
  build: { group: 'projects', words: 'Build', from: 'Dev/Ops', open: { view: 'opportunities' } },
  class: { group: 'classes', words: 'Class', from: 'Classes' },
  order: { group: 'orders', words: 'Order', from: 'Moore Divahs' },
  practice: { group: 'practice', words: 'Practice', from: 'TLC Therapy Solutions' },
  payday: { group: 'money', words: 'Money coming in', from: 'Money', open: { view: 'books' } },
  goal: { group: 'money', words: 'Goal', from: 'Money', open: { view: 'books' } },
});
export const GROUPS = Object.freeze({
  church: 'Church',
  ours: 'Family and business',
  money: 'Money',
  homes: 'Homes',
  projects: 'Projects',
  classes: 'Classes',
  orders: 'Orders',
  practice: 'Practice',
});
export const REPEATS = Object.freeze({
  none: 'Does not repeat',
  weekly: 'Every week',
  biweekly: 'Every two weeks',
  monthly: 'Every month',
  yearly: 'Every year',
});
const REPEAT_WORDS = {
  ...REPEATS,
  none: '',
  daily: 'Every day',
  quarterly: 'Every three months',
  'semi-annual': 'Twice a year',
  annual: 'Every year',
  biennial: 'Every two years',
};
export const repeatWords = (r) => REPEAT_WORDS[r] || '';

const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/;
const pad = (n) => String(n).padStart(2, '0');
const toClock = (min) => (min === null || min === undefined || min < 0 ? '' : `${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`);
export const minutesOf = (clock) => (CLOCK.test(clock || '') ? Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3)) : null);
/** "6:30 PM" */
export function clockWords(clock) {
  const m = minutesOf(clock);
  if (m === null) return '';
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}:${pad(m % 60)} ${h < 12 ? 'AM' : 'PM'}`;
}
/** The day and the clock in Champaign of a moment. */
function onTheWall(iso) {
  const at = new Date(iso);
  if (!iso || Number.isNaN(at.getTime())) return { day: '', clock: '' };
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: CHURCH_TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(at)
      .map((x) => [x.type, x.value])
  );
  return { day: `${p.year}-${p.month}-${p.day}`, clock: `${p.hour}:${p.minute}` };
}

/** One thing in one shape, or null when it has no name or no real day (never guessed). */
export function readThing(raw = {}) {
  const known = KINDS[raw.kind];
  const title = String(raw.title || '').trim();
  if (!known || !title) return null;
  let { day = '', last = '', clock = '', clock_to: clockTo = '', place = '', note = '' } = raw;
  if (raw.starts_at) {
    ({ day, clock } = onTheWall(raw.starts_at));
    const end = raw.ends_at ? onTheWall(raw.ends_at) : raw.minutes ? onTheWall(new Date(Date.parse(raw.starts_at) + raw.minutes * 60000).toISOString()) : null;
    if (end?.day === day) clockTo = end.clock;
    else if (end?.day) {
      last = end.day;
      if (sameNight({ day, last, clock, clockTo: end.clock })) clockTo = end.clock;
    }
  }
  if (raw.detail !== undefined) {
    const d = decodeDetail(raw.detail);
    const [a, b] = d.time.split(/\s*[–-]\s*/);
    clock = toClock(parseServiceTime(a));
    clockTo = b ? toClock(parseServiceTime(b)) : '';
    place = d.place;
    last = d.endDate;
    note = [d.time && !clock ? d.time : '', d.detail].filter(Boolean).join('. ');
  }
  clock = String(clock || '').slice(0, 5);
  if (!CLOCK.test(clock)) clock = toClock(parseServiceTime(clock));
  clockTo = String(clockTo || '').slice(0, 5);
  if (!isDateKey(day)) return null;
  return {
    id: String(raw.id || `${raw.kind}-${day}-${title}`),
    key: `${raw.kind}:${raw.id || `${day}-${title}`}`,
    kind: raw.kind,
    group: known.group,
    title,
    day,
    last: isDateKey(last) && last > day ? last : '',
    clock,
    clockTo: CLOCK.test(clockTo) && clock ? clockTo : '',
    place: String(place || ''),
    note: String(note || ''),
    area: String(raw.area || known.area || ''),
    picture: raw.picture ? assetSrc(raw.picture) : '',
    draft: raw.draft === true,
    inst: raw.inst || '',
    repeats: raw.repeats || 'none',
    until: isDateKey(raw.until) ? raw.until : '',
    skips: Array.isArray(raw.skips) ? raw.skips : [],
    done: raw.done === true,
    mine: raw.mine === true,
    team: raw.team === true,
    community: raw.community === true,
    asked: raw.asked === true,
    off: raw.off === true,
    once: raw.once === true, // somebody said it was a one-off (0514)
    stuck: raw.stuck === true,
    me: raw.me === true,
    waiting: raw._waiting === true,
    short: Number.isFinite(raw.needs) && Number.isFinite(raw.has) && raw.has < raw.needs ? raw.needs - raw.has : 0,
  };
}

// The same day of the month, months on; a month without that day takes its last.
function monthsOn(key, n) {
  const { year, month, day } = partsOf(key);
  const at = year * 12 + month - 1 + n;
  const y = Math.floor(at / 12);
  const m = (at % 12) + 1;
  return dateKey(y, m, Math.min(day, new Date(Date.UTC(y, m, 0)).getUTCDate()));
}
const DAYS = { daily: 1, weekly: 7, biweekly: 14 };
const MONTHS = { monthly: 1, quarterly: 3, 'semi-annual': 6, biannual: 6, semiannual: 6, annual: 12, yearly: 12, biennial: 24 };
const between = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);

// A service that runs past midnight belongs to the night it began, not to the next day (the New Year's Eve service stood on
// January 1 as if it were tonight). Over by 6 in the morning is the same night; longer than that is on both days.
const sameNight = (t) => !!t.last && between(t.day, t.last) === 1 && !!t.clock && !!t.clockTo && t.clockTo < t.clock && t.clockTo <= '06:00';

/** Each time a thing happens from one day through another: [{ ...thing, on, ends }]. */
export function occurrences(thing, from, to) {
  const last = sameNight(thing) ? '' : thing.last;
  const span = last ? between(thing.day, last) : 0;
  const stop = thing.until && thing.until < to ? thing.until : to;
  const step = DAYS[thing.repeats] || 0;
  const months = MONTHS[thing.repeats] || 0;
  const out = [];
  const put = (on) => {
    const ends = span ? addDays(on, span) : on;
    if (on <= stop && ends >= from && !thing.skips.includes(on)) out.push({ ...thing, on, ends });
  };
  if (!step && !months) {
    if (thing.day <= to) {
      const ends = last || thing.day;
      if (ends >= from) out.push({ ...thing, on: thing.day, ends });
    }
    return out;
  }
  if (step) {
    const behind = between(thing.day, addDays(from, -span));
    for (let n = Math.max(0, Math.floor(behind / step)); ; n += 1) {
      const on = addDays(thing.day, n * step);
      if (on > stop) break;
      put(on);
    }
    return out;
  }
  for (let n = 0; n < 2400; n += months) {
    const on = monthsOn(thing.day, n);
    if (on > stop) break;
    put(on);
  }
  return out;
}

const byWhen = (a, b) => a.on.localeCompare(b.on) || (minutesOf(a.clock) ?? -1) - (minutesOf(b.clock) ?? -1) || a.title.localeCompare(b.title);
/** Everything that happens from one day through another, the weekly services with it, in order. */
// One event told two ways: every telling word of the shorter name is in the longer (the same rule as same_event(), 0486).
const COMMON = new Set('the a an and of in at our church service worship celebration praise annual day meeting'.split(' '));
const telling = (s) => [
  ...new Set(
    String(s)
      .toLowerCase()
      .replace(/['’]/g, '')
      .split(/[^a-z0-9]+/)
      .filter((w) => w && !COMMON.has(w))
  ),
];
const same = (a, b) => {
  const [few, many] = [telling(a), telling(b)].sort((x, y) => x.length - y.length);
  return few.length ? few.every((w) => many.includes(w)) : String(a).toLowerCase() === String(b).toLowerCase();
};
export function happening(things, services, from, to, announced = [], flyers = services.length ? PUT_OUT : []) {
  const said = fromAnnounced(announced)
    .map((e) =>
      readThing({
        kind: 'announced',
        id: e.id,
        title: e.name,
        day: e.date,
        last: e.endDate,
        clock: toClock(parseServiceTime(e.time)),
        place: e.place,
        note: e.detail,
      })
    )
    .filter(Boolean);
  // One event, told twice (announced, and its order of service or its own entry): shown once, at the time that was announced.
  const twin = (t) => said.find((e) => e.day === t.day && same(e.title, t.title));
  const told = new Set(things.map(twin).filter(Boolean));
  const once = things.map((t) => {
    const e = twin(t);
    return e ? { ...t, ...(t.kind === 'service' && e.clock ? { clock: e.clock, clockTo: '' } : {}) } : t;
  });
  const out = [...once, ...said.filter((e) => !told.has(e))].flatMap((t) => occurrences(t, from, to));
  for (let d = from; d <= to; d = addDays(d, 1))
    for (const s of servicesOnDate(services, d)) {
      const [a, b] = s.time.split(/\s*[–-]\s*/);
      const t = readThing({
        kind: 'weekly',
        id: s.id.replace(`-${d}`, ''),
        title: s.name,
        day: d,
        clock: toClock(parseServiceTime(a)),
        clock_to: b ? toClock(parseServiceTime(b)) : '',
        note: s.detail,
      });
      if (t) out.push({ ...t, on: d, ends: d });
    }
  return withFlyers(out, flyers, from, to).sort(byWhen);
}
/** Every flyer the church put out, on its day (DR-2667). An event that is there gains its flyer; one that is not gets its own card; none is shown twice. */
function withFlyers(list, flyers, from, to) {
  const out = [...list];
  for (const f of flyers) {
    if (f.day < from || f.day > to) continue;
    const picture = `${SITE}sundays/${f.file}.webp`;
    if (f.sunday) {
      const i = out.findIndex((o) => o.kind === 'weekly' && o.on === f.day && SUNDAY_WORSHIP.test(o.title));
      if (i >= 0 && !guestOf(out[i], out)) out[i] = { ...out[i], picture, said: f.title, note: [f.title, out[i].note].filter(Boolean).join('. ') };
      continue;
    }
    const i = out.findIndex((o) => o.group === 'church' && o.kind !== 'weekly' && o.on === f.day && same(o.title, f.title));
    if (i >= 0) {
      if (!out[i].picture) out[i] = { ...out[i], picture };
    } else if (!f.lent) {
      const t = readThing({
        kind: 'flyer',
        id: `${f.file}-${f.day}`,
        title: f.title,
        day: f.day,
        clock: f.clock,
        clock_to: f.clockTo,
        note: f.note,
        off: f.off,
      });
      out.push({ ...t, picture, on: f.day, ends: f.day });
    }
  }
  return out;
}
export const onDay = (list, day) => list.filter((o) => o.on <= day && o.ends >= day);

/** What the person asked to see. `who`: all, everybody (what the whole church or house sees), team (behind the scenes), me (where I am serving, or a plan of mine). */
export function choose(list, { who = 'all', groups = [], area = '', inst = '', apps = [] } = {}, appOf = appFor()) {
  return list.filter(
    (o) =>
      (!apps.length || apps.includes(appOf(o))) &&
      (who === 'all' || (who === 'team' ? o.team : who === 'me' ? o.me : !o.team)) &&
      (!groups.length || groups.includes(o.group)) &&
      (!area || o.area === area) &&
      (!inst || !o.inst || o.inst === inst)
  );
}

/** The lane a thing sits in: its ministry, or its group. */
export const laneOf = (o) => (o.group === 'church' ? (o.area ? ministryName(o.area) : 'The whole church') : GROUPS[o.group]);

const norm = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
/** Two things in one place at one time: [[a, b]]. Only where both say the place and the clock. */
export function clashes(list) {
  const said = list.filter((o) => o.place && o.clock && !o.off);
  const out = [];
  said.forEach((a, i) =>
    said.slice(i + 1).forEach((b) => {
      if (a.on !== b.on || a.key === b.key || norm(a.place) !== norm(b.place)) return;
      const [s1, s2] = [minutesOf(a.clock), minutesOf(b.clock)];
      const [e1, e2] = [minutesOf(a.clockTo) ?? s1 + 60, minutesOf(b.clockTo) ?? s2 + 60];
      if (s1 < e2 && s2 < e1) out.push([a, b]);
    })
  );
  return out;
}

// ── the timeline ────────────────────────────────────────────────────────────
export const SCALES = Object.freeze({ day: 'One day', week: 'One week', month: 'One month', quarter: '3 months', year: 'One year' });
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** The first and last day a scale shows, holding `day`. */
export function rangeOf(scale, day) {
  const { year, month } = partsOf(day);
  if (scale === 'day') return { from: day, to: day };
  if (scale === 'week') return { from: weekStart(day), to: addDays(weekStart(day), 6) };
  if (scale === 'month') return { from: dateKey(year, month, 1), to: addDays(monthsOn(dateKey(year, month, 1), 1), -1) };
  if (scale === 'quarter') return { from: dateKey(year, month, 1), to: addDays(monthsOn(dateKey(year, month, 1), 3), -1) };
  return { from: dateKey(year, 1, 1), to: dateKey(year, 12, 31) };
}
/** One step on or back. */
export function stepDay(scale, day, dir) {
  if (scale === 'day') return addDays(day, dir);
  if (scale === 'week') return addDays(day, 7 * dir);
  const { year, month } = partsOf(day);
  if (scale === 'year') return dateKey(year + dir, 1, 1);
  return monthsOn(dateKey(year, month, 1), dir * (scale === 'quarter' ? 3 : 1));
}
export function rangeWords(scale, day) {
  const { from, to } = rangeOf(scale, day);
  const say = (k) => `${SHORT[partsOf(k).month - 1]} ${partsOf(k).day}`;
  if (scale === 'day') return `${WEEK[dayOfWeek(day)]}, ${say(day)}`;
  if (scale === 'five') return `${say(daysOf('five', day)[0])} – ${say(daysOf('five', day)[4])}`;
  if (scale === 'week') return `${say(from)} – ${say(to)}`;
  if (scale === 'month') return `${SHORT[partsOf(from).month - 1]} ${partsOf(from).year}`;
  if (scale === 'quarter') return `${SHORT[partsOf(from).month - 1]} – ${SHORT[partsOf(to).month - 1]} ${partsOf(to).year}`;
  return String(partsOf(from).year);
}

// ── the regular calendar: hours down, days across (DR-2626) ─────────────────
/** The days a look shows, holding `day`: one, Monday to Friday, or Sunday to Saturday. */
export function daysOf(look, day) {
  if (look === 'day') return [day];
  const sun = weekStart(day);
  return look === 'five' ? [1, 2, 3, 4, 5].map((n) => addDays(sun, n)) : [0, 1, 2, 3, 4, 5, 6].map((n) => addDays(sun, n));
}
/** The hours to draw: eight in the morning to nine at night, and wider when something is earlier or later. */
export function hoursOf(list, days) {
  const on = list.filter((o) => o.clock && days.includes(o.on));
  const first = Math.min(8, ...on.map((o) => Math.floor(minutesOf(o.clock) / 60)));
  const last = Math.max(21, ...on.map((o) => Math.ceil(Math.max(minutesOf(o.clockTo) ?? 0, minutesOf(o.clock) + 45) / 60)));
  return [first, Math.min(24, last)];
}
/** One day's blocks: [{ o, from, to, col, cols }], minutes from midnight. Things at one time stand side by side, and none is hidden. */
export function blocksOf(list, day) {
  const out = [];
  let run = [];
  let until = -1;
  const close = () => {
    const cols = Math.max(0, ...run.map((b) => b.col)) + 1;
    run.forEach((b) => out.push({ ...b, cols }));
    run = [];
  };
  for (const o of list.filter((x) => x.on === day && x.clock).sort(byWhen)) {
    const from = minutesOf(o.clock);
    const said = o.clockTo && o.clockTo < o.clock ? 1440 : (minutesOf(o.clockTo) ?? from + 60); // past midnight: to the end of the day
    const to = Math.min(1440, Math.max(from + 45, said));
    if (run.length && from >= until) close();
    const busy = new Set(run.filter((b) => b.to > from).map((b) => b.col));
    let col = 0;
    while (busy.has(col)) col += 1;
    run.push({ o, from, to, col });
    until = Math.max(run.length === 1 ? to : until, to);
  }
  close();
  return out;
}
/** What has no clock, or runs over days: it stands above the hours. */
export const allDayOf = (list, day) => onDay(list, day).filter((o) => !o.clock || o.on !== day);

const HOUR = [6, 23]; // six in the morning to eleven at night; a thing outside it sits at the edge
/** The marks across the top: [{ at: 0–1, words, day }]. */
export function marks(scale, day) {
  const { from, to } = rangeOf(scale, day);
  if (scale === 'day')
    return Array.from({ length: 9 }, (_, i) => ({ at: (i * 2) / (HOUR[1] - HOUR[0]), words: clockWords(`${pad(HOUR[0] + i * 2)}:00`).replace(':00', '') }));
  const n = between(from, to) + 1;
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const k = addDays(from, i);
    const p = partsOf(k);
    if (scale === 'week') out.push({ at: i / n, words: `${WEEK[i]} ${p.day}`, day: k });
    else if (scale === 'month' && dayOfWeek(k) === 0) out.push({ at: i / n, words: `Sun ${p.day}`, day: k });
    else if (scale === 'quarter' && (p.day === 1 || p.day === 15)) out.push({ at: i / n, words: `${SHORT[p.month - 1]} ${p.day}`, day: k });
    else if (scale === 'year' && p.day === 1) out.push({ at: i / n, words: SHORT[p.month - 1], day: k });
  }
  return out;
}
/** Where a day or a clock falls across the width, 0–1. */
function place(scale, from, to, o) {
  if (scale === 'day') {
    const total = (HOUR[1] - HOUR[0]) * 60;
    const at = (m) => Math.min(1, Math.max(0, (m - HOUR[0] * 60) / total));
    if (!o.clock) return { left: 0, width: 1, allDay: true };
    const s = minutesOf(o.clock);
    const left = at(s);
    return { left, width: Math.max(0.03, at(minutesOf(o.clockTo) ?? s + 60) - left) };
  }
  const n = between(from, to) + 1;
  const a = Math.max(0, between(from, o.on));
  const b = Math.min(n, between(from, o.ends) + 1);
  return { left: a / n, width: Math.max(0.012, (b - a) / n) };
}
/** The timeline: a lane for each ministry or group, a row for each thing, a bar for each time it happens. [{ lane, rows: [{ key, title, o, bars }] }] */
export function timeline(list, scale, day) {
  const { from, to } = rangeOf(scale, day);
  const lanes = new Map();
  for (const o of list) {
    if (o.on > to || o.ends < from) continue;
    const lane = laneOf(o);
    if (!lanes.has(lane)) lanes.set(lane, new Map());
    const rows = lanes.get(lane);
    // A weekly thing is one row with a bar for each time; so are bus runs or serving times of one name.
    const row = `${o.kind}|${o.title}|${scale === 'day' ? o.key : ''}`;
    if (!rows.has(row)) rows.set(row, { key: row, title: o.title, o, bars: [] });
    rows.get(row).bars.push({ ...place(scale, from, to, o), o });
  }
  const order = Object.values(GROUPS);
  const rank = (l) => (l === 'The whole church' ? -1 : order.indexOf(l) < 0 ? 0 : order.indexOf(l) + 1);
  return [...lanes].map(([lane, rows]) => ({ lane, rows: [...rows.values()] })).sort((a, b) => rank(a.lane) - rank(b.lane) || a.lane.localeCompare(b.lane));
}
/** Where now is on it, 0–1, or null when it is not in sight. */
export function nowAt(scale, day, today, clock) {
  const { from, to } = rangeOf(scale, day);
  if (today < from || today > to) return null;
  if (scale === 'day') return place('day', from, to, { clock, clockTo: '' }).left;
  return (between(from, today) + (minutesOf(clock) || 0) / 1440) / (between(from, to) + 1);
}
/** The Sunday (0) or Wednesday (3) on or after a day. */
export const nextWeekday = (day, dow) => addDays(day, (dow - dayOfWeek(day) + 7) % 7);

/** Events written on this phone before the calendar was shared (data.events). Marked, and never sent anywhere by themselves. */
export function phoneEvents(events = []) {
  return (Array.isArray(events) ? events : [])
    .filter((e) => e && !e.completedAt)
    .map((e) =>
      readThing({
        kind: 'phone',
        id: e.id,
        title: e.title,
        day: e.date,
        clock: e.allDay ? '' : e.time,
        note: e.description || e.notes || '',
        repeats: e.repeat || 'none',
      })
    )
    .filter(Boolean);
}

// What belongs in each app (DR-2618). One app's calendar never shows another's: TLC's holds its own practice dates and nothing clinical.
export const onlyChurch = (t) => t.group === 'church';
export const isChurchPlace = (p) => p.kind === 'church';
const marked = (area) => (t) => t.kind === 'event' && t.area === area;
export const notChurch = (p) => p.kind !== 'church';
export const onlyHomes = (t) => t.group === 'homes' || marked('properties')(t);
export const onlyMoore = (t) => t.kind === 'class' || t.kind === 'order' || marked('moore')(t);
export const onlyTlc = (t) => t.kind === 'practice' || marked('tlc')(t);

/** The apps, as they are picked on the calendar (DR-2663). What a person sees of each is still only what its own rules let them read. */
export const APPS = Object.freeze({
  poetech: 'PoeTech',
  church: 'The Love Corner',
  properties: 'Poe Properties',
  tlc: 'TLC Therapy Solutions',
  moore: 'Moore Divahs',
});
const KIND_APP = { church: 'church', landlord: 'properties', 'therapy-practice': 'tlc' };
/** Which app a place is: the church, the homes, the practice, Moore Divahs, or PoeTech. */
export const appOfPlace = (p) => KIND_APP[p.kind] || (/\bmoore\b/i.test(p.name) ? 'moore' : 'poetech');
/** Which app a thing comes from: what it is first, then whose it is. */
export function appFor(places = []) {
  const at = new Map(places.map((p) => [p.instance, appOfPlace(p)]));
  return (t) => t.app || (onlyChurch(t) ? 'church' : onlyHomes(t) ? 'properties' : onlyTlc(t) ? 'tlc' : onlyMoore(t) ? 'moore' : at.get(t.inst) || 'poetech');
}

/** What is wrong with what was typed, in plain words, or ''. */
export function whatIsMissing(f, { church = false, all = true } = {}) {
  if (!f.title.trim()) return 'Give it a name.';
  if (!isDateKey(f.day)) return 'Choose the day.';
  if (f.last && f.last < f.day) return 'The last day is before the first.';
  if (f.to && !f.from) return 'Say when it starts.';
  if (f.to && f.to <= f.from && !(f.last > f.day)) return 'It ends before it starts.';
  if (f.until && f.until < f.day) return 'It stops repeating before it starts.';
  if (church && !f.area && !all) return 'Choose your ministry.';
  if (church && !f.area && f.who === 'team') return 'Choose which team it is for.';
  return '';
}
export { addDays, dayOfWeek, monthGrid, partsOf, weekStart };

// A service or a church day with no flyer of its own is never a blank card (DR-2645). A Sunday shows the flyer the office made for who is
// speaking; with none, Bishop Gwin is, and it is the flyer the church always uses for its Sunday service, whole, never a close crop of his
// face (DR-2666). Bible Study and the rest of the services show his whole portrait, and the church's seal stands for the church's other days.
const SITE = `${import.meta.env?.BASE_URL || '/'}lovecorner/`;
export const BISHOP = Object.freeze({ src: `${SITE}bishop-lloyd-e-gwin-1200.jpg`, alt: 'Bishop Lloyd E. Gwin, Senior Pastor', kind: 'person' });
const SUNDAY_WORSHIP = /sunday worship/i;
export const SUNDAY = Object.freeze({
  src: `${SITE}sundays/sunday-worship-service.webp`,
  alt: 'Sunday Worship Service at 11:00 AM with Senior Bishop Lloyd E. Gwin, in person and online',
  kind: 'flyer',
});
const sundayOf = (day) => {
  const f = PUT_OUT.find((x) => x.sunday && x.day === day);
  return f ? { src: `${SITE}sundays/${f.file}.webp`, alt: `Sunday Worship Service flyer: ${f.title}`, kind: 'flyer' } : SUNDAY;
};
// Whatever is set for that same hour, a guest, has the say over what a service shows.
const guestOf = (o, sameDay) =>
  sameDay.find((x) => x.kind === 'church-event' && x.picture && !x.off && x.clock && x.clock === o.clock && (x.on || x.day) === (o.on || o.day));
export const SEAL = Object.freeze({ src: `${SITE}love-corner-experience-logo-512.png`, alt: '', kind: 'seal' });

/** Pure. The picture a card shows: its own flyer; else, for a service, the flyer of whatever is set for that same hour (a guest); else that Sunday's own; else the Bishop. */
export function faceOf(o, sameDay = []) {
  if (o.picture) return { src: o.picture, alt: `Flyer for ${o.title}${o.said ? `: ${o.said}` : ''}`, kind: 'flyer' };
  if (o.kind === 'weekly') {
    const guest = guestOf(o, sameDay);
    return guest ? { src: guest.picture, alt: `Flyer for ${guest.title}`, kind: 'flyer' } : SUNDAY_WORSHIP.test(o.title) ? sundayOf(o.on || o.day) : BISHOP;
  }
  return o.group === 'church' ? SEAL : null;
}

/** Every flyer once: { o, days }. What is coming first, soonest at the top; then what has been, latest at the top (DR-2667). */
export function flyersOf(list, today) {
  const by = new Map();
  for (const o of list) {
    if (!o.picture || o.group !== 'church') continue;
    if (!by.has(o.picture)) by.set(o.picture, []);
    by.get(o.picture).push(o);
  }
  const all = [...by.values()].map((os) => {
    const next = os.find((o) => o.ends >= today && !o.off);
    return { o: next || os.at(-1), days: new Set(os.map((o) => o.on)).size, next: !!next };
  });
  const when = (a, b) => a.o.on.localeCompare(b.o.on);
  return { coming: all.filter((x) => x.next).sort(when), been: all.filter((x) => !x.next).sort((a, b) => when(b, a)) };
}
