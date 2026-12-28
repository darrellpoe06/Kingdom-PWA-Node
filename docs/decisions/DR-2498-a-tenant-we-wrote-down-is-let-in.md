# DR-2498: A tenant we wrote down is let in

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** B
**Type:** product
**Area:** `infra/supabase/migrations-auto/0433-a-tenant-we-wrote-down-is-let-in.sql`, `app/src/lib/use-on-screen.js`, `InstallAppButton.jsx`, `ReportActions.jsx`, `install-help.js`
**Sent in by:** Darrell, 2026-12-28: "Do I have to add her after she is already added", "we're building this to make sure tenants can get inside their space".
**Pairs with:** DR-0313, DR-1167, DR-2473, DR-2484, DR-2486

## Context

A tenant made an account and could not get into her home, and she and the owners could not write to each other. The Install steps on her iPhone were cut off at the left.

## What was measured

- On the house database at 4:00 PM: no home with a tenant had its tenant connected.
- Her name, cell and email were on her home from December 24. She made an account at 3:13 PM with that same email. A message to her was saved at 3:23 PM; nobody's phone rang.
- `claim_property_access()` compared her address with invitations only, never with the home. Nobody had written her one.
- The Install box hung from its button's right edge (`right-0`, 256 px wide). Her button sits at the left, so more than half of it was off the screen. Share has moved under the three dots on newer iPhones.

## Impact

A tenant on record is in the first time she signs in or opens the app again. Messages sent before that are waiting for her.

## Decision

1. The cell or email on a home's record is the invitation. `claim_property_access()` runs `come_home()` on every sign-in.
2. It connects only a home with no tenant account yet, by an address the person signs in with. One address under two names waits for an owner. What an owner took away stays away.
3. The owners and managers are told in Team talk, by name and home, with the way to undo it.
4. A box that opens under a button is measured and kept on the screen. The iPhone steps say where Share is now, name the app, and say that installing is not needed.

Accepted risk, the same as an invitation today (0151): the house does not send a code to prove an email or a cell, so whoever first opens an account with a tenant's address is taken to be them. That is why the owners are told each time.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: PoeTech, Poe Properties, Signups | one rule in the database, for all of them | closed |
| Every person: a household member, one address under two names | not let in by this | open: say which home is mine, and an owner connects; re-review: 2026-12-29 |
| Not in the app yet: tenants who have no account | the record waits for them | open: a list of who is not in, with a text of the link; re-review: 2026-12-29 |
| What was already there: invitations, People, taking access away | unchanged, and used by this | closed |
| What could be lost: the messages sent before | they stay on the home and she reads them | closed |
| Every road in: cell and PIN, email, two linked accounts | all of them, through `my_identity_emails()` | closed |
| When it fails: "Sent" was shown when nobody could read it | still shown today | open: say she is not in yet, and keep a record of each step; re-review: 2026-12-29 |
| Who watches it: nobody was told | Team talk says who came in | open: a daily count of tenants not in; re-review: 2026-12-30 |
| An address is not proven with a code | the owners are told each time | open: send a code once email sending is on; re-review: 2027-01-08 |

**Found 5:18 PM by a practice tenant walked through the real screens:** once in, she read "Nobody lives at this door yet". The page hides what came before a tenancy began (0306, October 21), and `loadMyDoors` never read that date, so every real tenant's messages and work orders were hidden. Fixed; `a-tenant-sees-what-the-app-loads.test.js` holds the read and the page together. Also: nobody is asked for a name we already hold (DR-2473).

## Verification

`0433-a-tenant-we-wrote-down-is-let-in-smoke.sql` signs in as each person on the full database: by email, by cell, twice, one address under two names, a home already taken, and after access is taken away. `a-tenant-comes-home.test.jsx` places the box at every position on five widths.
