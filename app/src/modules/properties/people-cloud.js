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
