// The rentals' one inbox: what came in, what went out, who texted whom, and who may see it (DR-2487, 0431).
import supabase from '../../lib/supabase.js';
import { ask, homesICanTell, loadTeamTalk } from './every-property-cloud.js';

const IN = ['tenant', 'household', 'worker'];

/** Every message the reader may see, latest first. The database decides which; nothing is filtered out here. */
export async function loadInbox(instanceId, limit = 100, c = supabase) {
  const [mail, team, homes] = await Promise.all([
    ask(
      c
        .from('tenant_messages')
        .select('id, tenancy_id, sender_user_id, from_role, body, sent_at')
        .eq('instance_id', instanceId)
        .order('sent_at', { ascending: false })
        .limit(limit)
    ),
    loadTeamTalk(instanceId, c),
    homesICanTell(instanceId, c),
  ]);
  if (!mail.ok && !team.ok) return mail;
  const at = new Map((homes.data || []).map((h) => [h.tenancy_id, h]));
  const rows = [
    ...(mail.data || []).map((m) => {
      const h = at.get(m.tenancy_id) || {};
      const them = [h.who, h.home].filter(Boolean).join(', ') || 'a tenant';
      const came = IN.includes(m.from_role);
      return {
        id: m.id,
        way: came ? 'in' : 'out',
        from: came ? them : m.from_role === 'landlord' ? 'Owner' : m.from_role === 'manager' ? 'Manager' : 'The app',
        to: came ? '' : them,
        by: m.sender_user_id,
        body: m.body,
        at: m.sent_at,
      };
    }),
    ...(team.data || []).map((m) => ({
      id: m.id,
      way: m.from_role === 'worker' ? 'in' : 'out',
      from: m.sender_name || (m.from_role === 'landlord' ? 'Owner' : m.from_role),
      to: m.audience === 'some' ? m.to_names : m.audience === 'team' ? 'the whole team' : 'the owners and managers',
      by: m.sender_user_id,
      body: m.body,
      at: m.sent_at,
    })),
  ].sort((a, b) => String(b.at).localeCompare(String(a.at)));
  return { ok: true, data: rows, more: (mail.data || []).length >= limit, part: !mail.ok || !team.ok };
}

const asRows = (list, them, theirRole) =>
  (list || []).map((m) => {
    const came = m.from_role === theirRole;
    const us = m.sender_name || (m.from_role === 'landlord' ? 'Owner' : 'Manager');
    return { id: m.id, way: came ? 'in' : 'out', from: came ? them(m) : us, to: came ? '' : them(m), by: came ? null : m.sender, body: m.body, at: m.sent_at };
  });
const said = (c, table, parent, name, instanceId, limit) =>
  ask(
    c
      .from(table)
      .select(`id, from_role, sender, sender_name, body, sent_at, ${parent}!inner(${name}, instance_id)`)
      .eq(`${parent}.instance_id`, instanceId)
      .order('sent_at', { ascending: false })
      .limit(limit)
  );
/** What applicants (DR-2578), people with a question before applying (DR-2582) and we said to each other, for the owners' inbox. */
export async function loadApplicantTalk(instanceId, limit = 100, c = supabase) {
  const [a, q] = await Promise.all([
    said(c, 'application_messages', 'rental_applications', 'applicant_name', instanceId, limit),
    said(c, 'home_question_messages', 'home_questions', 'asker_name', instanceId, limit),
  ]);
  if (!a.ok && !q.ok) return a;
  return {
    ok: true,
    data: [
      ...asRows(a.data, (m) => `${m.rental_applications?.applicant_name || 'Somebody'}, who applied`, 'applicant'),
      ...asRows(q.data, (m) => `${m.home_questions?.asker_name || 'Somebody'}, asking about a home`, 'asker'),
    ],
    more: (a.data || []).length >= limit || (q.data || []).length >= limit,
    part: !a.ok || !q.ok,
  };
}

export const startTexting = (instanceId, body, homes, people, texter, c = supabase) =>
  ask(c.rpc('start_texting', { p_instance: instanceId, p_body: body, p_homes: homes, p_people: people, p_texter: texter || null }));
export const loadTexts = (instanceId, c = supabase) => ask(c.rpc('texts_and_who_sent_them', { p_instance: instanceId }));
export const itWasTexted = (id, went = true, c = supabase) => ask(c.rpc('it_was_texted', { p_text: id, p_went: went }));
export const whoSeesIt = (instanceId, c = supabase) => ask(c.rpc('who_sees_the_inbox', { p_instance: instanceId }));
export const letThemSee = (instanceId, person, how, from, until, c = supabase) =>
  ask(c.rpc('let_them_see', { p_instance: instanceId, p_person: person, p_how: how, p_from: from || null, p_until: until || null }));

const midnight = (day) => new Date(`${day}T00:00:00`);
/** The two days a person picks, as moments: the season holds all of its last day. '' in either is nothing. */
export function moments(how, from, until) {
  if (!['from', 'season'].includes(how)) return { from: null, until: null };
  const end = until && how === 'season' ? midnight(until) : null;
  if (end) end.setDate(end.getDate() + 1);
  return { from: from ? midnight(from).toISOString() : null, until: end ? end.toISOString() : null };
}
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
