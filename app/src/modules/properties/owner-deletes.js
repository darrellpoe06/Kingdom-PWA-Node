// Only an owner deletes for good or puts somebody out, and each time is written down
// (DR-2396, 0405). Darrell 2026-12-25: "Only people who can delete tenants and information
// for good is me and my wife... We want to log it." The database is the wall; this asks it.
import supabase from '../../lib/supabase.js';

const ask = async (go) => {
  try {
    const { data, error } = await go();
    return error ? { ok: false, reason: error.message } : { ok: true, data };
  } catch (e) {
    return { ok: false, reason: e?.message || 'the server could not be reached' };
  }
};
export const deleteTenant = (id, { test = false, name = '' } = {}, c = supabase) =>
  ask(() => c.rpc('delete_tenant', { p_tenancy: id, p_test: test, p_name: name }));
export const loadPutOutLog = (instanceId, c = supabase) =>
  ask(() => c.from('put_out_log').select('id, what, place, person, by_name, at').eq('instance_id', instanceId).order('at', { ascending: false }).limit(200));

export const A_FORMER_TENANT = 'A former tenant';
/** What the log says for one line: what happened, who, where. */
export const saysWhat = (r) => {
  const what = String(r.what || '');
  return [what.charAt(0).toUpperCase() + what.slice(1), r.person, r.place && r.place !== '*' ? r.place : ''].filter(Boolean).join(' · ');
};
