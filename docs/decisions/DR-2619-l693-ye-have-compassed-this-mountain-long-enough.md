# DR-2619: L693 — Ye Have Compassed This Mountain Long Enough: The Loop That Stopped the Church’s Network

**Date:** 2026-12-31
**Status:** Accepted
**Tier:** A (one new lesson, its gate test, a shelf entry and a sources record; content only)
- **Type:** lesson
**Area:** `app/src/lib/living-lessons/ll693-ye-have-compassed-this-mountain-long-enough-the-loop-that.js`, its gate test, `learn-discover-reviewed.js` (bible shelf), `living-lessons-sources.json`
**Asked for by:** Darrell, in the build channel, 2026-12-31 5:04 PM Central.
**Reserved:** `refs/heads/reserve/ll-693` and `refs/heads/reserve/dr-2619` on origin.
**Pairs with:** DR-1913, DR-0610, DR-2084, DR-2382, DR-0331; siblings L537, L549, L613

## Context

He asked for a lesson on the network loop: how it shut the church’s network down, why it worked that way, and how it was found and fixed. A technician who was troubleshooting plugged something in by accident.

## Decision

1. **Told from the record of the day** (December 30, 2026): both booth computers unreachable by 3:57 PM; Brother Clifton found two loops on the top switch, pulled the cables and restarted both switches; answering again at 4:09 PM; the offices after that. That account is Darrell’s. Which ports were used was not written down, and the lesson says so.
2. **Corrected 2027-01-01, in Darrell’s words (“Give credit where credit is due”):** the team talked it over in Bishop Gwin’s office, an AI was asked, Darrell raised the loop, and Brother Clifton went upstairs and found it. Who put the cable in is not told, and neither are makes, models or addresses.
3. **The sound board was a different fault.** It was already off the network at 3:21 PM, before the loop. The lesson teaches that instead of blaming the loop.
4. **Its own angle (DR-0610):** the circle and the turn. L537 (one offering), L549 (restoring in meekness) and L613 (testing what we hear) are named once and not taught again. No earlier lesson file held Deuteronomy 2:3.
5. **Read in place:** the forty years were a judgment for unbelief (Hebrews 3:19) and Achan was found because of sin (Joshua 7). The cable was a mistake. The lesson says each.
6. **Outside facts:** CIO magazine’s All Systems Down for the Boston hospital in November 2002; Radia Perlman and spanning tree, 1985.

7. **The request matcher’s rare-word cap is 150 (was 80, DR-1623).** This record’s own words made “loop” too common for the old cap. Re-measured the way DR-1623 says; the window is 81 to 219.

## What was measured

| what | measured |
| --- | --- |
| verses | 109 quotations filled verbatim from the KJV |
| band shares | child 0.52, youth 0.61, teen 0.72, senior 0.72 |
| reading ladder | child 0.4, youth 3.9, teen 5.8, senior 8.8, adult 4.6 |

## Impact

A family learns what a network loop is, how to find trouble one step at a time, and how to leave a circle of their own.

## Verification

`living-lessons-ll693-ye-have-compassed-this-mountain-long-enough-the-loop-that.test.js` (the shared gate and 4 tests of its own) and `scripts/check-lesson.mjs`.
