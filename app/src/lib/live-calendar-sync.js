// The calendar's words with the database (DR-2618, 0483). Bounded, never throws, and a list that could not be read is named, never empty.
import supabase from './supabase.js';
import { held, withHeld } from './held.js';
import { askKept } from './kept.js';
import { KINDS, readThing } from './live-calendar.js';

export const LIST = 'events';
const WAIT = 15000;
async function call(fn, args) {
  let timer;
  const slow = new Promise((go) => {
    timer = setTimeout(() => go({ error: { message: 'no answer' } }), WAIT);
  });
  try {
    const { data, error } = (await Promise.race([supabase.rpc(fn, args), slow])) || {};
    return error ? { ok: false, code: error.code || '', reason: error.message || 'no answer' } : { ok: true, value: data };
  } catch (e) {
    return { ok: false, code: '', reason: e?.message || 'no answer' };
  } finally {
    clearTimeout(timer);
  }
}

// Money and homes are never kept on the phone (DR-2452's list); everything else shows with no signal.
const KEEPS = new Set(['church', 'ours', 'projects', 'classes']);
/** { ok, things, notRead, at?, left? }. What waits on this phone is laid over what the church answered. `left`: money and homes wait for the signal. */
export async function readCalendar(from, to, instance = null) {
  let fresh = null;
  const r = await askKept(`calendar:${instance || 'all'}:${from}:${to}`, async () => {
    const x = await call('calendar_things', { p_from: from, p_to: to, p_instance: instance });
    if (!x.ok) return x;
    fresh = x.value || {};
    const all = fresh.things || [];
    const stay = all.filter((t) => KEEPS.has(KINDS[t.kind]?.group));
    return { ok: true, value: { things: stay, not_read: fresh.not_read || [], left: stay.length < all.length } };
  });
  const got = r.ok ? (!r.kept && fresh) || r.value || {} : {};
  return {
    ok: r.ok,
    reason: r.reason,
    at: r.kept ? r.at : null,
    left: r.kept === true && got.left === true,
    things: withHeld(LIST, got.things || [])
      .map(readThing)
      .filter(Boolean),
    notRead: got.not_read || [],
  };
}
/** What is for everybody, with no sign-in: { ok, things, at? } (0488). The last of it is kept for when there is no signal. */
export async function readCommunity(from, to) {
  const r = await askKept(`calendar:community:${from}:${to}`, () => call('community_calendar', { p_slug: 'colg', p_from: from, p_to: to }));
  return { ok: r.ok, at: r.kept ? r.at : null, things: (r.ok && Array.isArray(r.value) ? r.value : []).map(readThing).filter(Boolean) };
}
/** Where this person may add: [{ instance, name, kind, all, oversees, areas }]. */
export async function whereIMayAdd() {
  const r = await askKept('calendar:mine', () => call('calendar_mine', {}));
  return r.ok && Array.isArray(r.value) ? r.value : [];
}

const REFUSED = {
  'not your area': 'That one is another ministry’s. Its team or the church office can change it.',
  gone: 'That one was already taken off. The calendar has been read again.',
  'sign in first': 'Sign in first.',
};
/** `f` is what was typed. { ok, waiting } or { ok: false, words }. */
export async function saveThing(f, { id = null, instance, church }) {
  const send = globalThis.crypto.randomUUID();
  const thing = {
    title: f.title.trim(),
    day: f.day,
    last: f.last,
    from: f.from,
    to: f.to,
    place: f.place.trim(),
    note: f.note.trim(),
    area: f.area,
    repeats: f.repeats,
    until: f.repeats === 'none' ? '' : f.until,
    who: f.who === 'everyone' ? 'church' : f.who,
    ...(church ? { community: f.who === 'everyone' } : {}),
  };
  const row = {
    ...(id ? { id } : {}),
    kind: church ? 'church-event' : 'event',
    inst: instance,
    title: thing.title,
    day: f.day,
    last: f.last,
    clock: f.from,
    clock_to: f.to,
    place: thing.place,
    note: thing.note,
    area: f.area,
    repeats: f.repeats,
    until: thing.until,
    mine: true,
    team: church && f.who === 'team',
    community: church && f.who === 'everyone',
  };
  const res = await held.ask(LIST, 'calendar_save', { p_send: send, p_instance: instance, p_id: id, p_thing: thing }, row);
  if (!res.error) return { ok: true, waiting: res.held === true };
  return { ok: false, words: REFUSED[res.error.message] || 'That did not save. What you typed is still here: press Save again.' };
}
/** The whole of it, or only one day of something that repeats. */
export async function callOff(id, day = null) {
  const r = await call('calendar_off', { p_id: id, p_day: day });
  if (r.ok && r.value === true) return { ok: true };
  return { ok: false, words: r.ok ? 'That one is not yours to take off.' : 'That did not go through. Nothing was taken off.' };
}
/** Delete it. `never`: and never bring it back, in any year (0492). Ari is held to it either way. */
export async function deleteIt(id, never) {
  const r = await call('calendar_delete', { p_id: id, p_never: never });
  if (r.ok && r.value === true) return { ok: true };
  return { ok: false, words: r.ok ? 'That one is not yours to delete.' : 'That did not go through. Nothing was deleted.' };
}
/** Keep the event, and take its flyer off everywhere in the app (0492). */
export async function flyerOff(id) {
  const r = await call('calendar_flyer_off', { p_id: id });
  if (r.ok && r.value === true) return { ok: true };
  return { ok: false, words: r.ok ? 'That flyer is not yours to take off.' : 'That did not go through. The flyer is still on.' };
}
/** Plans that wait for the office's yes: { ok, rows } (0514). */
export async function readPlans(instance) {
  const r = await call('calendar_questions', { p_instance: instance });
  return { ok: r.ok, rows: r.ok && Array.isArray(r.value) ? r.value : [] };
}
/** The office's answer. `day`: on another day than the flyer said. */
export async function answerPlan(id, yes, day = null) {
  const r = await call('calendar_answer', { p_id: id, p_yes: yes, p_day: day });
  if (r.ok && r.value === true) return { ok: true };
  return {
    ok: false,
    words: r.ok ? 'Only the church office can answer that, and somebody may have answered it already.' : 'That did not go through. Nothing was changed.',
  };
}
/** How we know an event is on, in plain words, for whoever oversees the calendar; '' for anybody else. */
export async function howWeKnow(id) {
  const r = await call('calendar_how_we_know', { p_id: id });
  return r.ok && typeof r.value === 'string' ? r.value : '';
}
/** A past event that was a one-off: it stays in the record, and is not listed as something the month has held before. */
export async function oneTime(id) {
  const r = await call('calendar_one_time', { p_id: id, p_once: true });
  return r.ok && r.value === true;
}
/** What was put on, changed and taken off, newest first, for whoever oversees it: { ok, rows } (0486). `before`: older than that one. */
export async function readRecord(instance, before = null) {
  const r = await call('calendar_record', { p_instance: instance, p_before: before });
  return { ok: r.ok, rows: r.ok && Array.isArray(r.value) ? r.value : [] };
}
