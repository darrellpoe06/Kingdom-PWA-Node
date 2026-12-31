// Who serves when, across every ministry (DR-2606). The database decides who may read, plan and answer (0475); this asks it, and works
// out a person's own day: what comes after what, and which open places still fit around it.
import supabase from './supabase.js';
import { churchInstanceId } from './church-instance.js';
import { churchDateKey } from './home-week.js';
import { ringFor } from './ministry-join.js';

export const DAYS_AHEAD = 35;
const ZONE = 'America/Chicago';
async function rpc(fn, args) {
  try {
    const { data, error } = await supabase.rpc(fn, args);
    return error ? null : data;
  } catch {
    return null;
  }
}
const addDays = (key, n) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};
/** Every time from today on. Null when it could not be read, or this person does not belong to the church. */
export async function loadServing(today = churchDateKey(new Date())) {
  const church = await churchInstanceId();
  if (!church) return null;
  const rows = await rpc('serving_board', { p_instance: church, p_from: today, p_to: addDays(today, DAYS_AHEAD) });
  return Array.isArray(rows) ? rows : null;
}
/** Make a time a ministry needs people. Answers how many weeks were made; 0 when it did not save. */
export async function planTime({ ministry, day, from, to, what, needs, weeks }) {
  const church = await churchInstanceId();
  if (!church) return 0;
  const args = {
    p_instance: church,
    p_ministry: ministry,
    p_day: day,
    p_from: from,
    p_to: to,
    p_what: what,
    p_needs: Number(needs) || 1,
    p_weeks: Number(weeks) || 1,
  };
  return (await rpc('shift_make', args)) || 0;
}
/** Call a time off, or it and every later week. Whoever was on it is told (0478). */
export async function dropTime(id, rest = false) {
  const gone = ((await rpc('shift_drop', { p_shift: id, p_rest: rest })) || 0) > 0;
  if (gone) ringFor('serve', id);
  return gone;
}
/** For whoever answers for a team: where else somebody on its list is, that day between those hours. [] when free, or when it could not be asked. */
export async function elsewhere(ministry, who, day, from, to, but = null) {
  const church = await churchInstanceId();
  if (!church || !who) return [];
  const args = { p_instance: church, p_ministry: ministry, p_who: who, p_day: day, p_from: from, p_to: to, p_but: but };
  const got = await rpc('serving_elsewhere', args);
  return Array.isArray(got) ? got : [];
}
/** Pure. Where else somebody is, in words: 'on Security, 10:00 AM to 12:00 PM; and away that day'. */
export const whereElse = (clash, nameOf) => clash.map((c) => (c.away ? 'away that day' : `on ${nameOf(c.ministry)}, ${hoursOf(c)}`)).join('; and ');
/** Put somebody on (their row on the team's list), or yourself with no row. { ok } | { clash: [...] } | { why }. Whoever was asked is rung. */
export async function putOn(id, who = null, anyway = false) {
  const r = (await rpc('shift_put', { p_shift: id, p_who: who, p_anyway: anyway })) || { why: 'not-saved' };
  if (r.ok && who) ringFor('serve', id);
  return r;
}
/** Yes, or cannot. Whoever leads the team is rung for a cannot, so there is time to find somebody. */
export async function sayYesOrNo(row, answer, time = null) {
  const ok = (await rpc('shift_answer', { p_row: row, p_answer: answer })) === true;
  if (ok && answer === 'no' && time) ringFor('serve', time);
  return ok;
}
export const takeOff = async (row) => (await rpc('shift_off', { p_row: row })) === true;

/** What a refusal means, in words. */
export const WHY = Object.freeze({
  full: 'That one is full now.',
  gone: 'That time was taken away.',
  'not-on-the-team': 'That person is not on this team’s list yet. Ask to join first.',
  'not-yours': 'Whoever leads this team puts people on.',
  'not-saved': 'That did not save. Try again.',
});

/** Pure. '9:00 AM' on the church's own clock. */
export const clockOf = (at) => new Date(at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: ZONE });
export const hoursOf = (s) => `${clockOf(s.starts_at)} to ${clockOf(s.ends_at)}`;
export const dayOf = (s) => churchDateKey(new Date(s.starts_at));
export const dayWords = (key) => new Date(`${key}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });

const mineIn = (s) => (s.people || []).find((p) => p.me) || null;
const going = (s) => (s.people || []).filter((p) => p.answer !== 'no');
export const stillNeeds = (s) => Math.max(0, s.needs - going(s).length);
/** Pure. Do two times share any minute? Done at 10:30 and starting at 10:30 do not. */
export const overlaps = (a, b) => new Date(a.starts_at) < new Date(b.ends_at) && new Date(b.starts_at) < new Date(a.ends_at);

/**
 * Pure. A person's own days: [{ day, stops: [{ ...time, me, free, clashes }] }]. `free` is the minutes between the last place and this
 * one; `clashes` says two places want the same minutes. A place they said no to is not theirs.
 */
export function myDays(rows = []) {
  const mine = rows.filter((s) => mineIn(s) && mineIn(s).answer !== 'no').sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at));
  const days = new Map();
  for (const s of mine) {
    const key = dayOf(s);
    const stops = days.get(key) || [];
    const doneBy = stops.length ? Math.max(...stops.map((x) => new Date(x.ends_at).getTime())) : null;
    const free = doneBy === null ? null : Math.round((new Date(s.starts_at) - doneBy) / 60000);
    stops.push({ ...s, me: mineIn(s), free, clashes: free !== null && free < 0 });
    days.set(key, stops);
  }
  return [...days].map(([day, stops]) => ({ day, stops }));
}
/** Pure. The open places on this person's own teams that fit around what they already do, the days they already come first. */
export function couldAlso(rows = []) {
  const mine = rows.filter((s) => mineIn(s) && mineIn(s).answer !== 'no');
  const here = new Set(mine.map(dayOf));
  return rows
    .filter((s) => s.from !== 'bus' && s.on_team && !mineIn(s) && stillNeeds(s) > 0 && !mine.some((m) => overlaps(m, s)))
    .sort((a, b) => here.has(dayOf(b)) - here.has(dayOf(a)) || new Date(a.starts_at) - new Date(b.starts_at));
}
/** Pure. Every time by its day, soonest first. */
export function byDay(rows = []) {
  const days = new Map();
  for (const s of rows) days.set(dayOf(s), [...(days.get(dayOf(s)) || []), s]);
  return [...days].sort(([a], [b]) => a.localeCompare(b));
}
