# DR-2468: The calendar, the shelf and work orders wait for the signal too

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell, at 10:56 PM CT on December 27: do not wait
- **Extends:** DR-2466 (a change waits on the phone for the signal), DR-1586 (the office's hand on the calendar), DR-0313 (the Poe Properties app)
- **Word:** Galatians 6:9

## Context

DR-2466 covered the bus, choir, services, classes and feedback. The church calendar, a member's shelf, and the Poe Properties work orders still refused a change made with no signal.

## What was measured

The built app, signed in as the office, signal cut: the calendar opened from the phone, an event was added, the screen said it was not on the calendar yet, and the stand-in church received it once when the signal returned.

## Impact

The church office; members; tenants, workers and the family in Poe Properties, often in a basement or an empty unit.

## Decision

1. **The office can add a calendar event with no signal,** and sees the calendar the phone last had.
2. **A paper on a member's shelf** (where it is, no file) waits.
3. **In Poe Properties a work order, its status, notes, messages and pictures wait.** The screen says it is not sent yet, and to call for help if someone is in danger. The Poe Properties door shows the same Waiting button.
4. **These still ask the server:** rent, lease terms, who is assigned, who may come in, files and long videos.
5. A member's own record is not left on the phone: it holds their family's details. It still needs the signal.
6. Two changes to one thing by one person are both theirs. The second is not taken for someone else's.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| A unit leader's calendar event still needs the signal: the church's check cannot tell a second try from a second event | agent | open: give that check an id; re-review: 2026-12-29 |

## Verification

`a-change-waits-for-the-signal.test.jsx`, and the built app with the signal cut.
