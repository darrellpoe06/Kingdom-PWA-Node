// A MEMBER IS TOLD BEFORE ANYTHING DISAPPEARS (DR-2415). Only an owner or an admin deletes a home (DR-2396), and the
// database holds that. This screen did not know it: a member saw the home go, and come back at the next load. Now who is
// asking is read first. A home that is only on this device, never saved to the shared record, is theirs to remove.
import { loadMyLandlordSeat } from '../modules/properties/cloud.js';

export const NOT_YOURS = 'Only an owner or an admin can delete a home. Nothing was changed. Ask an owner if this one should go.';
export const NOT_CHECKED = 'We could not check who may delete this home, so nothing was changed. Try again in a moment.';

/** True when it was deleted. */
export async function askToDeleteHome(home, remove, { seat = loadMyLandlordSeat, ask = (m) => window.confirm(m), tell = (m) => window.alert(m) } = {}) {
  if (home.remoteUuid) {
    const got = await seat();
    if (!got.ok) {
      tell(NOT_CHECKED);
      return false;
    }
    if (got.seat && !['owner', 'admin'].includes(got.seat.role)) {
      tell(NOT_YOURS);
      return false;
    }
  }
  if (!ask(`Delete property "${home.name}"? Snowball math will recompute without it.`)) return false;
  remove(home.id);
  return true;
}
