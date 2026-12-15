# DR-1880: The lesson pace is on the Ops board

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A
**Type:** surface
**Area:** `app/src/lib/lesson-pace.js`, `app/src/components/LessonPaceStrip.jsx`, `app/src/components/OpsBoard.jsx`
**Sent in by:** Darrell, 2026-12-14: how long does each step of starting and finishing a lesson take, and how many land per day and per hour. Earlier the same day, on the day's count: we should already know that.
**Pairs with:** DR-1877, DR-0672, DR-0103, DR-0076, DR-0065, DR-0061, DR-0075

## Context

Darrell asked for the pace of the lesson work twice in one day. Both times the answer had to be worked out by hand from the pull request list, because no screen held it. The Ops board shows the lane, the site and the queue, and said nothing about how many lessons land or how long one waits.

## What was measured

By hand on 2026-12-14, from the pull request record and the writer sessions:

- Writing a lesson, session start to pull request opened: 33 minutes typical (24 to 86) over 11 paired lessons.
- One CI run on a lesson branch: 106 minutes typical over 70 green runs since 12-07.
- CI runs per lesson pull request: 7 typical, 24 worst, over 45 pull requests.
- Opened to merged: 6.9 hours typical over 73 merged lessons since 11-18; 9.9 hours since 12-07.
- Best day 15 merged. From 12-10 to 12-14, 1 merged with 27 open.

Writing is half an hour. The wait is the merge (DR-1877).

## Impact

The pace now reads on the Ops board from the two pull request reads the board and Your lessons already make, so it adds no request to the GitHub budget. It shows lessons waiting to merge, lessons landed in the last 24 hours and by day on the reader's own clock, the typical and longest wait from opened to merged, and the age of the oldest lesson still open.

## Decision

1. `lessonPace` sums the pace from open and merged pull requests on `claude/lesson-*` branches. An unread list gives null, never zero.
2. Every number names its window: the wait says how many lessons and since which day; an open list that came back full says more may wait.
3. `LessonPaceStrip` sits under the queue census on the Ops board. A failed read says so and paints no number.
4. Not built here, each a real gap: the time from a row being sent to a writer picking it up (held in the house database), the writing time per lesson, CI time per run, and merge to live. Those need the builder to write a stage stamp on the row. re-review: 2026-12-22.

## Verification

- `lesson-pace-is-summed-from-the-record.test.jsx`: 12 tests pass, among them the reader's-own-day bucketing, null-not-zero, and three failed-read renders.
- `ops-board-render`, `opsboard-lesson-queue-census-strip`, `github-ops`: 31 tests pass with the strip wired in.
- Lint clean on the four files.
- Not yet seen on the live board; that is the review after deploy (DR-0104).
