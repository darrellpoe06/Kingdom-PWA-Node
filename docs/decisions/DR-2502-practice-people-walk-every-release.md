# DR-2502: Practice people walk every release

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** B
**Type:** way
**Area:** `scripts/e2e/practice-people.mjs`, `scripts/e2e/practice-people.sh`, `.github/workflows/ci.yml` (door-journeys), `app/src/lib/my-details.js`, `app/src/components/PropertiesDoor.jsx`
**Sent in by:** Darrell, 2026-12-28, 5:13 PM CT: "we got to be able to create some sort of fake users... And then now we know all parts because we literally tested all parts." 5:19 and 5:26 PM, on Poe Properties asking for his name: "you already have that information"; "there's a lot of space at the top."
**Pairs with:** DR-2498, DR-2499, DR-2473, DR-0076

## Context

A real tenant was the first person to walk our front door. Each part had passed its own test; nobody had walked the whole way.

## What was measured

- The first practice tenant, on her first walk, got in and read "Nobody lives at this door yet". The page hid what came before a date the read never asked for, since October 21. No tenant was connected yet, so none had met it.
- An account with a full name and no separate first and last name was asked for its name. It had one.
- With the top tucked away, Poe Properties still had two bars. They are one now, 49 to 51 px from 412 px up, with everything that was on them.

## Impact

A break on the way in stops the release, not a person.

## Decision

1. Practice people are made up. They live only in a throwaway copy of the whole database, built from the real migrations. The walk refuses a database whose name does not end in `_ci`.
2. They use the built app in a phone-sized Chrome and tap what a person taps. Each step is checked on the screen and in the database.
3. The same walk runs with the fix taken away and must stop.
4. A new kind of person, or a new way in, gets a walk in the same release.
5. Nobody is asked for what we already hold. A button that asks says what for.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: only Poe Properties is walked | the tenant's screens | open: The Love Corner, Moore Divahs, TLC, PoeTech; re-review: 2026-12-31 |
| Every person: one kind of twelve | new tenant | open: roommate, applicant, worker, manager, owner, outside landlord next; re-review: 2026-12-30 |
| Not in the app yet: what the walk found is in the build log | a red check | open: the last walk shown in the app with the logs (DR-2500); re-review: 2026-12-31 |
| What was already there: `door-journeys.mjs` | kept; the walk runs after it, on the same build | closed |
| What could be lost | no control was removed; the sizes are a drop-down under 1100 px in the one bar | closed |
| Every road in: an email with a PIN | walked, with the real account server part | open: cell only, Google, an invitation link; re-review: 2026-12-30 |
| When it fails: it names the person, the step and what was on the screen, with a picture | proven by taking the fix away | closed |
| Who watches it: every release | wired in the checks | closed |
| Signed in as them: Ruth, a made-up tenant | in, reads, answers, sends a repair, comes back | closed |
| Phone alerts, Add to Home Screen and Google's own page | cannot be walked this way | open: a real phone, by hand, once; re-review: 2027-01-04 |

## Verification

`practice-people.sh` on the whole database: eight steps pass; with `come_home` emptied, it stops at "is in her own home". `a-person-is-shown-by-name-and-number.test.jsx`, `a-tenant-sees-what-the-app-loads.test.js`, `properties-door-looks-like-poetech.test.jsx`.
