# DR-2491: What we need from a 1099 worker, asked once and never in the way

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell. 10:27 AM CT: what should we get from 1099 workers so we can do what we need to, without holding them back. 10:28: he may not need the IRS part now, and wants everything in place for when it is time. 10:29: do we import a W-9 or make our own
- **Extends:** DR-2317 (worker pay and taxes, from both sides), DR-2482
- **Word:** Luke 14:28

## Context

A worker could be added, sent a job and paid. What we knew about them lived in his phone and his head.

## What was measured

- Kept today: name, number, email, what they may do, each payment, and whether the W-9 is in hand.
- Not kept: what work they do, when they can come, who to call if they are hurt, how they want to be paid, their address, insurance.
- The IRS accepts its own W-9 or one that asks for substantially the same. A form of ours would hold tax numbers, and DR-2317 rule 6 keeps those out of the app.

## Impact

Workers and managers on any rentals, and the owners who send and pay them.

## Decision

1. **One form (0434), every box optional.** It opens from one quiet button on the worker's screen. An owner can fill it in for them. No job, message or payment waits on it.
2. **The W-9 stays the IRS's own form, on paper.** The app opens it, and an owner marks the day it is in hand.
3. **A Social Security number, an employer number or an account number is refused** by the database, in any box.
4. **"Ready: 5 of 8"** beside each person on the People tab, for the owners, with what is still to get. It is a list, never a gate.
5. A manager sees what a job needs. What a person charges and how they are paid is between them and the owners.
6. The worker says yes to how we work together. Nobody says it for them.
7. The license box is asked only of trades that are licensed. It is the trade license, not the driver's.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| Every surface: the worker's screen, the People tab | nothing | closed: the same form on both |
| Every surface: sending a job | picks by name only | open: show who does that work and is free that day; re-review: 2026-12-31 |
| Every person: worker, manager, owner, another landlord | n/a | closed: tried as each |
| Not in the app yet: a worker who has never opened it | n/a | closed: an owner fills it in, and it is theirs when they come |
| What was already there: W-9 days, payments | on the pay page | closed: the same mark, read and set from both |
| What could be lost: the pay page | there | closed: unchanged |
| Every road in: a worker made a manager | n/a | closed: the same record follows them |
| When it fails: something looks like a tax number | n/a | closed: it says so, and nothing is saved |
| Who watches it: insurance running out | nobody | open: a line to the owners 30 days before, in Automatic; re-review: 2026-12-31 |
| A picture of the insurance certificate | n/a | open: beside the date; re-review: 2026-12-31 |

## Verification

`0434-what-we-need-from-a-worker-smoke.sql` on the whole database, as each person. `what-we-need-from-a-worker.test.jsx` holds the form.
