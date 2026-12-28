# DR-2466: A change waits on the phone for the signal

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell, at 12:09 PM CT, and at 10:56 PM CT when it was dated a week out: do not wait
- **Extends:** DR-2452 (the app opens from the phone), DR-2399 (a finished lesson is never lost), DR-1053 (a read that could not be made is not a no)
- **Word:** Ecclesiastes 11:1

## Context

The app opened with no signal, and every change made there was refused.

## What was measured

The built app, signed in, in a phone-sized browser, with the signal cut: a van was added, the app was closed and opened again, and the signal was returned. The van was on the list at once, was still waiting after the restart, and reached the stand-in church once.

## Impact

The bus team, the choir, service planners, ministry leaders, and class teachers, on a Sunday with a weak signal; and anyone who sends feedback.

## Decision

1. **A church change that gets no answer is kept on the phone,** in order, under the person who made it. It is on their list at once and sends by itself when the signal, the app or the person comes back.
2. **It is always said.** The bottom bar shows how many wait and what they are. It says when one is kept and when all have gone. A ride request says plainly that it is not sent yet.
3. **It lands once.** A new row carries its own id, so one that landed before the answer was lost is not added twice.
4. **Nobody is written over in silence.** Only what the person changed is sent. If someone else changed the same thing, theirs stays and the person chooses.
5. **A no from the church is a no.** It is said, and it is not tried again by itself.
6. **Waiting is named list by list** (`lib/held.js`). Money, the vault, clinical records, rentals, sermon notes, and who may open what still need the signal.
7. The choir's songs and schedule, the order of service, ministry work and meetings are now kept to read as well, as the bus and classes were.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| The church calendar's own form and a member's own records still need the signal | agent | open: put them through the same piece; re-review: 2026-12-29 |
| The Properties app's work orders and notes still need the signal | agent | open: name which may wait, no money; re-review: 2026-12-30 |
| Measured in a browser sized like a phone, not on a real one | Darrell | open: one change in airplane mode; re-review: 2026-12-29 |

## Verification

`a-change-waits-for-the-signal.test.jsx`: a church that goes silent, loses its answer, refuses, and is changed by someone else meanwhile.
