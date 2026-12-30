// =============================================================================
// people-cloud — give access back, and change what a person may do (DR-2222)
// =============================================================================
// Both write the INVITATION. The database rebuilds what the person holds from
// it (0357), so the app never writes a grant itself. A write that matched no
// row is said as refused: row-level security answers "nobody", not an error.
// =============================================================================
import supabase from '../../lib/supabase.js';
import { capabilitiesFor, inviteGrantsNothing } from './model.js';

const list = (ids) => (Array.isArray(ids) ? ids : [ids]).filter(Boolean);

async function write(ids, patch, client) {
  if (!client) return { ok: false, reason: 'offline' };
  if (!list(ids).length) return { ok: false, reason: 'nobody' };
  try {
    const { data, error } = await client.from('property_access_invites').update(patch).in('id', list(ids)).select('id');
    if (error) return { ok: false, reason: 'write-failed', error: error.message };
    return data && data.length ? { ok: true } : { ok: false, reason: 'only the owner can change this' };
  } catch (e) {
    return { ok: false, reason: 'unexpected', error: e.message };
  }
}

export const giveAccessBack = (ids, client = supabase) => write(ids, { revoked: false }, client);

/** One invitation, with the person's other way in when it is known. A house that has not taken 0425 yet gets it without. */
export async function putInvite(client, row, other = null) {
  const put = (r) => client.from('property_access_invites').insert(r).select().single();
  const first = await put(other ? { ...row, other_email: other } : row);
  return other && first.error && /other_email/.test(String(first.error.message || '')) ? put(row) : first;
}

/** Accounts this owner already sees, to pick from, and the pairs that look like one person. [] when not allowed or not there yet. */
export async function loadPeopleToPlace(instanceId, client = supabase) {
  const get = async (fn, args) => {
    try {
      const { data, error } = await client.rpc(fn, args);
      return !error && Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  };
  const [known, same] = await Promise.all([instanceId ? get('people_to_place', { p_instance: instanceId }) : [], get('admin_likely_same')]);
  return { known, same };
}
export async function makeOne(one, two, client = supabase) {
  try {
    const { data, error } = await client.rpc('admin_same_person', { p_one: one, p_two: two });
    return error ? { ok: false } : { ok: !!(data && data.joined), reason: data && data.reason, join: data && data.joined };
  } catch {
    return { ok: false };
  }
}

/** The owner writes a person's name, on every invitation that puts them here (DR-2473). */
export const namePerson = (ids, name, client = supabase) => write(ids, { display_name: String(name || '').trim() }, client);

/** The owner writes a person's cell and email (0429). Leave one out to leave it as it is; '' takes it out. */
export async function writeContact(ids, { phone, email } = {}, client = supabase) {
  if (phone === undefined && email === undefined) return { ok: true };
  if (!client) return { ok: false, reason: 'offline' };
  try {
    const { data, error } = await client.rpc('write_their_contact', { p_invites: list(ids), p_phone: phone ?? null, p_email: email ?? null });
    if (error) return { ok: false, reason: 'write-failed', error: error.message };
    return data && data.saved ? { ok: true } : { ok: false, ...(data || {}) };
  } catch (e) {
    return { ok: false, reason: 'unexpected', error: e.message };
  }
}

/**
 * Make someone a manager, a 1099 worker, or on call, and set their check marks,
 * in one write (0365). No check mark is "on call" for a worker and refused for
 * a manager. The database asks who is pressing: only the owner changes a row.
 */
export async function setPropertyRole(ids, role, caps = [], name = '', client = supabase) {
  if (!client) return { ok: false, reason: 'offline' };
  if (!list(ids).length) return { ok: false, reason: 'nobody' };
  if (role === 'manager' && inviteGrantsNothing(role, caps)) return { ok: false, reason: 'no-capabilities' };
  try {
    const { data, error } = await client.rpc('set_property_role', {
      p_invites: list(ids),
      p_role: role,
      p_capabilities: capabilitiesFor(role, caps),
      p_name: String(name || '').trim() || null,
    });
    if (error) return { ok: false, reason: 'write-failed', error: error.message };
    return Number(data) > 0 ? { ok: true } : { ok: false, reason: 'only the owner can change this' };
  } catch (e) {
    return { ok: false, reason: 'unexpected', error: e.message };
  }
}
