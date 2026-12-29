# DR-2508: The church office is told who came, and brings them in with one yes

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** B (new for the church office; nobody's access changes until the office says so)
**Type:** build
**Area:** `infra/supabase/migrations-auto/0442-the-church-office-is-told-who-came.sql`, `app/src/components/WhoCame.jsx`, `app/src/lib/church-newcomers.js`, `app/src/lib/arrivals.js`, `scripts/e2e/practice-people.mjs`
**Sent in by:** Darrell, 2026-12-28, 8:06 PM CT: "make sure all these workflows work well and don't have any gaps." 8:22 PM: "Gap analysis." 8:34 PM: understand what was decided before any change.
**Pairs with:** DR-2424, DR-2451, DR-2453, DR-2499, DR-2502, DR-2506

## Context

Somebody could sign in at The Love Corner, give a name, and be looked at by nobody. They joined nothing, which is right, and no one in the office knew they had come.

## What was measured

Walked on a phone in a practice copy, as a new visitor and as the church office. The visitor makes a profile, is in no part of the church, and is on the office's page by the name she gave. One tap seats her as a member. She then opens the same page and does not see the list.

## Decision

What was decided before, and how it stands:

| Decision | How it stands |
|---|---|
| DR-2451, 2: only the office brings a person into the church | kept. Signing in joins nothing |
| DR-2453, 3: a lock screen says somebody asks, never who | kept. The notice says "Somebody is waiting for you in Members." |
| DR-2453, 5: anyone signed in may ask for a ride, and joins nothing | kept |
| DR-1106: an email makes a member, only a role makes a governor | kept. This makes a member and nothing higher |
| DR-0367: a member asks for a tab, the office decides | kept. That is for people already in |

1. The Members page lists who signed in at the church app in the last 90 days and is not in the church. Owners and admins of the church only.
2. The office reads the name the person gave and the days they came. No email, no cell. If their cell or email is one the office already wrote on the roll or the bus, the page says whose.
3. Two answers. A member: they are in. A visitor: they stop waiting, are kept in a list, and can be brought in later.
4. The bell carries one line however many came, in the church's app and PoeTech only.
5. The visitor is told on the same page that the office sees that they came.

## Impact

Nobody's access changes by this landing. It costs nothing.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: the Members page and the bell | both | closed |
| Every person: visitor and office walked; member, driver and teacher | a member is refused by the database and sees no list | open: walk the bus driver and a class teacher; re-review: 2026-12-31 |
| Not in the app yet: a place to write the office's first hello from this list | the office opens Messages after | open: re-review: 2026-12-31 |
| What was already there: invite, leaders, claim links | untouched, and still five of the six steps | closed |
| What could be lost: a visitor marked by mistake | kept in the list, brought in any time | closed |
| Every road in: two ways to sign in, one person | one line, not two | closed |
| When it fails: the list cannot be read | it says so and nothing is lost | closed |
| Who watches it: every release | the walk and the smoke run on every change | closed |
| Signed in as them: visitor, member, office | database and screen | closed |
| Matches from ministry lists | those hold a name only, so nothing is guessed from them | open: when a cell is kept there; re-review: 2027-01-04 |
| Found on the way: the first sync of rental homes stops before it copies leases (`rentals-sync.js`, 423) | saving a home copies its lease; the sweep at sign-in never has | open: it would write to real leases, so it is proven in the practice copy first; re-review: 2026-12-30 |

## Verification

`0442-the-church-office-is-told-who-came-smoke.sql`, `the-church-office-is-told-who-came.test.jsx`, `practice-people.mjs --only=visitor`.
