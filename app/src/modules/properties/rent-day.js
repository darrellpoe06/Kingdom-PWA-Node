// The day rent is due at a home (DR-2656, 0498).
import supabase from '../../lib/supabase.js';

export async function setRentDay(tenancy, day, client = supabase) {
  try {
    const { error } = await client.rpc('set_rent_day', { p_tenancy: tenancy, p_day: day });
    return error ? { ok: false, reason: error.message } : { ok: true };
  } catch (e) {
    return { ok: false, reason: String(e?.message || e) };
  }
}
