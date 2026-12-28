# DR-2477: Each function answers only the people it names

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell, "Security Check" (Dec 27, 11:19 PM CT); yes to the live change, Dec 28, 7:12 AM
- **Extends:** DR-0060 (tenancy guard), DR-2451 (siloed from every side)
- **Word:** Proverbs 27:23

## Context

He asked for a security check. It found functions the house's database would answer for people they were not written for.

## What was measured

- A new function on the house's database is open to phones unless its file closes it. About 85 meant for signed-in people also answered strangers, and some written for the server alone answered anyone signed in, among them the one that records a paid book.
- The table that says what each role may do had no row security.
- **Nobody used either.** Read from the live database at 8:03 AM, after the fix: that table has 7 rows, 7 ever written, none ever changed; paid books, none ever written.
- No key is in the public code. The old cloud copy is locked.
- The fix was ready at 11:25 PM. It waited for a yes that was asked inside long updates until morning.

## Impact

Every space on the platform.

## Decision

1. Functions for the server are closed to phones; functions for signed-in people are closed to strangers; the role table is read by nobody directly (0423).
2. What a new function starts with is narrower, so a file that forgets to close it does not leave it open.
3. A table that must be private is named in the test, not counted.
4. A security matter that needs his yes is the first line, by itself, once.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| The spreadsheet reader has a known flaw and no fixed release where the build can fetch it | agent | open: read files apart from the page, with a size and time limit; re-review: 2026-12-29 |
| The picture-to-text reader loads from another site | agent | open: serve it from our own; re-review: 2026-12-29 |
| Two parts of a screen watching one list: the second one's live updates fail | agent | closed by DR-2478: the second watcher has its own channel |
| The intake test on the live copy stops on a made-up person | agent | open: fix the test's setup; re-review: 2026-12-29 |

## Verification

`0423-each-function-answers-whom-it-names-smoke.sql` fails before the change and passes after; the live read above.
