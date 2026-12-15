# DR-1872: Tests draw the lesson list as a browser does

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A
**Type:** lane
**Area:** `app/src/__tests__/helpers/near-cards.js`, the slow Learn render tests
**Sent in by:** Darrell, 2026-12-15: cut the CI fan-out now, with a timeline.
**Pairs with:** DR-1870, DR-0652, DR-0076

## Context

DR-1870 found that CI uses about 1,336 of the 1,500 runner minutes a day, and most of that is the four vitest shards. Shard 3 takes 23 minutes and shards 1 and 2 take 11, so every PR waits on shard 3.

## What was measured

Measured 2026-12-15, in the test DOM:

- Switching the Learn tab to Living Lessons drew 70,303 elements and 18,897 buttons in 7.4 s. Opening a lesson then took 6.4 s to tear the list down.
- Every lesson drew its full card: 762 each of Share, Copy, Download, Play, Present and Mark done, and 3,003 "Share this part" buttons.
- The app already draws only the first six cards in full in every browser (DR-0652). The test DOM has no IntersectionObserver, so it took the fallback path and drew everything.
- `the-title-stays-in-view.test.jsx` was the slowest file in CI at 223 s. It took 187 s locally before the change and 52 s after, with all 19 tests passing.

## Impact

The tests now draw the list the way the reader's browser does, which is closer to the live app than drawing everything. They keep every assertion. A test that scrolls to a lesson past the first six names that lesson, and only that card fills in.

## Decision

1. Add `installNearCards(near)`, a test-only IntersectionObserver. It reports a light card as near only when the card's title row holds one of the given texts.
2. Install it in each slow Learn render file, one file at a time, keeping a file only if it passes and runs faster. A file that fails is left as it was.

## Verification

The first file is measured above. Each further file is timed before and after, and the change ships only if it is green. The CI number to watch is the shard 3 duration on the first run after this merges (23 minutes before).

re-review: 2026-12-22, together with DR-1870: compare the shard durations and the PR queue wait.
