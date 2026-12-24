// One home's picture order, in one write (DR-2308, 0374).
import supabase from '../../lib/supabase.js';

/** @returns {{ok:boolean, reason?:string}} */
export async function arrangePhotos(rentalId, ids, start = 10, client = supabase) {
  if (!rentalId || !ids?.length) return { ok: false, reason: 'there is nothing to arrange' };
  try {
    const { data, error } = await client.rpc('arrange_photos', { p_rental: rentalId, p_ids: ids, p_start: start });
    if (!error) return Number(data) === ids.length ? { ok: true } : { ok: false, reason: `${data} of ${ids.length} pictures could be moved` };
    if (!/arrange_photos/.test(error.message || '') || !/does not exist|could not find/i.test(error.message || '')) return { ok: false, reason: error.message };
    // The database is a few minutes behind the app: the same order, a row at a time.
    const all = await Promise.all(
      ids.map((id, i) =>
        client
          .from('property_photos')
          .update({ sort_order: start + i * 10 })
          .eq('id', id)
      )
    );
    const bad = all.find((r) => r.error);
    return bad ? { ok: false, reason: bad.error.message } : { ok: true };
  } catch (e) {
    return { ok: false, reason: e?.message || 'the server could not be reached' };
  }
}
