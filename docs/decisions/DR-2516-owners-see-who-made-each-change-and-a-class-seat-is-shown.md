# DR-2516: Owners see who made each change, and a class seat is shown

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** A (a dated gap, and a promise on a page that nothing kept)
**Type:** build
**Area:** `infra/supabase/migrations-auto/0445-owners-see-who-made-each-change.sql`, `app/src/modules/properties/tenant-form-cloud.js`, `app/src/modules/properties/tenant-form.js`, `app/src/components/MooreDoor.jsx`, `scripts/e2e/practice-people.mjs`
**Sent in by:** Darrell, 2026-12-28, 8:06 PM CT: "historical information... know when the latest and when it was first... make sure all these workflows work well and don't have any gaps."
**Pairs with:** DR-2502, DR-2505, DR-2506, DR-2509

## Context

DR-2505 kept every value a tenant's record has had and showed the role of who wrote it. Showing the name to owners was dated for 2026-12-30. DR-2502 owed a Moore Divahs class student and a TLC colleague.

## What was measured

- The database already kept who made each change. No screen read it.
- Moore Divahs says "your orders and class seats show up here". The database has had `my_moore_class_seats` since 0087. No screen called it.
- A new TLC colleague opens the office's link, makes a profile and has their packet. A stranger with the same link gets nothing. Nothing needed mending there.

## Decision

1. In "Everything we have been told, first to latest", owners and admins read the name beside the role: "from an owner, June Park". Everybody else who may read the change reads the role alone, as DR-2506 has it. Who may read a change is not altered.
2. A customer sees their own class seats: the class, its day and place, whose seat it is, and whether it is held.

## Impact

Changes already kept show their name at once. Nothing kept is altered.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: Poe Properties and Moore Divahs | done | closed |
| Every person: owner, member, tenant, stranger; student, second customer | each signed in as | closed |
| Not in the app yet: a class that has passed shows no day | it says it has passed | open: keep the day of past classes for those who held a seat; re-review: 2027-01-05 |
| What was already there: the history and My orders | untouched | closed |
| What could be lost: a name when a person's account is gone | the role stands | closed |
| Every road in: a seat written by email, or by account | both, by the database's own rule | closed |
| When it fails: names or seats cannot be read | the role stands; the seat list says so | closed |
| Who watches it: every release | the smoke and the walk run on every change | closed |
| Signed in as them: colleague and stranger at TLC | walked | closed |

## Verification

`0445-owners-see-who-made-each-change-smoke.sql`, `one-living-record.test.jsx`, `practice-people.mjs --only=customer` and `--only=colleague`.
