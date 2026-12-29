// The day somebody SAID they are leaving (0381), read on its own: the main read of
// the homes never names a column a database without 0381 lacks.
import supabase from '../../lib/supabase.js';
import { updateTenancy, updateRental } from './cloud.js';
import { loadRecordChanges, loadTenantRecord, saveTenancyDetails } from './tenant-form-cloud.js';
import { loadWhoElse } from './household-cloud.js';

export async function leavingDay(tenancyId, client = supabase) {
  try {
    const { data, error } = await client.from('rental_tenancies').select('moving_out_on').eq('id', tenancyId).maybeSingle();
    return error ? null : data?.moving_out_on || null;
  } catch {
    return null;
  }
}
export const CLOUD = Object.freeze({ updateTenancy, updateRental, leavingDay, loadTenantRecord, loadRecordChanges, saveTenancyDetails, loadWhoElse });
