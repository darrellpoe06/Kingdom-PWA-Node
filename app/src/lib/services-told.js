// A service that is not one of the usual ones (New Year's Eve, a revival, a funeral), told to everybody once it is published
// (DR-2585, 0466). Its name, day and time only: who is doing what stays with the teams.
import { supabase } from './supabase.js';
import { makeEvent } from './church-calendar.js';

export async function servicesTold() {
  try {
    const { data, error } = await supabase.rpc('church_services_told');
    return error ? { ok: false } : { ok: true, data: data || [] };
  } catch {
    return { ok: false };
  }
}
const clock = (t) => {
  const m = /^(\d{1,2}):(\d\d)/.exec(t || '');
  return m ? `${Number(m[1]) % 12 || 12}:${m[2]} ${Number(m[1]) < 12 ? 'AM' : 'PM'}` : '';
};
export const servicesAsEvents = (rows) =>
  (rows || []).map((s) => makeEvent({ id: `told-${s.id}`, name: s.name, date: s.date, time: clock(s.time), source: 'told' })).filter(Boolean);
