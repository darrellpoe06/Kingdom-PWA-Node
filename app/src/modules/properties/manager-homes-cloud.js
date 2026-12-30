// A manager's homes, why each is open, and the log of who opened what (DR-2315,
// 0376). The database decides; this asks and reports.
import supabase from '../../lib/supabase.js';

const why = (error) =>
  /does not exist|could not find the function|schema cache/i.test(error?.message || '')
    ? 'the database is still being updated for this; try again in a few minutes'
    : error?.message || 'the server could not be reached';
async function ask(go) {
  try {
    const { data, error } = await go();
    return error ? { ok: false, reason: why(error) } : { ok: true, data };
  } catch (e) {
    return { ok: false, reason: why(e) };
  }
}

export const homesToday = (instanceId, person, c = supabase) => ask(() => c.rpc('manager_homes_today', { p_instance: instanceId, p_person: person }));
export const setHomes = (instanceId, person, how, always, c = supabase) =>
  ask(() => c.rpc('set_manager_homes', { p_instance: instanceId, p_person: person, p_how: how, p_always: always }));
export const loadRules = (instanceId, c = supabase) =>
  ask(() => c.from('manager_homes').select('person, how, always_homes, set_at').eq('instance_id', instanceId));
export const closedToMe = (instanceId, c = supabase) => ask(() => c.rpc('homes_closed_to_me', { p_instance: instanceId }));
export const openHome = (rentalId, said = null, c = supabase) => ask(() => c.rpc('open_home', { p_rental: rentalId, p_said: said }));

/** Why a home is open, in words: for the owner's page and for the log. */
export const REASON = Object.freeze({
  every: 'it is one of their homes',
  always: 'you always leave it open to them',
  advertised: 'it is advertised',
  job: 'a job there is open',
  message: 'the tenant wrote in the last 3 days',
  rent: 'rent is coming up or not in yet',
  said: 'they wrote a reason',
});
