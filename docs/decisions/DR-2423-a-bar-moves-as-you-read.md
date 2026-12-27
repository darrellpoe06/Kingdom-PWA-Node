# DR-2423 — A bar moves as you read, and the time is said first

- **Status:** Accepted
- **Date:** 2026-12-26
- **Declared by:** Darrell
- **Extends:** DR-2406 (time left on every card), DR-1293 (what is left, in the lesson's own words)

## Context

A lesson opened without pressing play showed no time and no bar. Both came only with the voice. He asked for the time it should take in a sitting, and a bar that moves as the page slides.

## What was measured

- On L661 at phone width: "About 12 min to read · ~16:20 read aloud" under the title; sliding gives 6%, 35% with about 8 min left, then the end.
- The children's sliding page hid the bar until its last line, because three boxes around it cut it off. Fixed and looked at.

## Impact

Everyone who reads with their own eyes, at every level, in both looks and in the Kids Zone.

## Decision

1. Under the title: the time to read it yourself, and the time read aloud.
2. A bar stays above the reading controls. It moves with the page and says the percent and the minutes left.
3. While the voice reads, the voice's own bar and clock are there instead, so one bar shows at a time.
4. Times are "about". Grown-ups: 238 words a minute (Brysbaert 2019, already cited in test-integrity.js). Child 100, youth 150, teen 200 are set by us, slower on purpose.
5. The bar says where the page is. Whether a lesson counts as read is still decided the way it was.
6. At the very bottom, under the doors to the next lesson, the page names the lesson that was just read (Darrell, 2026-12-27).

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| The paces for child, youth and teen are ours, not measured from our own readers | agent | open: compare with measured paces; re-review: 2027-01-26 |

## Verification

`a-bar-moves-as-you-read.test.jsx`, and the pages looked at in a phone-size browser.
