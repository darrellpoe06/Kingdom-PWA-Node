// The changes behind DR-2265, as the signed-in owner may read them (RLS).
import { supabase } from '../../lib/supabase.js';

const LATEST = 500;

export async function loadTeamActivity(client = supabase) {
  try {
    const [e, r, o, d, h] = await Promise.all([
      client
        .from('door_events')
        .select('id, subject, subject_id, event, from_value, to_value, detail, at, by_user')
        .not('by_user', 'is', null)
        .order('at', { ascending: false })
        .limit(LATEST),
      client.from('tenant_maintenance_requests').select('id, title'),
      // Who opened which home's records, and why (0376); and who read which paper (0360).
      client.from('home_openings').select('id, rental_id, person, reason, said, at').order('at', { ascending: false }).limit(LATEST),
      client.from('property_document_reads').select('id, document_id, reader_user_id, reader_role, opened_at').in('reader_role', ['manager', 'worker']).order('opened_at', { ascending: false }).limit(LATEST),
      client.from('rentals').select('id, display_name, address'),
    ]);
    if (e.error) return { ok: false, reason: 'read-failed', error: e.error.message };
    const reads = d.error ? [] : d.data || [];
    const papers = reads.length ? await client.from('property_documents').select('id, title').in('id', [...new Set(reads.map((x) => x.document_id))]) : { data: [] };
    return {
      ok: true,
      events: e.data || [],
      requests: r.error ? [] : r.data || [],
      openings: o.error ? [] : o.data || [],
      reads,
      papers: papers.error ? [] : papers.data || [],
      homes: h.error ? [] : h.data || [],
      // Said on the page, never read as nobody looked (DR-0946).
      unread: !!(o.error || d.error),
    };
  } catch (err) {
    return { ok: false, reason: 'unexpected', error: String(err?.message || err) };
  }
}
