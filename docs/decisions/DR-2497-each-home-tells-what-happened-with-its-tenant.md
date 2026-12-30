# DR-2497: Each home tells what happened with its tenant, and anyone can write before they are matched

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** B
**Type:** product
**Area:** `infra/supabase/migrations-auto/0435-a-tenant-is-connected.sql`, `MyHomeAsk.jsx`, `WhoIsIn.jsx`, `connect-cloud.js`, `WhichHome.jsx`, `people-placement.js`, `scripts/sealed-read.mjs`
**Sent in by:** Darrell, 2026-12-28: "What is the metadata show that happened or occurred between the two? We should have some sort of record that explain that in detail... So in a way, when the failure happens, we know."; "Do I have to add her after she is already added"; "Why are the logs public?"
**Pairs with:** DR-2498, DR-2499, DR-2500, DR-1167, DR-2400

## Context

DR-2498 lets in a tenant whose cell or email is on a home. This is for the rest: somebody whose sign-in is written nowhere, a roommate, and an owner who has to see what went wrong.

## What was measured

- On the messages page an owner was told "Sent, and on the record" for a home with no account on it.
- "Add to a space" on Signups wrote the word Tenant with no home (`tenancyId: null`), so it let nobody in. People You Know did the same.
- Two reads of the house database had printed people's feedback in a public log (DR-2500).

## Impact

Nobody who lives with us is left looking at homes for rent. An owner sees who is in, and why a message was not read.

## Decision

1. Somebody signed in and not matched says which home is theirs and writes at once. The owners' phones ring. The answer comes to the same place.
2. An owner lets them in with one press, as the tenant or in the household. What was said comes with them. A manager may answer, and does not let anyone in.
3. "Tenants in the app" lists each home: in, has an account, invited, or not in yet, with a text of the link.
4. "What happened" on each home shows every step with its time, and the reason when one failed. The words of a message are never in it.
5. "Sent" is said only when somebody there can read it.
6. Adding a tenant from Signups or contacts asks which home. The one with their cell or email on it is chosen already.
7. A tenant's card has Edit first, with all contact information: name, cell, email, another phone and email, mailing address, emergency contact, and who lives there. The email was not shown there, and could not be changed (Darrell, 5:09 PM: "Why can't I edit her information?").
8. A read about people prints only locked to the one who asked; asked without a key, nothing is read.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: Poe Properties, Signups, People You Know | all three ask or show the home | closed |
| Every person: tenant, roommate, manager, owner, stranger | each signed in as in the test | closed |
| Not in the app yet: a tenant with no account | listed, with a text of the link | closed |
| What was already there: People, invitations, taking access away | unchanged, and used by this | closed |
| What could be lost: words written before they are matched | they come along, by the same hands at the same times | closed |
| Every road in: a home with nobody written on it | not on the list to choose; the screen says to use People | open: offer it here too; re-review: 2026-12-31 |
| When it fails: a phone that does not ring | "What happened" says so and why | closed |
| Who watches it: the count of homes not in | shown when the page is opened | open: tell an owner each day while it is not zero; re-review: 2026-12-30 |
| Signed in as them: a made-up tenant, end to end in the database | passes | open: a real one, once it is live; re-review: 2026-12-30 |
| Whether each message was opened | we know only that they opened the app after it | open: mark it when the thread is on their screen; re-review: 2027-01-04 |

## Verification

`0435-a-tenant-is-connected-smoke.sql` signs in as each person on the full database. `a-tenant-is-connected.test.jsx` works every button on both sides.
