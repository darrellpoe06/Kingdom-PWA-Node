# DR-2193: A lesson opens at its top, with Read Aloud in reach

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** B
**Type:** correction
**Area:** `app/src/components/learn-studio/`, `scripts/e2e/app-journeys.mjs`
**Sent in by:** Darrell, 2026-12-22, six screenshots of a lesson being opened: "we need this to work appropriately for users"
**Reserved:** `refs/heads/reserve/dr-2193` on origin.
**Pairs with:** DR-2184, DR-1780, DR-1809, DR-1346

## Context

DR-2184 made Play read and a title open Read. His screenshots of the build before it show the whole path: Learning Zone, All Lessons, a tap on L550, and the screen came up in the middle of the quiz. He then had to scroll up, choose Read, and scroll down to find Read Aloud.

## What was measured

- The lessons list sits far down the Learn page, and the opened lesson took over that scroll depth.
- The reader's own bar (text size, chapters, and Pause while the voice reads) sat at the bottom edge, under the app's bottom bar.
- On L550 the WORD-FIRST line printed 53 references and stood 740 pixels tall on a phone, with Read Aloud below it.
- The browser walks allowed 5 seconds for a tap. The Learning Zone takes 4 to 5 to paint in software while its script is idle, so `learn-by-taps` failed at random on CI.

## Impact

A new reader lands on the title, Read Aloud and the Word, and can pause the voice without hunting for it.

## Decision

1. Every open starts at the top of the lesson. Continue moves to the kept place from there.
2. The reader's bar stands above the app's bottom bar, starts with Read Aloud, and slides sideways on a phone.
3. Read Aloud comes directly under the title. WORD-FIRST shows three references and opens the rest in place; none is dropped.
4. A title over 60 characters is set smaller.
5. The tap limit in the walks is 15 seconds. A covered or dead control still fails.

## Verification

- `latest-title-and-play-by-taps`, a new standing walk of his path in a real browser: the title lands at the top of Read, silent, with Read Aloud reachable; Play opens it with the voice called and its controls uncovered.
