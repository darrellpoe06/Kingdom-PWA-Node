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
    for (const a of amounts.get(d) || []) {
      total -= a.cents;
      sum[a.kind] += a.cents;
    }
    days.push({ day: d, state, kind: state === 'settled' ? entry.kind : '', entry: state === 'settled' ? entry : null, total });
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
