// =============================================================================
// door-occupancy — is anyone living there? One answer, for every page (DR-2273)
// =============================================================================
// Darrell, 2026-12-23: "We only have the advertised places empty... the others we
// have their data and they pay currently." The Doors board said 1 rented and 10
// available, because it looked only for a tenancy record; Real Estate said one
// empty, because it looked only at the word on the home. Both now ask here:
//   a tenant on record        rented, even while it is advertised for the next one
//   advertised                empty
//   paying, late or occupied  rented, whether or not a tenant is written down yet
//   anything else             empty
// Pure. The family's own home is not a rental and is settled before this is asked.
// =============================================================================
const LIVED_IN = new Set(['paying', 'late', 'partial', 'occupied']);

/** A tenancy counts when somebody is named in it or it has begun (DR-0870: an unnamed pending one is the unit's own file). */
export const hasTenant = (t) => Boolean(t) && !(t.status === 'pending' && !t.tenant_name && !t.tenant_user_id);

export function isRentedDoor(rental, tenancy = null) {
  if (hasTenant(tenancy) && tenancy.status !== 'ended') return true; // one that ended is history (DR-2320)
  if (!rental || rental.listed_at || rental.listedAt) return false;
  return LIVED_IN.has(
    String(rental.status || '')
      .trim()
      .toLowerCase()
  );
}
