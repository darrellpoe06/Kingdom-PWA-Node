# DR-2656: A name on a job is his job, with as many people, words and days as we want

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (work orders, and who is told)
- **Type:** fix and feature
**Area:** `0498`, `GiveWork.jsx`, `WorkOrderTriage.jsx`, `MyDay.jsx`, `JobPeople.jsx`, `rental-alert.js`, the calendar
**Asked for by:** Darrell, 2027-01-01, 1:40 to 1:50 PM Central.
**Pairs with:** DR-1594 and DR-1597 (a worker gets the job sent to them), DR-1213 and DR-1215 (the triage), DR-2293 (a job and its crew), DR-2618 (one live calendar), DR-2400 (phones ring)

## Context

“We already put it in on the 31st. We still got to do something else on the 1st.” “Why doesn’t the note go along when you assign somebody?” “Don’t make it mandatory.” “We can add as many people as we want to one work order.” “When do they expect to get this done by, and request that from them.” “If you need more time, please let us know right away before you start.” “We should be able to see that the tenant is supposed to pay on the 8th.”

## What was measured

Work order #17 carried the worker’s name and no account: the triage’s “Give it to” always saved the name alone, so he was never told. The Projects board kept one name, and its workers had no screen for it. The queue DR-0400 made for phone notices has never sent one; the road messages use has. The day a tenant promised the rest of the rent was kept and never shown on the calendar; the day rent is due was kept nowhere.

## Decision

1. **One record a person a job** (`work_given`), for a home’s requests, Real Estate’s work orders and a property’s board: who, the word, the day we would like, the day they gave, done.
2. **A name is the person, from any screen.** A worker’s name in the words the office writes is enough. Two people it could be is nobody. A tenant’s words never hand out a job.
3. **One box:** as many people as you want, something to tell them, a day. None of it is required.
4. **The worker answers:** yes to our day, or more time and why. We agree in one press.
5. **His phone rings** by the road messages use, and the house clock catches what was missed. The lock screen names no home.
6. **The homes calendar holds** the days asked for and given, what came in, rent due, rent paid, the rest of the rent promised, leases starting, applications and their move-in money, and warranties. No amount, no tenant’s name.
7. **The day rent is due** is set for each home. Nothing set is the 1st, as our lease says.

## Impact

Whoever runs the homes; every worker; a tenant sees their own rent day.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The triage, a home’s Work tab, both new-work forms, the worker’s list, his calendar | done |
| Every person | The owner, a manager who also does jobs, a 1099 worker, somebody with no sign-in | done |
| Not in the app yet | Money, trainings and the other apps’ own dated lists that are not on the calendar yet | open; re-review: 2027-01-05 |
| Not in the app yet | A worker adding pictures to a board’s job | open; re-review: 2027-01-08 |
| What was already there | Text the job, the crew and its parts, notes, pictures, proof before pay | kept |
| What could be lost | A name already on an open job: it becomes his when this lands | done |
| Every road in | The triage, the home, the worker’s list, the calendar, the phone | done |
| When it fails | It says who was not told and why, and keeps the names | done |
| Who watches it | `0498` smoke, `a-name-on-a-job-is-his-job.test.jsx` | done |
| Signed in as them | open: work order #17 on the worker’s own phone | open; re-review: 2027-01-02 |

## Verification

The smoke on a full database as owner, two workers, a tenant and somebody let go; the tests; a phone-width look.
