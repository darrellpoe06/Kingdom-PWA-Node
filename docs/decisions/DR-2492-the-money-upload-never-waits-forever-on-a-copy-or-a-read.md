# DR-2492: The Money upload never waits forever on a copy or a read

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** A (adds time limits; no record is written or changed)
**Type:** fix
**Area:** `app/src/lib/books-intake-pipeline.js`
**Sent in by:** Darrell, 2026-12-28: the Chase Excel upload stays on "Keeping 1 file safe, then reading…" and never reaches review.
**Reserved:** `refs/heads/reserve/dr-2492` on origin.
**Pairs with:** DR-0709, DR-1968

## Context

The upload first keeps the original on the device, then sends a copy to the household shelf (sign-in check, household lookup, file upload), then reads the file. The shelf copy and the reader were awaited with no time limit, so one stalled network call left the screen on "reading…" with no way forward.

## What was measured

Synthetic and real-shape checks here, nothing private committed. The real Chase 7206 activity export (201 rows) read in about 140 ms through the same reader and pipeline in Node and reached "ready" with all 201 rows and no questions. The only unbounded steps before review are the network calls in the shelf copy, so a stall there reproduces the symptom. The test with a copy that never answers timed out at 5 s on the old code and passes in about 30 ms with the limit.

## Decision

1. The household-shelf copy gets 8 seconds. If it is not confirmed, the document records "kept on this device; shelf copy not confirmed" and reading goes on. The original is already on the device before the clock starts.
2. Reading a file gets 45 seconds. If it does not finish, the document ends as "needs your answer" with the reason, and the file stays kept.
3. Nothing is written to the books by either limit; approval is unchanged.

## Impact

A slow or signed-out connection now costs at most 8 seconds. No schema change, no change to records or browser storage.

## Verification

`books-intake-deadlines.test.js`: a never-answering copy still reaches reading; a never-answering reader ends in a stated question with the file kept; a prompt copy and reader behave as before. The first two fail on the old code (timed out at 5 s). The one-upload and screenshot suites pass unchanged.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| Shelf copy that hangs | the screen waited forever | closed: 8 s, then the document says it was not confirmed |
| Reader that hangs | the screen waited forever | closed: 45 s, then a stated question |
| A hang inside the device store itself | not bounded | open: not seen in any measurement, not covered here. `re-review: 2027-01-31` |
| The exact stall on the user's phone | not observed | open: the cause there is inferred from the code path, not seen; the next real upload confirms it. `re-review: 2027-01-31` |
| Every surface: the one Books upload every door shares | the change is in the shared pipeline | closed |
| Every person: anyone who uploads | the limits do not ask who is signed in | closed |
| Not in the app yet: a file from somebody without an account | not looked at in this record | open: check it. `re-review: 2026-12-31` |
| What was already there: the original kept on the device, approval, the books | unchanged | closed |
| What could be lost: the file | it is on the device before the clock starts | closed |
| Every road in: file, picture, shared file | file and picture suites pass; a file shared from another app was not looked at | open: check it. `re-review: 2026-12-31` |
| When it fails: a stall | the person reads what was not confirmed, or a stated question | closed |
| Who watches it: how often a limit is reached | nobody counts it | open: count it. `re-review: 2026-12-31` |
