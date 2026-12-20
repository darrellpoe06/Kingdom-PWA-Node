// =============================================================================
// applications-cloud — the landlord's read and write of rental_applications
// =============================================================================
// Its own file (DR-2119): cloud.js is at its line ceiling, and the applicant's
// side (the INSERT, `submitApplication`) stays there with the public form.
// These two are the landlord's side, which did not exist until now.
// =============================================================================
import supabase from '../../lib/supabase.js';

const ok = (extra = {}) => ({ ok: true, ...extra });
const no = (reason, error) => ({ ok: false, reason, error: (error && error.message) || undefined });
const userId = async (client) => {
  try {
    return (await client.auth.getUser()).data?.user?.id || null;
  } catch {
    return null;
  }
};

/**
 * Every application this person may read (DR-2119). 0152's policy does the
 * scoping: the instance's own people and an application.review manager get
 * rows; anyone else gets none. Until this existed the table was written and
 * never read. A failed read is returned as a failure, so the screen cannot
 * say "none yet" over applications it could not load.
 */
export async function loadApplications(client = supabase) {
  try {
    const { data, error } = await client
      .from('rental_applications')
      .select(
        'id, instance_id, rental_id, applicant_name, applicant_email, applicant_phone, answers, status, decision_reason, decided_by, decided_at, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(500);
    if (error) return no('read-failed', error);
    return ok({ applications: data || [] });
  } catch (e) {
    return no('unexpected', e);
  }
}

/**
 * Record where an application stands. The patch comes from applications.js
 * `planDecision`, which has already refused a decision without a lawful
 * reason; the database refuses it again (0152). Who decided is stamped here,
 * from the session, never from the caller.
 */
export async function patchApplication(id, patch = {}, client = supabase) {
  if (!id) return no('no-application');
  try {
    const row = { ...patch };
    if (row.status === 'approved' || row.status === 'declined') row.decided_by = await userId(client);
    const { data, error } = await client.from('rental_applications').update(row).eq('id', id).select('id, status, decision_reason, decided_at').single();
    if (error) return no('update-failed', error);
    return ok({ application: data });
  } catch (e) {
    return no('unexpected', e);
  }
}
