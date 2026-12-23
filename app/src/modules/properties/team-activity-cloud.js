// The changes behind DR-2265, as the signed-in owner may read them (RLS).
import { supabase } from '../../lib/supabase.js';

const LATEST = 500;

export async function loadTeamActivity(client = supabase) {
  try {
    const [e, r] = await Promise.all([
      client
        .from('door_events')
        .select('id, subject, subject_id, event, from_value, to_value, detail, at, by_user')
        .not('by_user', 'is', null)
        .order('at', { ascending: false })
        .limit(LATEST),
      client.from('tenant_maintenance_requests').select('id, title'),
    ]);
    if (e.error) return { ok: false, reason: 'read-failed', error: e.error.message };
    return { ok: true, events: e.data || [], requests: r.error ? [] : r.data || [] };
  } catch (err) {
    return { ok: false, reason: 'unexpected', error: String(err?.message || err) };
  }
}
