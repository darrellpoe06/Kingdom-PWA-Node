// =============================================================================
// respect — how the people at a home talk to each other, for the owner (DR-2295)
// =============================================================================
// Darrell, 2026-12-24: "use this application to see who the problem is... if
// it's a manager, we should be able to see that... If it's a tenant talking
// crazy, slick... we deal in respect, and this is not respect."
//
// Two witnesses, and neither is a verdict: a person who read the message and
// marked it, and a short list of words that are worth a look. The owner reads
// the message itself, with what was said just before it, and decides.
// Pure, except the three calls at the end.
// =============================================================================
import supabase from '../../lib/supabase.js';

const WORDS = [
  /\bf+[u*]+c+k\w*/i,
  /\bsh[i*]+t+\w*/i,
  /\bb[i*]tch\w*/i,
  /\ba[s*]{2}(hole)?\b/i,
  /\bdamn\b/i,
  /\b(stupid|idiot|dumb|moron|ignorant)\b/i,
  /\bshut (the \w+ )?up\b/i,
  /\byou(['’]?re| are| ?all are)? (so |just |such )?(a )?(crazy|lazy|trash|liars?|worthless|slow)\b/i,
  /\b(i['’]?ll|i will|gonna|going to) (hurt|beat|kill|get) (you|u)\b/i,
];

/** The words in a message that are worth a look, as they were written. */
export function wordsToLookAt(body = '') {
  return [...new Set(WORDS.map((w) => (String(body).match(w) || [])[0]).filter(Boolean))];
}

const ROLE = { tenant: 'Tenant', household: 'Household', worker: '1099 worker', manager: 'Manager', landlord: 'Family' };
const OURS = new Set(['manager', 'landlord']);
const median = (list) => {
  const s = [...list].sort((a, b) => a - b);
  return s.length ? s[Math.floor((s.length - 1) / 2)] : null;
};

/** 95 minutes -> "about 2 hours" */
export function howLong(ms) {
  if (ms === null || ms === undefined) return '';
  const m = Math.round(ms / 60000);
  if (m < 60) return `${Math.max(m, 1)} minute${m > 1 ? 's' : ''}`;
  const h = Math.round(m / 60);
  return h < 48 ? `about ${h} hour${h === 1 ? '' : 's'}` : `about ${Math.round(h / 24)} days`;
}

/**
 * Everyone who wrote, with what is worth reading, the most marked first.
 * A tenant's message waits for the next word from us; the wait is counted to
 * whoever answered it.
 */
export function howWeTalk({ messages = [], marks = [], invites = [], tenancies = [] } = {}) {
  const names = new Map();
  for (const t of tenancies || []) if (t?.tenant_user_id && t.tenant_name) names.set(t.tenant_user_id, t.tenant_name);
  for (const i of invites || []) if (i?.claimed_by && String(i.display_name || '').trim()) names.set(i.claimed_by, i.display_name.trim());
  const marked = new Map();
  for (const k of marks || []) marked.set(k.message_id, [...(marked.get(k.message_id) || []), k]);
  const people = new Map();
  const waiting = new Map(); // tenancy -> when a tenant's side first wrote and nobody answered
  const before = new Map();
  for (const m of [...(messages || [])].filter((x) => x?.id).sort((a, b) => String(a.sent_at).localeCompare(String(b.sent_at)))) {
    const id = m.sender_user_id || `role:${m.from_role}`;
    if (!people.has(id))
      people.set(id, {
        id,
        name: names.get(id) || ROLE[m.from_role] || 'Someone',
        role: ROLE[m.from_role] || m.from_role,
        sent: 0,
        marked: 0,
        looks: [],
        waits: [],
      });
    const p = people.get(id);
    p.sent += 1;
    const words = wordsToLookAt(m.body);
    const on = marked.get(m.id) || [];
    if (on.length) p.marked += 1;
    if (on.length || words.length) p.looks.push({ id: m.id, at: m.sent_at, body: m.body, words, marks: on, before: before.get(m.tenancy_id) || null });
    if (OURS.has(m.from_role)) {
      const since = waiting.get(m.tenancy_id);
      if (since) p.waits.push(Date.parse(m.sent_at) - since);
      waiting.delete(m.tenancy_id);
    } else if (m.from_role !== 'worker' && !waiting.has(m.tenancy_id)) waiting.set(m.tenancy_id, Date.parse(m.sent_at));
    before.set(m.tenancy_id, { body: m.body, who: names.get(id) || ROLE[m.from_role] || 'Someone' });
  }
  return [...people.values()]
    .map((p) => ({ ...p, answers: median(p.waits), looks: p.looks.reverse() }))
    .sort((a, b) => b.marked - a.marked || b.looks.length - a.looks.length || b.sent - a.sent);
}

const no = (reason, error) => ({ ok: false, reason, error: error?.message || null });
export async function markMessage(messageId, why = '', off = false, client = supabase) {
  try {
    const { error } = await client.rpc('write_message_mark', { p_message: messageId, p_why: why, p_off: off });
    return error ? no('refused', error) : { ok: true };
  } catch (e) {
    return no('unexpected', e);
  }
}
/** The marks the signed-in person made; an owner reads them all. */
export async function loadMarks(client = supabase) {
  try {
    const { data, error } = await client.from('message_marks').select('message_id, by_user, why, at').order('at', { ascending: false }).limit(1000);
    return error ? no('read-failed', error) : { ok: true, marks: data || [] };
  } catch (e) {
    return no('unexpected', e);
  }
}
export async function loadHowWeTalk(client = supabase) {
  try {
    const [m, k, t] = await Promise.all([
      client.from('tenant_messages').select('id, tenancy_id, sender_user_id, from_role, body, sent_at').order('sent_at', { ascending: false }).limit(1000),
      loadMarks(client),
      client.from('rental_tenancies').select('id, tenant_user_id, tenant_name'),
    ]);
    if (m.error || !k.ok) return no('read-failed', m.error || { message: k.error });
    return { ok: true, messages: m.data || [], marks: k.marks, tenancies: t.data || [] };
  } catch (e) {
    return no('unexpected', e);
  }
}
