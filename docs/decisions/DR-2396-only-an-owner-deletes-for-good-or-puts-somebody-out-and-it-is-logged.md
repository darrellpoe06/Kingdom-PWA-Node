# DR-2396 — Only an owner deletes for good or puts somebody out, and it is logged

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell
- **Extends:** DR-2392 (an application deleted for good), DR-2320 (who lives here)

## Context

Darrell: "Only people who can delete tenants and information for good is me and my wife, or admin, meaning like one of us. We want to log it. We want to be the ones that push out anybody that we need."

## What was measured

| Who could, before | Found |
| --- | --- |
| Delete a home, and everything under it | any member of the business |
| Delete a 1099 worker's record | any member |
| Mark a tenant as moved out | any member |
| Delete a lease or a payment | the owner; an admin could not |
| Delete an application, a tenant's row, or take access away | the owner and an admin, as it should be |
| Delete a tenant from the app | nobody; there was no button |
| Written down | an application, and a person removed from the space. Nothing else |

On Poe Properties, Darrell is the owner and Christina is an admin.

## Impact

One wrong tap by a helper could take a home and its whole history, with no word of who did it.

## Decision

1. Only an owner or an admin deletes a home, a tenant, a worker's record, or their rent, repairs, messages, notes, papers and pictures. The rule stands under every table, so no other road in the app gets past it.
2. Only an owner or an admin ends a tenant's time, or takes away their sign-in.
3. An owner can delete a tenant for good: from the home, or from a past tenant in Door history. A test goes whole. A real person needs their name typed: everything about them goes, and the rent amounts and repairs stay with the home under "A former tenant".
4. Every one of these is written down: what, where, who did it, and when. An owner reads it under Every property, Put out and deleted. Nobody can change it. Somebody put out is named; somebody deleted is not.
5. A member keeps the everyday edits: a phone number, a rent amount, a note.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Homes, workers, leases and payments open to the wrong hands | agent | closed |
| A member who taps Delete on the PoeTech side sees it go, and come back at the next load | agent | open: say no before the tap; re-review: 2026-12-28 |
| What was deleted or put out before today | agent | open: not known, and the log says so; re-review: 2027-01-08 |

## Verification

- `0405-owner-deletes-smoke.sql`: a member, a manager, a worker, a tenant and a stranger are each refused a home, a worker, a tenant, an ending and the log; the wall holds with a policy opened by mistake; an admin and the owner are not refused; the money and the repair stay; no name is left in the log or the home's history.
- `only-an-owner-deletes.test.jsx`: the button, the typed name, and the log.
