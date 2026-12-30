# DR-2531: An application belongs to whoever applied

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** B (who a record is tied to)
**Type:** fix
**Area:** migration `0453`, `app/src/components/WhoTheyAre.jsx`, `app/src/lib/who-is-who.js`
**Sent in by:** Darrell, 2026-12-29, 9:14 PM CT, with a picture of Users & usage: "What is this and why is this happening?... help me understand this and make this work right."
**Pairs with:** DR-2248, DR-2324, DR-2501
**Amends:** DR-2248: bringing in past applications marked the landlord as the applicant.

## Context

Users & usage lists what each person is on our records. Under his own name it listed "Applied for a home. Connected" again and again, down the whole page.

## What was measured

The insert rule (0355) writes the signed-in account as the sender. The import of past applications (0359) goes through that rule on the landlord's account, and nothing took the name off after. On a practice copy, two applications brought in by an owner both read as the owner's.

## Decision

1. An application that was brought in has no sender. Who brought it in is kept in `imported_by`. The ones already in are corrected the same way.
2. The applicant is still found by the cell or email on the application.
3. The same line said many times is one line with a count. Four lines show; the rest are one tap away.

## Impact

It costs nothing. No application is changed or removed; only whose it is.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: Users & usage, Who is in at Poe Properties | one component | closed |
| Every person: the owner, an applicant, somebody with many records | tried | closed |
| Not in the app yet: other records brought in from old books name the landlord as the one who entered them, which is right | read | closed |
| What was already there: every line is still there behind Show all | kept | closed |
| What could be lost: who brought an application in | its own column | closed |
| Every road in: the import, the public form | the form still names the signed-in applicant | closed |
| When it fails: an application with no cell or email is tied to nobody | it is in Applications as before | closed |
| Who watches it: every release | the smoke | closed |
| Signed in as them: the owner | practice copy; his own page after it lands | open: re-review: 2026-12-30 |

## Verification

`0453-an-application-is-the-applicants-smoke.sql`, `who-is-who.test.jsx`.
