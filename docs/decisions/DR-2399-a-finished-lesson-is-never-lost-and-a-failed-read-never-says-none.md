# DR-2399 — A finished lesson is never lost, and a failed read never says "none"

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell
- **Extends:** DR-0754 (the record), DR-0844 (lessons walked), DR-1450 (a stalled read), DR-2398 (Read to me)

## Context

Darrell, on a son's page in the people list: "We had a lot of reading done for both kids!!!!" and "Find and fix it!!!!!" The page said the lesson records "could not be read (the record did not answer within 12 seconds)" and, right under it, "No lesson walked yet."

## What was measured

- Nothing was lost on the server: 648 lesson records, none ever deleted, for four readers. The read answers in about a tenth of a second from his desktop, so the wait was the phone's connection.
- The page asked for every reader's rows with their whole exam ledger to show one person, tried once, and then claimed none.
- Kids Zone called a finish "Saved" when the save had come back with an error, and never sent it again. One reader has 21 lessons tested and 4 marked finished.
- A lesson read aloud from first page to last left no record unless the child also tapped "I finished!".
- The badges and trails in Kids Zone counted every reader's rows when the account may read everyone's.

## Impact

A father was told his children had read nothing. A finish made on a weak connection was gone.

## Decision

1. The page asks for that one person, without the exam ledger. It tries again by itself three times, and again when the network returns, with "Try again now" beside it. "No lesson walked yet" is said only when the record answered and holds none.
2. A finish that does not get through is held on the device under that reader's own account and sent when the house answers. The child is told it is kept on the device. This covers every save to the record, not only Kids Zone. "Saved" is said only when it saved.
3. Only the account that did the reading sends it (DR-1577). An older held finish never undoes a newer save.
4. When Read to me has read every page aloud, the lesson is on the record. Skipping to the end does not count.
5. Badges and trails read this account's rows alone.
6. The read-only house reader gains `reading`: counts per reader, with no name, address or lesson.

The database rule was left alone: at a tenth of a second it is not the cause.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| A finish lost before today left no trace on the server and cannot be brought back | Darrell | open: a child taps "I finished!" on a lesson already read; re-review: 2027-01-03 |
| Reading done with nobody signed in is on that device only | agent | open: offer to add it at the next sign-in; re-review: 2027-01-05 |

## Verification

`a-finished-lesson-is-never-lost.test.js`, `lessons-walked.test.jsx`, `kids-read-to-me.test.jsx`. Live counts from `sovereign-read` (`reading`), 2026-12-25 23:07 CT.
