// Who signed in at the church app and is not in the church (DR-2508, 0442). The database hands the
// list to the church office alone, and only the office's yes brings anybody in (DR-2451, 2).
import { supabase } from './supabase.js';

/** The list, or null when it could not be read: never an empty list that hides a failure. */
export async function loadNewcomers(client = supabase) {
  if (!client) return null;
  try {
    const { data, error } = await client.rpc('church_newcomers');
    return error || !Array.isArray(data) ? null : data;
  } catch {
    return null;
  }
}

/** The office's answer: 'member' or 'visitor'. */
export async function answerNewcomer(userId, as, client = supabase) {
  try {
    const { data, error } = await client.rpc('answer_newcomer', { p_user: userId, p_as: as });
    return error ? { ok: false } : { ok: true, name: data };
  } catch {
    return { ok: false };
  }
}

const rows = async (fn, client) => {
  try {
    const { data, error } = await client.rpc(fn);
    return error || !Array.isArray(data) ? [] : data;
  } catch {
    return [];
  }
};
/** The church's own lists that hold a name like this person's and are tied to nobody (DR-2524). The office alone is shown them. */
export const loadSameNames = async (client = supabase) => (client ? rows('church_same_names', client) : []);
/** When each person who came made their account: { userId: iso }. */
export const loadSince = async (client = supabase) =>
  client ? Object.fromEntries((await rows('church_newcomers_since', client)).map((r) => [r.user_id, r.since])) : {};
/** The office's yes: that record is this person. */
export async function tieRecord(userId, recordId, client = supabase) {
  try {
    const { data, error } = await client.rpc('tie_church_record', { p_user: userId, p_record: recordId });
    return error ? { ok: false } : { ok: true, place: data };
  } catch {
    return { ok: false };
  }
}

/** Who carries the name of somebody already in the church, and what that one already does (DR-2669, 0506). The office alone is told. */
export const loadAlreadyHere = async (client = supabase) => (client ? rows('church_already_here', client) : []);
const did = async (fn, args, client) => {
  try {
    const { data, error } = await client.rpc(fn, args);
    return error ? null : data;
  } catch {
    return null;
  }
};
/** Two accounts of one person become one (0427). { ok, join } or { ok: false, reason }. */
export async function makeThemOne(one, two, client = supabase) {
  const r = await did('admin_same_person', { p_one: one, p_two: two }, client);
  return r && r.joined ? { ok: true, join: r.joined } : { ok: false, reason: (r && r.reason) || '' };
}
export const undoOne = async (join, client = supabase) => ({ ok: (await did('admin_not_same_person', { p_join: join }, client)) === true });
export const sayTwoPeople = async (one, two, client = supabase) => ({ ok: (await did('church_say_two_people', { p_one: one, p_two: two }, client)) === true });
