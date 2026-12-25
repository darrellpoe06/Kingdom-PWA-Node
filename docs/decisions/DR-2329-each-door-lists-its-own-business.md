# DR-2329 — Each door lists its own business

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Extends:** DR-2278 (counted until answered), DR-2214 (the landlord is told), DR-0444 (a notice opens its own door)

## Context

Darrell, reading four rental applications in the Love Corner's notifications: "Is that just because I have access to all of them ... or do I have something to worry about when it comes down to new people knowing Poe Properties business about applicants? Verify those workflows and make sure that they work appropriately."

## What was measured

- **Nobody else in the church was given them.** The database hands an application to the landlord's own people and to a manager given that power. A new church member is placed in the church and in a space of their own.
- A church owner, admin, member and viewer, a person signed in with no church, and a person not signed in each read none of a landlord's applications, tenant forms or homes.
- Alerts sent to a closed phone go to the owners and admins of the business the alert came from.
- **The list was not sorted by door.** Whoever runs Poe Properties read applicants' names and addresses inside the church app, where the person beside them could read them too. The alert the app raises while it is in the background carried the name as well.

## Impact

No record reached the wrong account. A name could still be read off the right person's phone.

## Decision

1. **A door lists and counts its own business.** The church, TLC and Moore Divahs doors never list a rental item. Poe Properties lists rental work and messages. PoeTech, the family's own app, lists everything.
2. **Nothing is lost.** In another door, the people who run the homes read one line: how many are waiting, no names, and the way there.
3. **No applicant's or tenant's name goes on a lock screen.**
4. **The wall is the database.** Sorting by door is courtesy on top of it, and is never the only thing in the way.

## Verification

`0386-church-people-and-the-rentals-smoke.sql` on every change and daily on the live database; `church-door-keeps-rentals-out.test.jsx`.
