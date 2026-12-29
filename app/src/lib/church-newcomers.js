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
