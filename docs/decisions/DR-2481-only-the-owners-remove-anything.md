# DR-2481: Only the owners remove anything

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell, 10:12 AM CT: managers are not able to delete anyone's information at all; only he and his wife
- **Extends:** DR-2396 (only an owner deletes for good)
- **Narrows:** DR-2396 point 5: a manager's everyday edits add and correct; they no longer take away.
- **Word:** 1 Corinthians 4:2

## Context

A property manager started in the app today.

## What was measured

- Deleting a home, a tenant, an application, a payment, a repair, a message or a paper was already refused to a manager, under the table (0405).
- A manager could still put a picture, a paper or a room away, and could save a person's name, number, details or application answers with nothing in them.
- Thirteen smaller tables did not have the rule on deleting.

## Impact

Everyone given a place on the rentals who is not an owner: managers and 1099 workers.

## Decision

1. **A manager or a worker removes nothing** (0428): not by deleting, not by putting away, not by emptying a box. The rule is under the tables, so no button or function passes it.
2. **They may correct.** A new number in place of an old one is saved. Work moves along as before.
3. The Remove buttons are drawn for the owners only. A refusal says who may.
4. An owner and an admin are held alike, as DR-2396 set: he and his wife. Only an owner makes an admin.
5. A tenant keeps their own details, and may ask for a picture of their own place to come down.
6. A system taken out is marked retired and stays on the list with its history. That is a record of work.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| A correction replaces what was there; only a tenant's details, applications and work orders keep every earlier version | agent | open: keep the earlier one for names and numbers on a tenancy too; re-review: 2026-12-29 |
| A person with a member's seat on the PoeTech side can still empty a box in Rentals, though not delete | agent | open: the same rule once its sync is shown not to send blanks; re-review: 2026-12-30 |

## Verification

`0428-only-the-owners-remove-anything-smoke.sql` on the whole database: fifteen ways to remove, tried as a manager with every check mark, each refused with the policies opened on purpose; five kinds of everyday work done; both owners not held. `only-the-owners-remove-anything.test.jsx`.
