# DR-2531: Each person is shown for what they are, and a tenant with an account is in their home

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** B (who a record is tied to)
**Type:** fix
**Area:** migrations `0453` and `0454`, `scripts/silo-sweep.sql`, `app/src/components/WhoTheyAre.jsx`, `app/src/lib/who-is-who.js`
**Sent in by:** Darrell, 2026-12-29, 9:14 to 9:20 PM CT, with pictures of Users & usage: "Why is [a tenant] not connected?... She already tried to log in. Why is it even an issue?" And that each person should carry the app they came to, and that church IT must not see what is only his. First: "What is this and why is this happening?... help me understand this and make this work right."
**Pairs with:** DR-0101, DR-2248, DR-2324, DR-2392, DR-2451, DR-2473, DR-2501, DR-2506, DR-2523
**Amends:** DR-2248: bringing in past applications marked the landlord as the applicant. DR-2392's version of that import keeps its rule (one deleted for good never comes back) and changes only whose name goes on it. DR-0101: what an invitation gives and to whom is unchanged; the same steps can now run for a person the database names itself. DR-2498: a tenant no longer has to come back to be let in. DR-2501: an invitation somebody has not opened yet is waiting on them, and is not counted as not connected.

## Context

Users & usage lists what each person is on our records. Under his own name it listed "Applied for a home. Connected" again and again, down the whole page. A tenant who had signed in the day before read "Not connected" and "No space yet".

## What was measured

The insert rule (0355) writes the signed-in account as the sender. The import of past applications (0359) goes through that rule on the landlord's account, and nothing took the name off after. On a practice copy, two applications brought in by an owner both read as the owner's.
- The tenant's email is on her home and on her account. The rule that lets her in (0433) went live after she last signed in, and it runs only when somebody signs in.
- A church person given IT, AI, media, projects and church staff all at once, against 393 tables in five spaces: nothing outside the church is read, changed or deleted. The list of every account opens for the Poe family only.

## Decision

1. An application that was brought in has no sender. Who brought it in is kept in `imported_by`. The ones already in are corrected the same way.
2. The applicant is still found by the cell or email on the application.
3. When a tenant's cell or email is on a home and they have an account, they are in it at once, and Team talk says so. Every guard of DR-2498 stays, and an owner, manager or worker of that space is never taken for its tenant.
4. The badge says the app and what they are to it: Poe Properties tenant, Moore Divahs customer. An invitation names the home, and one covered by "every home" is not listed as waiting.
5. A manager invited by her cell came in with her email, before the two were known to be one person, and held nothing. When a cell, an email or a second account is tied to a person, what waited under it is theirs at that moment; those already waiting are taken up once now. An owner still learns nothing by inviting an address (DR-2473).
6. The release sweep now tries a church IT person against every other app.
7. The same line said many times is one line with a count. Four lines show; the rest are one tap away.

## Impact

It costs nothing. No application is changed or removed; only whose it is.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: Users & usage, Who is in at Poe Properties | one component | closed |
| Every person: the owner, an applicant, a tenant, a manager, a church IT person | tried | closed |
| Not in the app yet: other records brought in from old books name the landlord as the one who entered them, which is right | read | closed |
| What was already there: every line is still there behind Show all | kept | closed |
| What could be lost: who brought an application in | its own column | closed |
| Every road in: the import, the public form | the form still names the signed-in applicant | closed |
| When it fails: an application with no cell or email is tied to nobody | it is in Applications as before | closed |
| When it fails: connecting goes wrong while a home is saved | the home is saved; they are let in when they sign in | closed |
| Who watches it: every release | the smokes and the sweep | closed |
| Signed in as them: the owner | practice copy; his own page after it lands | open: re-review: 2026-12-30 |

## Verification

`0453-an-application-is-the-applicants-smoke.sql`, `0454-a-tenant-with-an-account-smoke.sql`, `silo-sweep.mjs`, `who-is-who.test.jsx`.
