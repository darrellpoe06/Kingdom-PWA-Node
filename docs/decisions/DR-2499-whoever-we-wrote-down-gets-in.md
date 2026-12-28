# DR-2499: Whoever we wrote down gets in, in every app

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** B
**Type:** way
**Area:** `scripts/people-on-record.json`, `scripts/people-on-record.mjs`, `scripts/open-gaps.mjs`, `docs/00-foundations/_root/WHOEVER-WE-WROTE-DOWN-GETS-IN.md`
**Sent in by:** Darrell, 2026-12-28: "These user accounts need to be solid. This is only one app... make sure our workflows are actually gap proof"; "What the gap's doing if it didn't find this?"; "Any future build or any build now perpetually."
**Pairs with:** DR-2498, DR-2486, DR-0076, DR-0621

## Context

A tenant we had written down signed in and was treated as a stranger (DR-2498). Every check had passed.

## What was measured

- `open-gaps.mjs` reads only gaps that somebody wrote. It cannot find one nobody thought of.
- 42 tables keep a person's cell or email. Read one by one: 8 let that person in and a test signs in to prove it, 22 do not or are not proven, 12 are not a person's place.
- The check found four of them, two in Moore Divahs, that had been missed in a reading by hand the same hour.

## Impact

The same break is refused at the build in every app, now and for anything new.

## Decision

1. If we wrote down a cell or an email, signing in with it puts that person in their place.
2. Every table that keeps one has an answer on the list, found from the database's own definitions. No answer, no build.
3. "In" needs a test that writes the person down, signs in as them, and runs on every release.
4. The gap table has a ninth row from here on: "Signed in as them".
5. A path no real person has used is called built, not proven.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: all five apps and the Academy | each table is on the list by app | closed |
| Every person: 22 kinds who do not get in, or are not proven | named with a day each, on the list | open: the ones most used first; re-review: 2026-12-30 |
| Not in the app yet: people written down with no account | the list says how they will get in | open: a daily count of written down against in; re-review: 2026-12-30 |
| What was already there: the eight questions, the open-gaps list | kept, and added to | closed |
| What could be lost | nothing is changed for anyone who is in | closed |
| Every road in: email, cell, a joined account, a link | `my_identity_emails()` knows them all; three doors do not use it yet | open: the church, TLC and Moore Divahs; re-review: 2026-12-31 |
| When it fails: the build stops and says what to add | tested with six kinds of wrong answer | closed |
| Who watches it: every release, and every session start | wired to both | closed |
| Signed in as them: a tenant, by email and by cell, on a made-up home | gets in, reads what was sent, answers | open: a real tenant, once 0433 is live; re-review: 2026-12-29 |
| A person kept inside a jsonb column, or a column with another name | not found by the check | open: read the jsonb writers once; re-review: 2027-01-04 |

## Verification

`people-on-record.test.js` runs the check on the real definitions and proves it catches: a new table, a column added later, a missing function, a missing test, one that is not run, one that never signs in, one that never writes the person down, and an open one with no day.
