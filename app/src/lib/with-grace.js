// With Grace (DR-2328, 0386): people reach each other here, no phone number given.
// "Let your speech be alway with grace, seasoned with salt" (Colossians 4:6, KJV).
// The database decides all of it; this only asks and reads. A read that fails says so
// with null, never with an empty answer, and never stops a message from being sent.
import { supabase } from './supabase.js';

export const GRACE_WAY = Object.freeze([
  'We speak to build each other up. We do not talk down, talk slick, or tear anybody down.',
  'You never have to give your phone number. You can cut anybody off, any time, and nobody is told.',
  'What has been read stays here, so both of you can go by what was said. One not read yet can be taken back.',
  'Your messages are private. The church reads one only when you or the other person hands it over and asks for help.',
  'Help is a person who sits with both of you to make it right. Nobody is scored, shamed or condemned.',
]);

export const HELP_STATUS = Object.freeze({ asked: 'Asked. Nobody has taken it yet', 'with-someone': 'Somebody is helping', settled: 'Settled' });

const said = (error) => {
  const m = String((error && error.message) || '');
  return /^[a-z].{8,140}$/.test(m) && !/function|schema|relation|column|fetch|jwt/i.test(m)
    ? `${m[0].toUpperCase()}${m.slice(1)}.`
    : 'That did not go through. Nothing changed. Try again.';
};
async function call(name, args, client = supabase) {
  if (!client) return { ok: false, message: 'Sign in first.' };
  try {
    const { data, error } = await client.rpc(name, args);
    return error ? { ok: false, message: said(error) } : { ok: true, data };
  } catch (e) {
    return { ok: false, message: said(e) };
  }
}
async function read(table, order, client = supabase) {
  if (!client) return null;
  try {
    let q = client.from(table).select('*');
    if (order) q = q.order(order, { ascending: false });
    const { data, error } = await q;
    return error ? null : data || [];
  } catch {
    return null;
  }
}

/** The people I cut off, as a Set; null when it could not be read. */
export async function loadCutOffs(client) {
  const rows = await read('dm_cut_offs', null, client);
  return rows && new Set(rows.map((r) => r.other_user));
}
export const cutOff = (other, yes, client) => call('cut_off', { p_other: other, p_yes: !!yes }, client);

export async function loadGrace(client) {
  return read('with_grace', null, client);
}
export const agree = (instance, client) => call('with_grace_say', { p_instance: instance, p_agree: true }, client);
export const openToMembers = (instance, open, client) => call('with_grace_say', { p_instance: instance, p_open: !!open, p_adult: open ? true : null }, client);
export const confirmAdult = (instance, user, yes, client) => call('confirm_adult_member', { p_instance: instance, p_user: user, p_yes: !!yes }, client);
export async function isChurch(instance, client) {
  const r = instance ? await call('is_church', { p_instance: instance }, client) : null;
  return !!(r && r.ok && r.data === true);
}

export const askForHelp = (instance, about, what, messages, client) =>
  call(
    'ask_for_help',
    {
      p_instance: instance,
      p_about: about,
      p_what: what,
      p_messages: messages.map((m) => ({ id: m.id, text: m.body })),
    },
    client
  );
export async function loadHelp(client) {
  return read('dm_help', 'created_at', client);
}
export const moveHelp = (id, status, note, client) => call('help_moves', { p_id: id, p_status: status, p_note: note ?? null }, client);

/** A message that can be handed over: saved, and open on this phone. */
export const canHand = (m) => !!(m && m.id && !String(m.id).startsWith('local-') && !m.locked && m.body);
/** The space a conversation belongs to: the person's own row first, then its messages. */
export const spaceOf = (contact, convo = []) => (contact && contact.instanceId) || [...convo].reverse().find((m) => m.instanceId)?.instanceId || null;
