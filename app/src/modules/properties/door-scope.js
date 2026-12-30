// =============================================================================
// door-scope.js — a home's record is read for that home and shown on that home
// (DR-2577)
// =============================================================================
// Darrell, 2026-12-30: "What happens when you send messages... why do we see
// messages for one property in another etc?!"
//
// A message is written to one tenancy, and a tenancy is on one home. Sending
// was always right. Reading was not: the landlord's read of a home asks for
// every tenancy that home has had, and the list of those tenancies came from
// the home that was open BEFORE, for as long as the new home's own list was
// still on its way (or for good, when the older read answered last). A read
// that failed also left the last home's messages on the screen under the new
// home's name. These three functions close all three doors:
//   doorKey        - the one name a home's reads are filed under
//   earlierOnDoor  - the tenancies asked for are this home's, never the last
//   recordOnDoor   - a record is shown only on the home it was read for
// =============================================================================

export const EMPTY_RECORD = Object.freeze({
  requests: [],
  messages: [],
  notes: [],
  docs: [],
  rent: [],
  notices: [],
  unreadable: [],
});

/** The key a home's reads are stamped with: its rentals id, else its slug. */
export function doorKey({ rentalId = null, rentalRef = null } = {}) {
  return [rentalId || '', rentalRef || ''].join('|');
}

/**
 * The earlier tenancies of THIS home, for the landlord's read. Empty unless the
 * home data was read for this same home, and each tenancy must name this home.
 */
export function earlierOnDoor(doorData, { rentalId = null, rentalRef = null } = {}) {
  if (!doorData || doorData.for !== doorKey({ rentalId, rentalRef })) return [];
  return (doorData.tenancies || [])
    .filter((t) => t && t.id && t.rental_ref && (t.rental_ref === rentalRef || t.rental_ref === rentalId))
    .map((t) => t.id)
    .sort();
}

/** The work door's own key: the tenancy and the home together. */
export function workKey(workDoor) {
  return workDoor ? `${workDoor.tenancyId || ''}|${workDoor.rentalId || ''}` : '';
}

/**
 * What the record shows on this home: the record read for it, or nothing while
 * its own read is on the way. A read that failed shows nothing, and says so.
 */
export function recordOnDoor(record, workDoor) {
  if (!workDoor || !record || record.for !== workKey(workDoor)) return EMPTY_RECORD;
  return record;
}

/** A failed read is filed as unread on this home, never as the last home's record. */
export function failedRecord(workDoor) {
  return {
    ...EMPTY_RECORD,
    for: workKey(workDoor),
    unreadable: ['work orders', 'messages', 'notes', 'payments', 'notices'],
  };
}
