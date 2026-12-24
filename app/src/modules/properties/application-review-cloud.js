// The calls made about applicants (0362): read, and written one at a time.
import supabase from '../../lib/supabase.js';

export async function loadCalls(applicationId, client = supabase) {
  try {
    const { data, error } = await client.from('application_calls').select('*').eq('application_id', applicationId).order('called_at', { ascending: true });
    return error ? { ok: false, reason: error.message } : { ok: true, calls: data || [] };
  } catch (e) {
    return { ok: false, reason: String(e?.message || e) };
  }
}

export async function recordCall({ applicationId, contact, outcome, spokeTo, answers, notes }, client = supabase) {
  try {
    const { data, error } = await client.rpc('record_application_call', {
      p_application: applicationId,
      p_contact: contact,
      p_outcome: outcome,
      p_spoke_to: spokeTo || '',
      p_answers: answers || {},
      p_notes: notes || '',
    });
    return error ? { ok: false, reason: error.message } : { ok: true, id: data };
  } catch (e) {
    return { ok: false, reason: String(e?.message || e) };
  }
}
