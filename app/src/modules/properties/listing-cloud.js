// Reading and saving a listing (DR-2307, 0373).
import supabase from '../../lib/supabase.js';

const say = (error) =>
  /does not exist|could not find the function/i.test(error?.message || '')
    ? 'the database is still being updated for this; try again in a few minutes'
    : error?.message || 'the server could not be reached';

/** The family's own order and words, put on the public rows. The rows stand without them. */
export async function withListingLines(rows, client = supabase) {
  if (!Array.isArray(rows) || !rows.length || typeof client?.rpc !== 'function') return rows || [];
  try {
    const late = new Promise((r) => {
      setTimeout(() => r({ data: null }), 5000);
    });
    const { data } = await Promise.race([client.rpc('public_listing_lines'), late]);
    const by = new Map((Array.isArray(data) ? data : []).filter((x) => x && Array.isArray(x.lines)).map((x) => [x.id, x.lines]));
    return by.size ? rows.map((r) => (by.has(r.id) ? { ...r, listing_lines: by.get(r.id) } : r)) : rows;
  } catch {
    return rows;
  }
}

export async function loadListing(rentalId, client = supabase) {
  try {
    const { data, error } = await client.rpc('listing_for_edit', { p_rental: rentalId });
    if (error) return { ok: false, reason: say(error) };
    return data ? { ok: true, listing: data } : { ok: false, reason: 'this listing is not yours to change' };
  } catch (e) {
    return { ok: false, reason: say(e) };
  }
}

export async function saveListing(rentalId, patch, client = supabase) {
  try {
    const { data, error } = await client.rpc('save_listing', { p_rental: rentalId, p_patch: patch });
    return error ? { ok: false, reason: say(error) } : { ok: true, listing: data };
  } catch (e) {
    return { ok: false, reason: say(e) };
  }
}
