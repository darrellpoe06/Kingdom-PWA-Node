// A roommate's own cell and email, and who else lives in a home (DR-2517, 0446).
import { supabase } from '../../lib/supabase.js';

/** What this person has told us about themselves on this home, newest first; null when it could not be read. */
export async function loadMyWays(tenancyId, client = null) {
  try {
    const db = client || supabase;
    const { data: s } = await db.auth.getSession();
    const me = s?.session?.user?.id;
    if (!me) return null;
    const { data, error } = await client
      .from('household_told_us')
      .select('phone,email,at')
      .eq('tenancy_id', tenancyId)
      .eq('user_id', me)
      .order('at', { ascending: false });
    return error ? null : data || [];
  } catch {
    return null;
  }
}

export async function tellThemHowToReachMe(tenancyId, phone, email, client = null) {
  try {
    const db = client || supabase;
    const { error } = await db.rpc('tell_us_how_to_reach_me', { p_tenancy: tenancyId, p_phone: phone, p_email: email });
    return { ok: !error };
  } catch {
    return { ok: false };
  }
}

/** For the people who run the home: [{ user_id, name, relationship, told }]; null when it could not be read. */
export async function loadWhoElse(tenancyId, client = null) {
  try {
    const db = client || supabase;
    const { data, error } = await db.rpc('who_else_lives_here', { p_tenancy: tenancyId });
    return error || !Array.isArray(data) ? null : data;
  } catch {
    return null;
  }
}
