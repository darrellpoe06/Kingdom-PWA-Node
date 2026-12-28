// Every property at once: tenants, the team, and what the app sends by itself
// (DR-2310, 0375). The database decides who may, and who is reached.
import supabase from '../../lib/supabase.js';
import { ringForMessages } from './tell-the-landlord.js';

const why = (error) =>
  /does not exist|could not find the function|schema cache/i.test(error?.message || '')
    ? 'the database is still being updated for this; try again in a few minutes'
    : error?.message || 'the server could not be reached';
export async function ask(promise) {
  try {
    const { data, error } = await promise;
    return error ? { ok: false, reason: why(error) } : { ok: true, data };
  } catch (e) {
    return { ok: false, reason: why(e) };
  }
}

// Saved first, then the phones it is for ring (DR-2400).
const thenRing = async (instanceId, promise) => {
  const r = await ask(promise);
  if (r.ok) ringForMessages(instanceId);
  return r;
};

export const homesICanTell = (instanceId, c = supabase) => ask(c.rpc('homes_i_can_tell', { p_instance: instanceId }));
export const tellEveryone = (instanceId, body, homes, c = supabase) => thenRing(instanceId, c.rpc('tell_everyone', { p_instance: instanceId, p_body: body, p_homes: homes }));
export const tellTheTeam = (instanceId, body, audience, c = supabase) =>
  thenRing(instanceId, c.rpc('tell_the_team', { p_instance: instanceId, p_body: body, p_audience: audience }));
// Why a home might be the one to pick (nothing shown for this month's rent, a balance left,
// no form, a lease ending), and one person on the team by name (DR-2395, 0404).
export const homesToPick = (instanceId, c = supabase) => ask(c.rpc('homes_to_pick', { p_instance: instanceId }));
// Everybody who works with us, signed in or not (0430). A house that has not taken it yet answers with the ones who have signed in.
const notYet = (r) => !r.ok && /still being updated/.test(r.reason);
export const teamICanTell = async (instanceId, c = supabase) => {
  const r = await ask(c.rpc('everybody_i_can_tell', { p_instance: instanceId }));
  return notYet(r) ? ask(c.rpc('team_i_can_tell', { p_instance: instanceId })) : r;
};
export const tellPeople = async (instanceId, body, people, c = supabase) => {
  const say = (fn) => ask(c.rpc(fn, { p_instance: instanceId, p_body: body, p_people: people }));
  let r = await say('tell_these');
  if (notYet(r)) r = await say('tell_people');
  if (r.ok) ringForMessages(instanceId);
  return r;
};
export const loadTeamTalk = (instanceId, c = supabase) =>
  ask(
    c
      .from('property_team_messages')
      .select('id, audience, to_names, sender_user_id, sender_name, from_role, body, sent_at')
      .eq('instance_id', instanceId)
      .order('sent_at', { ascending: false })
      .limit(100)
  );
export const loadReminders = async (instanceId, c = supabase) => {
  const [rules, log] = await Promise.all([
    ask(c.from('property_reminder_rules').select('kind, is_on, days, words, leave_out').eq('instance_id', instanceId)),
    ask(c.from('property_reminder_log').select('kind, home, sent_at').eq('instance_id', instanceId).order('sent_at', { ascending: false }).limit(20)),
  ]);
  return rules.ok ? { ok: true, rules: rules.data || [], log: log.data || [] } : rules;
};
export const saveReminder = (instanceId, r, c = supabase) =>
  ask(c.rpc('save_reminder', { p_instance: instanceId, p_kind: r.kind, p_on: r.on, p_days: r.days, p_words: r.words, p_leave_out: r.leaveOut || null }));
export const remindersDue = (instanceId, kind, days, c = supabase) => ask(c.rpc('reminders_due', { p_instance: instanceId, p_kind: kind, p_days: days }));

// Opening the app is one of the two clocks (the other is a step in site-health.yml).
// It asks for nothing and chooses nothing; the database sends each one once.
let ran = false;
export function runReminders(instanceId = null, c = supabase) {
  if (ran || typeof c?.rpc !== 'function') return;
  ran = true;
  Promise.resolve(c.rpc('run_property_reminders'))
    .then(() => ringForMessages(instanceId))
    .catch(() => {});
}
