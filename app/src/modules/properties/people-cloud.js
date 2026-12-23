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

export async function setInviteCapabilities(ids, roleLabel, caps, client = supabase) {
  if (inviteGrantsNothing(roleLabel, caps)) return { ok: false, reason: 'no-capabilities' };
  return write(ids, { capabilities: capabilitiesFor(roleLabel, caps) }, client);
}
