// Filing what a landlord brought in, all or nothing, and taking a file back out
// (DR-2316, 0377).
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
export const bringIn = (instanceId, file, rows, c = supabase) =>
  ask(() => c.rpc('import_landlord_records', { p_instance: instanceId, p_file: file, p_rows: rows }));
export const takeOut = (importId, c = supabase) => ask(() => c.rpc('undo_landlord_import', { p_import: importId }));
export const broughtIn = (instanceId, c = supabase) =>
  ask(() =>
    c
      .from('record_imports')
      .select('id, file_name, counts, brought_at, undone_at')
      .eq('instance_id', instanceId)
      .order('brought_at', { ascending: false })
      .limit(20)
  );
