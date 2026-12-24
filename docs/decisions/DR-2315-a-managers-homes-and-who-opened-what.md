# DR-2315 — A manager's homes open for a reason, and the log says who opened what and why

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Extends:** DR-2222 (taking away access), DR-2265 (what your team did), DR-2275 (every paper keeps who opened it), DR-2289 (a worker made a manager)

## Context

Darrell: "give, say, the 3 advertised spaces right now, to management... all the other spaces to management. When we have an issue, we wanted them to be able to be into those records... if they don't have an issue, what's the point? Or when they want to take payment or payment is coming up... We want to be able to know when people are going to records and why... And we want to see all of this in the logs." Then: "We may already have this functionality. I just want to make sure that the workflows are flowing and actually do what they say."

## What was measured

| What we say | What it did |
| --- | --- |
| Check marks say what a manager may do; taking them away takes it away | True. Proven again (0357, 0365 smokes) |
| What your team did is logged, for the owners alone | True for changes. Nothing was written when somebody looked |
| Every paper keeps who opened it | Not for a manager or worker: the database refused the record and the page said it could not record it |
| A manager can be given homes | One invitation at a time, or all, always open. No screen to choose, and no reason asked |
| Our own home is never a manager's | True for the home; its tenancy record passed the older of the two gates |

## Impact

A manager had every record of a home or none of them. The family could not see who looked, or why.

## Decision

1. **The owner chooses, per manager** (Every property, Managers' homes; also under People): every rental always, or the advertised homes always and each other home while there is a reason. Any home can be kept always open. Nothing changes for anybody until the owner saves.
2. **The reasons:** an open job; a tenant's message in the last 3 days; rent coming up within 5 days, not in, partly in, or waiting to be confirmed; or a reason the manager writes, good for one day. When it is settled the home closes by itself.
3. **One rule for everything.** It stands in the two functions every read and write of a manager already passes through, so pictures, papers, rent, jobs, notes and messages open and close together.
4. **The log** (`home_openings`): who, which home, when, why; one line for one visit; nobody edits or erases it. It shows in What your team did, with papers read. A person can read their own lines. The family's own opening is not written.
5. **Messages are not records.** A manager writes to every tenant either way (DR-2310).
6. A manager's or worker's reading of a paper is recorded. Our own home's tenancy is closed at both gates.

## Verification

- `0376-managers-homes-smoke.sql`: owner, manager, worker, tenant and stranger; each reason opening and closing; the log; removal. Smokes 0357, 0365, 0368, 0372 and 0375 still pass over it.
- `a-managers-homes-and-who-opened-what.test.jsx`: what each person sees and presses.
- Said plainly: a home whose rent is not written down here stays open for rent, because the app cannot know it was paid.
- Re-review 2027-01-07 with real use: are 3 days, 5 days and one day the right lengths?
