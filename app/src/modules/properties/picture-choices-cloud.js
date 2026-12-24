// WHAT A PICTURE CAN DO BEYOND ITS OWN PAGE (DR-2311): be used on any home of
// its building, and go on a job. Existing tables and their own rules: 0314
// refuses a home outside the building, 0260 takes a job's scope from the job.
import { supabase } from '../../lib/supabase.js';
import { buildingKey, sameApartment } from './apartment.js';
import { fileWorkOrder, postJobDoc } from './cloud.js';
import { buildMaintenanceRequest } from '../../lib/tenant-portal.js';

const no = (reason, error) => ({ ok: false, reason: error?.message || reason });
const DONE = ['resolved', 'declined', 'cancelled'];

/** Every home of the picture's building: where it lives, and which others use it. */
export async function homesForPicture(photo, client = supabase) {
  try {
    const { data: all, error } = await client.from('rentals').select('id, slug, display_name, instance_id, address, unit');
    if (error) return no('read-failed', error);
    const own = (all || []).find((r) => r.id === photo.rental_ref);
    const key = own ? buildingKey(own.address, own.unit) : '';
    if (!key) return { ok: true, homes: [] };
    const { data: rows, error: e2 } = await client.from('door_photo_order').select('rental_id').eq('photo_id', photo.id);
    if (e2) return no('read-failed', e2);
    const on = new Set((rows || []).map((r) => r.rental_id));
    const homes = (all || [])
      .filter((r) => r.instance_id === own.instance_id && buildingKey(r.address, r.unit) === key)
      .map((r) => ({ ...r, lives: r.id === own.id, shares: r.id !== own.id && sameApartment(r, own), on: on.has(r.id) }));
    return { ok: true, homes };
  } catch (e) {
    return no('unexpected', e);
  }
}

/** Use the picture on another home, after what that home already uses; or stop. */
export async function putOnHome(home, photoId, use, client = supabase) {
  try {
    if (!use) {
      const { error } = await client.from('door_photo_order').delete().eq('rental_id', home.id).eq('photo_id', photoId);
      return error ? no('write-failed', error) : { ok: true };
    }
    const { data, error } = await client.from('door_photo_order').select('position').eq('rental_id', home.id);
    if (error) return no('read-failed', error);
    const position = Math.max(0, ...(data || []).map((r) => Number(r.position) || 0)) + 10;
    const row = { rental_id: home.id, photo_id: photoId, instance_id: home.instance_id, position };
    const w = await client.from('door_photo_order').upsert([row], { onConflict: 'rental_id,photo_id' });
    return w.error ? no('write-failed', w.error) : { ok: true };
  } catch (e) {
    return no('unexpected', e);
  }
}

const livesHere = async (rentalId, client) => {
  const { data: home, error } = await client.from('rentals').select('id, slug, instance_id').eq('id', rentalId).single();
  if (error) throw error;
  const refs = [home.id, home.slug].filter(Boolean);
  const t = await client.from('rental_tenancies').select('id').eq('instance_id', home.instance_id).eq('status', 'active').in('rental_ref', refs);
  if (t.error) throw t.error;
  return { home, tenancyIds: (t.data || []).map((x) => x.id) };
};

/** The jobs still open at this home, newest first. */
export async function openJobsAt(rentalId, client = supabase) {
  try {
    const { tenancyIds } = await livesHere(rentalId, client);
    let q = client.from('tenant_maintenance_requests').select('id, title, status, instance_id, tenancy_id, rental_id, created_at');
    q = tenancyIds.length ? q.or(`rental_id.eq.${rentalId},tenancy_id.in.(${tenancyIds.join(',')})`) : q.eq('rental_id', rentalId);
    const { data, error } = await q.order('created_at', { ascending: false });
    if (error) return no('read-failed', error);
    return { ok: true, jobs: (data || []).filter((j) => !DONE.includes(j.status)), tenanted: tenancyIds.length > 0 };
  } catch (e) {
    return no('read-failed', e);
  }
}

/** Put the picture on an open job, or start one with it. `image` is the picture itself. */
export async function putOnJob({ rentalId, job = null, title = '', role = 'landlord', image, note = '' }, client = supabase) {
  if (!image) return no('the picture did not open');
  try {
    let on = job;
    if (!on) {
      const built = buildMaintenanceRequest({ title, priority: 'normal' });
      if (!built.title) return no('say what the job is');
      const { home, tenancyIds } = await livesHere(rentalId, client);
      const made = await fileWorkOrder(
        {
          instance_id: home.instance_id,
          tenancy_id: tenancyIds[0] || null,
          rental_id: rentalId,
          created_by_role: role,
          title: built.title,
          detail: null,
          area: null,
          priority: 'normal',
          status: 'submitted',
        },
        client
      );
      if (!made.ok) return no(made.reason, made.error);
      on = made.row;
    }
    const r = await postJobDoc(
      {
        instance_id: on.instance_id,
        request_id: on.id,
        tenancy_id: on.tenancy_id,
        rental_id: on.rental_id || rentalId,
        outcome: null,
        followup: null,
        note: String(note || '').trim() || null,
        image_data: image,
      },
      client
    );
    // The job is there even when the picture is not: say which, never "failed".
    return r.ok ? { ok: true, job: on } : { ok: false, job: on, reason: `${job ? '' : 'the job was started, but '}the picture did not save` };
  } catch (e) {
    return no('unexpected', e);
  }
}

export const PICTURE_OPS = { homes: homesForPicture, putOnHome, jobs: openJobsAt, putOnJob };
