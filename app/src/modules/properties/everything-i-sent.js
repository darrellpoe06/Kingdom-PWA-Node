// Everything one person has sent about their home, in one list, newest first (DR-2503's dated gap, DR-2517).
// Each row is their own, asked for by their own account, and the database gives nothing else.
import { supabase } from '../../lib/supabase.js';

const KINDS = [
  { table: 'tenant_messages', who: 'sender_user_id', at: 'sent_at', cols: 'id,body,sent_at', say: (r) => ['Message', r.body] },
  {
    table: 'tenant_maintenance_requests',
    who: 'created_by',
    at: 'created_at',
    cols: 'id,title,detail,status,created_at',
    say: (r) => ['Repair', [r.title || r.detail, r.status && `now: ${String(r.status).replace(/[_-]/g, ' ')}`].filter(Boolean).join(', ')],
  },
  { table: 'property_documents', who: 'uploaded_by', at: 'uploaded_at', cols: 'id,title,kind,uploaded_at', say: (r) => ['Paper', r.title || r.kind || ''] },
  { table: 'property_photos', who: 'uploaded_by', at: 'uploaded_at', cols: 'id,caption,kind,uploaded_at', say: (r) => ['Picture', r.caption || ''] },
];

/** { ok, rows: [{ id, at, kind, words }], missed: ['Paper'] }. A kind that could not be read is named, never left out quietly. */
export async function loadEverythingISent(tenancyId, client = supabase) {
  const { data: s } = await client.auth.getSession();
  const me = s?.session?.user?.id;
  if (!me) return { ok: false, rows: [], missed: [] };
  const got = await Promise.all(
    KINDS.map(async (k) => {
      try {
        const { data, error } = await client
          .from(k.table)
          .select(k.cols)
          .eq('tenancy_id', tenancyId)
          .eq(k.who, me)
          .order(k.at, { ascending: false })
          .limit(200);
        if (error) throw error;
        return {
          rows: (data || []).map((r) => {
            const [kind, words] = k.say(r);
            return { id: `${k.table}:${r.id}`, at: r[k.at], kind, words: String(words || '') };
          }),
        };
      } catch {
        return { rows: [], missed: k.say({})[0] };
      }
    })
  );
  return { ok: true, rows: got.flatMap((g) => g.rows).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)), missed: got.map((g) => g.missed).filter(Boolean) };
}
