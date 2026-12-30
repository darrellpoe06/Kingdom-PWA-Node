# DR-2501: Who is who, from every record we keep

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** B
**Type:** product
**Area:** `infra/supabase/migrations-auto/0436-who-is-who.sql`, `who-is-who.js`, `WhoTheyAre.jsx`, `AccessUsageMetrics.jsx`, `WhoIsIn.jsx`
**Sent in by:** Darrell, 2026-12-28: "all the key performance indicators should be something that tells you whether or not they're connected to somebody that's already there... find what we need to connect and make sure that those things are connected and that we can easily see who's who when they come into anywhere."
**Pairs with:** DR-2497, DR-2498, DR-2499, DR-2386

## Context

An account showed a name and "No space yet" while a home, an application or a job held the same cell or email.

## What was measured

- Seventeen kinds of record name a person with a cell, an email or an account, across Poe Properties, The Love Corner, Moore Divahs and TLC. None was read beside the sign-in.
- An application is not looked at when somebody signs in; only a home is (DR-2498).

## Impact

The owner sees who somebody is the moment they come in, and one number to watch.

## Decision

1. `who_is_who()` puts each account beside every record with the same cell or email, and says whether it is connected.
2. It only reads. It lets nobody in and changes nothing.
3. An owner sees the spaces they run and no others. No app's records are told to another app's people.
4. **The number:** people signed in, on a record that gives them a place, and not connected to it. It should be zero.
5. An application, a stay, a request or an order says who they are. It is not counted as broken.
6. What somebody asked TLC about their care is never in it.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: Signups and Poe Properties show it | the church, Moore Divahs and TLC screens do not yet | open: each app shows its own people on its own screen; re-review: 2026-12-31 |
| Every person: owner, another owner, a worker, a stranger | each signed in as in the test | closed |
| Not in the app yet: somebody on a record with no account | "Tenants in the app" lists tenants only | open: the same list for workers and members; re-review: 2026-12-31 |
| What was already there: the badge, places and apps on each row | kept as they were; this is a line under them | closed |
| What could be lost | nothing is written | closed |
| Every road in: cell, email, joined accounts, added emails | all read | closed |
| When it fails: the read does not answer | it says so, never "everyone is connected" | closed |
| Who watches it: the number, when the page is opened | no message goes out | open: a daily word to the owner while it is not zero; re-review: 2026-12-30 |
| Signed in as them: an applicant and a worker, made up | seen by their own owner alone | open: the real list, once it is live; re-review: 2026-12-30 |
| An applicant who signs in and wants to see their application | known by name here; they follow it by their link | open: tie it to their sign-in; re-review: 2026-12-31 |

## Verification

`0436-who-is-who-smoke.sql` on the full database, and `who-is-who.test.jsx`.
