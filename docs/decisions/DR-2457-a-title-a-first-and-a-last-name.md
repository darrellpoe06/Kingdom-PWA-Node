# DR-2457: A title, a first name and a last name

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell, at 12:20, 12:25 and 1:33 PM CT
- **Extends:** DR-0342 (one profile for a person), DR-2451 (the bus ministry), DR-2455 (the owner chooses)
- **Word:** John 10:3

## Context

Titles matter in this church, and people share names. He asked for the title, the first name and the last name each in its own place, so everyone is clear who is who.

## What was measured

- A name was one line. Only the bus list had separate boxes, and it joined them into one line when it saved.
- Saving a profile wrote its name over the church's, so a title typed by the office would have been lost.

## Impact

Everyone in the church app, and anyone who makes an account.

## Decision

1. **A person keeps their own first and last name.** It follows them to every space they are in (0417).
2. **The church's office gives the title,** and may correct the name, in that church only. Nobody gives a title to themselves. A title opens nothing.
3. **The database puts the shown name together,** so the title stays when a profile is saved, is never written twice, and does not go home to a family's space.
4. The bus, ministry and choir lists say what the church says.
5. A title the office typed on the bus list is kept on the person when they sign in.
6. A new account asks for a first and a last name in two boxes. My profile has both, and "What people see" for someone who goes by something else.
7. **Nobody already here is renamed.** The office sees a guess at the parts, marked as a guess, and saves it or fixes it. "Van Dyke" and "Jr." are kept with the last name.
8. The church's list goes by last name.
9. An administrator does not change an owner's name.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Each ministry's jobs and what each is responsible for, as the bus has | agent | open: the next change; re-review: 2026-12-29 |
| Other forms (rentals, conference, prayer) still ask for one name | agent | open: two boxes on each; re-review: 2027-01-05 |

## Verification

`0417-names-smoke.sql` on the whole database; `a-title-a-first-and-a-last-name.test.jsx`.
