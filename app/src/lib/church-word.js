// =============================================================================
// church-word — a short word from Bishop Gwin or the office, to everybody (DR-2640)
// =============================================================================
// Darrell 2027-01-01: "send a message... to every single user in the app every
// single time there's a new flyer... don't forget, don't miss". The words start
// the way the church's own do: its emails since April say "PTL! Join Us",
// "PTL! Don't Miss" and "PTL! Don't Forget", a few days ahead and the day before.
// The office reads them, changes them, and presses send.
// =============================================================================
import { supabase } from './supabase.js';
import { clockWords } from './live-calendar.js';
import { ringFor } from './ministry-join.js';

export const WAYS = Object.freeze({ join: 'Join us', miss: 'Don’t miss', forget: 'Don’t forget' });
export const FROM = Object.freeze({ office: 'The church office', bishop: 'Bishop Lloyd E. Gwin' });
export const LONGEST = 300;

const dayPart = (day) => new Date(`${day}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
/** Pure. "PTL! Don’t miss Free Haircuts, Sunday, January 3 at 12:30 PM!" */
export function startWords(o, way = 'join', today = '') {
  const gap = today ? Math.round((Date.parse(o.on) - Date.parse(today)) / 86400000) : NaN;
  const near = gap === 0 ? 'today, ' : gap === 1 ? 'tomorrow, ' : '';
  const lead = { join: 'Join us for', miss: 'Don’t miss', forget: 'Don’t forget' }[way] || 'Join us for';
  return `PTL! ${lead} ${o.title}${near ? ` ${near}` : ', '}${dayPart(o.on)}${o.clock ? ` at ${clockWords(o.clock)}` : ''}!`.slice(0, LONGEST);
}
/** The way to begin with: the day before and the day of, it is a reminder. */
export const firstWay = (o, today, sent = []) => {
  const gap = Math.round((Date.parse(o.on) - Date.parse(today)) / 86400000);
  return gap <= 1 ? 'forget' : sent.length ? 'miss' : 'join';
};
/** Pure. What was sent about this thing on this day, newest first. */
export const sentAbout = (sent, o) => (sent || []).filter((w) => w.event === o.id && w.day === o.on);
/** Pure. The flyers still to come, soonest first, each once. */
export function flyersToSend(list, today) {
  const seen = new Set();
  return list
    .filter((o) => o.community && o.picture && !o.off && o.on >= today && !seen.has(o.id) && seen.add(o.id))
    .sort((a, b) => a.on.localeCompare(b.on))
    .slice(0, 12);
}
export const whenSent = (at) =>
  new Date(at).toLocaleString('en-US', { timeZone: 'America/Chicago', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

const ask = async (fn, args) => {
  try {
    const { data, error } = await supabase.rpc(fn, args);
    return error ? { ok: false, why: error.message || '' } : { ok: true, data };
  } catch {
    return { ok: false, why: 'offline' };
  }
};
/** { ok, bySelf, sent } for the church office; not ok for anybody else. */
export async function officeWords(instance) {
  const r = await ask('church_words_office', { p_instance: instance });
  return r.ok && r.data ? { ok: true, bySelf: r.data.by_itself === true, sent: r.data.sent || [] } : { ok: false, bySelf: false, sent: [] };
}
export async function sendWord(instance, o, words, from) {
  const r = await ask('church_word_send', { p_instance: instance, p_event: o.id, p_day: o.on, p_words: words.trim(), p_from: from });
  if (r.ok && r.data) ringFor('church-word', r.data);
  return { ok: r.ok && !!r.data };
}
export const takeWordBack = async (id) => (await ask('church_word_back', { p_word: id })).data === true;
export const goByThemselves = async (instance, on) => (await ask('church_word_rule', { p_instance: instance, p_on: on })).ok;
/** What the church has said lately, for anybody: [] when it cannot be read. */
export async function wordsNow(client = supabase) {
  try {
    const { data, error } = await client.rpc('church_words_now', { p_slug: 'colg' });
    return !error && Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
