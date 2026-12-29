# DR-2504: A new user never sees who applied for a home

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** A
**Type:** product
**Area:** `app/src/lib/arrivals-watch.js`, `app/src/components/RentalsWaiting.jsx`, `app/src/lib/reviewer-lens.js`, `scripts/reviewer-lens-registry-guard.mjs`
**Sent in by:** Darrell, 2026-12-28, reviewing as a new user: "Everyone should not be able to see that we have a tenant that's asking to be a tenant."
**Pairs with:** DR-1240, DR-2278, DR-0060

## Context

The "as a new user" screen showed an applicant's name, the home and the time.

## What was measured

- The arrivals watcher read the signed-in owner's own rows and never asked the lens. The red bar and the bell both show what it holds. The new test, run on the old code, shows private rows read under the lens.
- Opening the bar under the lens led to the public homes page: `PropertiesApp` already asks the lens.
- The database rule, tried as each of the 23 accounts on the hosted copy with a made-up application, then rolled back: 3 could read it, all owner or admin of Poe Properties. 20 could not. Signed out was refused.
- The guard of 2026-11-12 checked only files that ask the lens, so a file that never asked passed.

## Impact

The new-user screen no longer shows the owner's private alerts. Owners and managers see the bar and the bell as before.

## Decision

1. Under the lens the watcher keeps only the public lesson catalog and the church channel. It is an allow-list: a reader added later is hidden until it is named public.
2. The bar also asks the lens itself.
3. The guard fails a build when a file outside Properties reads who applied and never asks the lens.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: the bar, the bell, the phone's badge | one feed, closed at its source | closed |
| Every person: owner, manager, everyone else | the database decides, unchanged; tried on the hosted copy | open: the same count on the house database; re-review: 2026-12-29 |
| "As myself" view | still shows his own rows, as its banner says | closed |
| Not in the app yet: a view as one chosen role in every app | Properties has it (tenant, household, worker, manager); the other apps do not | open: the same view elsewhere; re-review: 2027-01-04 |
| What was already there: both review views, the bar, the bell | kept as they were for owners and managers | closed |
| Every road in: the bar's button, a direct link to Applications | both open the public homes page under the lens | closed |
| When it fails: a private read added later | hidden by default under the lens, and the bar checks for itself | closed |
| What could be lost: the owners' alert | a test holds it | closed |
| Who watches it: other private rows read outside their module | the guard covers applications and tenant forms | open: the same rule for the other private tables; re-review: 2027-01-04 |
| Signed in as them: an outside landlord, made up, right after a made-up application (DR-2502) | nothing of the owner's homes or applicants is on his screen, on every release | closed |

## Verification

`a-new-user-never-sees-who-applied.test.jsx` runs the real watcher, bar and bell both ways. `reviewer-lens-registry-guard.test.js` rule 4 plants a file that does not ask and sees the build refused.
