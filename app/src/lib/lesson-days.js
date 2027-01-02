// A day without a lesson, and what it comes to (DR-2655). Pure, but for the three calls at the end.
import defaultClient from './supabase.js';

const DAY = 864e5;
const at = (d) => Date.parse(`${d}T00:00:00Z`);
const day = (t) => new Date(t).toISOString().slice(0, 10);
export const dollars = (cents) => `$${(cents / 100).toLocaleString('en-US', cents % 100 ? { minimumFractionDigits: 2 } : {})}`;
export const sayDay = (d, o = { weekday: 'short', month: 'short', day: 'numeric' }) => new Date(at(d)).toLocaleDateString('en-US', { timeZone: 'UTC', ...o });

export const KINDS = Object.freeze({ paid: 'Paid', grace: 'Grace', mercy: 'Mercy', 'grace and mercy': 'Grace and mercy' });
const chicago = (at_) => new Date(at_).toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
/** The Sunday this day's week began on. */
const weekOf = (d) => day(at(d) - new Date(at(d)).getUTCDay() * DAY);

/**
 * Every day from the first lesson to today, and what was owed at the end of each: { day, state, kind, entry, total }.
 * state: 'done'; 'missed' ($5 owed); 'settled' (a missed day that was paid, or given as grace or mercy); 'open', today until it is done.
 */
export function tally(person, today) {
  const did = new Set(person.done || []);
  const byDay = new Map();
  const amounts = new Map();
  for (const e of person.settled || []) {
    if (e.day) byDay.set(e.day, e);
    else amounts.set(chicago(e.at), [...(amounts.get(chicago(e.at)) || []), e]);
  }
  const days = [];
  const sum = { paid: 0, grace: 0, mercy: 0, 'grace and mercy': 0 };
  let total = 0;
  let missed = 0;
  let done = 0;
  let week = 0;
  let month = 0;
  for (let t = at(person.starts); t <= at(today); t += DAY) {
    const d = day(t);
    const entry = byDay.get(d);
    let state = did.has(d) ? 'done' : d === today ? 'open' : 'missed';
    if (state === 'done') done += 1;
    if (state === 'missed') {
      missed += 1;
      if (entry) {
        state = 'settled';
        sum[entry.kind] += person.cents;
      } else {
        total += person.cents;
        if (weekOf(d) === weekOf(today)) week += person.cents;
        if (d.slice(0, 7) === today.slice(0, 7)) month += person.cents;
      }
    }
    let paid = state === 'settled' && entry.kind === 'paid' ? person.cents : 0;
    let forgiven = state === 'settled' && entry.kind !== 'paid' ? person.cents : 0;
    for (const a of amounts.get(d) || []) {
      total -= a.cents;
      sum[a.kind] += a.cents;
      if (a.kind === 'paid') paid += a.cents;
      else forgiven += a.cents;
    }
    days.push({ day: d, state, kind: state === 'settled' ? entry.kind : '', entry: state === 'settled' ? entry : null, total, paid, forgiven });
  }
  // An amount paid or given covers the oldest days first, so a forgiven day never goes on looking owed.
  let pool = [...amounts.values()].flat().reduce((n, a) => n + a.cents, 0);
  for (const d of days) {
    if (d.state !== 'missed' || !person.cents || pool < person.cents) continue;
    pool -= person.cents;
    d.covered = true;
  }
  let row = 0;
  for (let i = days.length - 1; i >= 0 && (days[i].state === 'done' || days[i].state === 'open'); i -= 1) row += days[i].state === 'done' ? 1 : 0;
  return { days, done, missed, row, sum, cost: missed * person.cents, owed: Math.max(0, total), ahead: Math.max(0, -total), week, month };
}

/** The days by month, newest month first, each month in order with the blanks before its first day. */
export function byMonth(days) {
  const m = new Map();
  for (const d of days) {
    const k = d.day.slice(0, 7);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(d);
  }
  return [...m]
    .reverse()
    .map(([k, list]) => ({ key: k, label: sayDay(`${k}-01`, { month: 'long', year: 'numeric' }), blanks: new Date(at(list[0].day)).getUTCDay(), days: list }));
}

/** The longest run of days in a row with a lesson. Pure. */
export function bestRun(days) {
  let best = 0;
  let run = 0;
  for (const d of days) {
    run = d.state === 'done' ? run + 1 : d.state === 'open' ? run : 0;
    best = Math.max(best, run);
  }
  return best;
}

/** The same days by week or by month, newest first: how many with a lesson, how many without, what that cost, what was given, what was owed at its end. */
export function periods(days, cents, by = 'week') {
  const m = new Map();
  for (const d of days) {
    const k = by === 'week' ? weekOf(d.day) : d.day.slice(0, 7);
    if (!m.has(k)) m.set(k, { key: k, done: 0, missed: 0, forgiven: 0, paid: 0, total: 0 });
    const p = m.get(k);
    if (d.state === 'done') p.done += 1;
    if (d.state === 'missed' || d.state === 'settled') p.missed += 1;
    p.forgiven += d.forgiven;
    p.paid += d.paid;
    p.total = Math.max(0, d.total);
  }
  return [...m.values()].reverse().map((p) => ({
    ...p,
    cost: p.missed * cents,
    label: by === 'week' ? `Week of ${sayDay(p.key, { month: 'short', day: 'numeric' })}` : sayDay(`${p.key}-01`, { month: 'long', year: 'numeric' }),
  }));
}

/** Has the one who missed them seen it, or owned it, since the last day missed? Grace and mercy wait for that (DR-2696). */
export function sawIt(person, days) {
  const last = [...days].reverse().find((d) => d.state === 'missed' || d.state === 'settled');
  return (person.seen || []).find((x) => !last || chicago(x.at) > last.day) || null;
}

const ask = async (name, args, client) => {
  try {
    const { data, error } = await client.rpc(name, args);
    return error ? { error: error.message || 'it did not go through' } : { data };
  } catch (e) {
    return { error: String(e?.message || e) };
  }
};
export const loadLessonDays = (client = defaultClient) => ask('family_lesson_days', {}, client);
export const setLessonDays = ({ user, on, starts, cents }, client = defaultClient) =>
  ask('family_lesson_days_set', { p_user: user, p_on: on, p_starts: starts || null, p_cents: cents ?? null }, client);
/** One day, or an amount, is paid or given; `undo` takes a mistake back. */
export const settle = ({ user = null, kind = null, day: on = null, cents = null, undo = null }, client = defaultClient) =>
  ask('family_lesson_days_settle', { p_user: user, p_kind: kind, p_day: on, p_cents: cents, p_undo: undo }, client);
/** They opened it ('seen'), or said it was so ('owned'). An owner may say only that they looked at it together. */
export const sayIt = ({ kind, user = null }, client = defaultClient) => ask('family_lesson_days_say', { p_kind: kind, p_user: user }, client);
