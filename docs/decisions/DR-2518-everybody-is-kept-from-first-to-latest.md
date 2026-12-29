# DR-2518: Everybody is kept from first to latest

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** B (one new list for owners and admins; nobody else reads more)
**Type:** build
**Area:** `infra/supabase/migrations-auto/0447-everybody-is-kept-from-first-to-latest.sql`, `app/src/modules/properties/PersonHistory.jsx`
**Sent in by:** Darrell, 2026-12-28, 8:06 PM CT: "We also want historical information... so we can know when the latest and when it was first."
**Pairs with:** DR-2505, DR-2506, DR-2508, DR-2516

## Context

DR-2505 kept every name, cell and email of a tenant. It left everybody else open: workers, managers, members and the bus ministry.

## What was measured

Read in the code and tried in the practice copy: changing a worker's name or a bus driver's cell replaced the old one, and nothing said what it was before. After this change, an owner reads both, with the day and who changed it.

## Decision

1. The tables keep it themselves, so no screen can forget: invited people, the bus ministry, the church roll, every member of a space, and the 1099 worker list.
2. Only the name, the cell and the email are kept. Notes, pay, tax papers and care records are not touched.
3. Owners and admins of that space read it. A manager, a member and another space do not. Nobody changes or removes a line.
4. What is on file today is the first value we can stand behind (DR-2505). The day it was first typed was never kept, and the list says so.
5. A record deleted for good takes its history with it. A seat that ends keeps its history.

## Impact

Nobody's access changes. A number typed another way is not a change. It costs nothing.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: Poe Properties People, church People, the bus ministry, the 1099 worker list | the same list a tenant's record has | closed |
| Every person: owner, member, another space's owner | the smoke signs in as each | closed |
| Not in the app yet: the church roll, and Moore Divahs and TLC members | kept from today; those spaces have no page to show it on yet (DR-2509) | open: re-review: 2027-01-04 |
| What was already there: a tenant's history and putting one back | untouched | closed |
| What could be lost: a correction over a good number | the one before is kept | closed |
| Every road in: a screen, a sign-in, a sync | the table writes it, whichever road | closed |
| When it fails: it cannot be read | the page says so, and to open it again | closed |
| Who watches it: every release | the smoke and the owner's walk run on every change | closed |
| Signed in as them: an owner | walked | closed |

## Verification

`0447-everybody-is-kept-from-first-to-latest-smoke.sql`, `everybody-is-kept-from-first-to-latest.test.jsx`, `practice-people.mjs --only=owner`.
