# DR-2488: A person is edited from anywhere

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell, 11:59 AM CT, on PoeTech's Signups list: he should be able to edit and add from here as well, wherever he wants, so they have control
- **Extends:** DR-2482 (name, cell and email on every person), DR-2473 (one person, one account)
- **Word:** 1 Corinthians 14:40

## Context

DR-2482 put the four boxes on a rental's People tab. Someone with no rental had nowhere to be corrected, and an owner had to know which tab to go to.

## What was measured

- The Signups list could add a person to a space or join two accounts. It could not change a name, a number or an email, or what someone may do on the rentals.
- The Admin members list could not either.

## Impact

Darrell and Christina, as owners of the platform. Every person they correct.

## Decision

1. **One form, one rule, every list.** Edit is on each Signups row and each Admin member: name, cell, email, and their part in Poe Properties with its check marks.
2. **It writes to the person** (0432), and carries to their profile, the lists that show their name, and every rental of ours they are on.
3. Only an owner of the platform. Another landlord's list is never touched.
4. How a person signs in is theirs. A new number or email is added beside it.
5. A number that already has an account is said, with one tap to make the two one.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| Every surface: Signups, Admin members, the rentals' People tab | one of three | closed: the same form on all three |
| Every surface: At the Doors, People You Know, a ministry's list | no edit | open: put Edit there too; re-review: 2026-12-29 |
| Every person: another landlord, the person themselves | n/a | closed: refused here; they have their own profile |
| Not in the app yet: invited, with no account | Signups does not list them | closed: they are edited on the rentals' People tab, DR-2482 |
| What was already there: a church title kept with a name | n/a | closed: saving a number leaves the name alone, and a titled name on a church list stays |
| What could be lost: the People tab's own form | there | closed: it is the same form |
| Every road in: a person changes their own name after | theirs | closed: the last one written stands, on both |
| When it fails: the database has not taken 0432 | n/a | closed: it says so and changes nothing |
| Who watches it | n/a | closed: the smoke on the whole database, and each edit is in the audit log |

## Verification

`0432-a-person-is-edited-from-anywhere-smoke.sql`, as the owner, another landlord and the person. `a-person-is-edited-from-anywhere.test.jsx` holds the screens.
