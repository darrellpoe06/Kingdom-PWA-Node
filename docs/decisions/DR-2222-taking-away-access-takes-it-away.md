# DR-2222: Taking away access takes it away, and the check marks can change

**Date:** 2026-12-23
**Status:** Accepted
**Tier:** B (a trigger, one column, one function, three narrower reads; it removes access from people already removed)
**Type:** fix
**Area:** migration 0357; `app/src/modules/properties/PeopleTab.jsx` (moved out of `PropertiesApp.jsx`), `people-cloud.js`, `people.js`, `cloud.js`, `model.js`
**Sent in by:** Darrell, 2026-12-22: "we also want to be able to make sure our manager, Earlene, is able to use this, and we're able to see what she's doing, and she's not able to see what we're doing... unless we say she can see. And we also have check marks on those."
**Reserved:** `refs/heads/reserve/dr-2222` on origin.
**Pairs with:** DR-0101 ("a revoked toggle actually revokes"), DR-1594, DR-1597, DR-1198, DR-0621

## Context

DR-0101 promised that every capability is an individual, revocable toggle and that revoking works. This is the first of four steps on his property-management direction; the managers' 1099 team, the current-tenant form, and texts into work orders follow.

## What was measured

- **"Take away access" marked the invitation and nothing else.** What a person holds is written when they first sign in, in four other places. On a real PostgreSQL a manager still read rent after it was taken back.
- **It marked one invitation.** A person invited by phone and by email kept what the other gave.
- **A removed worker kept reading** every job ever sent to them (0337 reads `assigned_to`).
- **The check marks were asked once**, on the invitation. No screen could change them.
- **A removed person could not be invited again**: the old invitation holds their place in a unique index.
- **A refused write said it was done**: the database answers "no rows", not an error.
- **The family's shared door notes** are read by the manager, the worker and the tenant. The landlord's own `property_notes` were already closed to a manager; the preview showed them to her anyway.

## Decision

1. **The invitation is the one source** (0357). Revoked, given back, or its check marks changed, what the person holds is rebuilt from every live invitation they claimed. A deliberate refusal written by hand stays (DR-1594).
2. **People** shows each person's check marks with "Change what they may do", "Take away access" and "Give access back", handed to the owner alone and enforced by the database.
3. **"Only the family sees this"** on a door note. A restrictive policy: no grant opens it, and nobody else can write one.
4. **The record stays**: who had a job, who wrote what, who paid.
5. **On arrival, everyone already taken off a door is taken off it.** A tenant let back in through the waiting list (DR-0957) keeps their place.

## Verification

- `0357-taking-away-access-smoke.sql`: owner, manager, worker, tenant and household, before, unchecked, removed and restored; the manager cannot change her own marks. Fails with the trigger off.
- The 0337 smoke, unwired since DR-1594 (`re-review: 2026-11-26`), now runs in the door-work job. It caught this change overwriting a deliberate refusal.
- `taking-away-access-takes-it-away.test.jsx`, 8 cases.

## Not done, and why

- **Cameras given by link** are taken back on the Cameras tab, where the NAS ends the link. The message says so. `re-review: 2026-12-30`.
- **Not seen on the live database** from here. `re-review: 2026-12-26`.
