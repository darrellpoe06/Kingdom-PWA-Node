// A past application is the landlord's to open (DR-2324, 0383). The database decides
// who may, and writes each opening down; this asks and reports.
import supabase from '../../lib/supabase.js';

const ask = async (go) => {
  try {
    const { data, error } = await go();
    return error ? { ok: false, reason: error.message } : { ok: true, data };
  } catch (e) {
    return { ok: false, reason: e?.message || 'the server could not be reached' };
  }
};
export const openPast = (id, c = supabase) => ask(() => c.rpc('open_past_application', { p_application: id }));
export const whoOpened = (id, c = supabase) =>
  ask(() => c.from('past_application_openings').select('by_name, reason, at').eq('application_id', id).order('at', { ascending: false }).limit(50));
export const whoHasPast = (instanceId, c = supabase) => ask(() => c.from('past_application_access').select('person, given_at').eq('instance_id', instanceId));
export const givePast = (instanceId, person, yes, c = supabase) =>
  ask(() => c.rpc('give_past_applications', { p_instance: instanceId, p_person: person, p_yes: yes }));

/** Why it was open, in words. */
export const WHY_OPEN = Object.freeze({
  'applied-again': 'they applied again',
  given: 'the landlord gave them every past application',
});
