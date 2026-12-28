# DR-2461: The boards bring their own records

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell, at 12:09 PM CT: the app must open quickly; closes the second gap of DR-2459
- **Extends:** DR-2459 (the lesson books open with Learn), DR-1214 (every build record held once), DR-0625 (where each note stands)
- **Word:** 1 Corinthians 14:40

## Context

Every decision, review and proof this project keeps was read by every phone before its first screen, for boards that few people open.

## What was measured

The church home, on a phone-sized browser with a 10 Mb signal and a processor slowed four times, two runs each:

| | This morning | After DR-2459 | Now |
| --- | --- | --- | --- |
| Church home shows | 17.9 s | 4.2 to 4.8 s | 2.5 s |
| Sent by then | 20.4 MB | 4.3 to 4.6 MB | 2.3 to 2.4 MB |
| Read by the phone to start | 72 MB | 13 MB | 6.8 MB |

## Impact

Everyone who opens any of the apps.

## Decision

1. **Six Projects boards and the reviewer's peek bring the records with them.** Nothing on the first screen asks for them. The boards and what they show are the same.
2. A person sending feedback is never kept waiting. Their list shows at once and is read again when the records come; the count above it uses the same records, so the two agree.
3. A note is sorted with the records if they are here. The runner reads every note against all of them on its next pass, as it always has.
4. On Wi-Fi the phone keeps the records soon after the app settles. Without them and with no signal, a board says so in its place and opens by itself when the signal returns.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| The voice control brings 0.7 MB of lesson title answers to the start | agent | open: load them with the voice; re-review: 2027-01-05 |

## Verification

`the-boards-bring-their-own-records.test.jsx` walks every import from three first screens; the built app timed old and new.
