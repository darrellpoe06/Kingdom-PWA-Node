# DR-2427 — A highlighter like a real marker, and no highlight is ever lost to another

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell
- **Extends:** DR-0099 (red is the Blood of Jesus), DR-0138 (the voices), the Logos palette of 2026-07-04

## Context

He sent a page of his Logos Bible, Revelation 3 on black, each verse under a stroke of deep color from its number to its last line. He asked for ours to do that, and said ours is not great yet.

## What was measured

- Coloring one whole verse erased every word highlight in the Bible on that device. One before, none after. The function that saved the verse color left the word highlights out.
- On the dark looks, Bold, Box and Underline drew black letters on black, and the pens laid a pale plate on a black page.
- Every pen now holds its words at 7 to 1 or better and His words at 4.5 to 1 or better, in light and in dark.

## Impact

Everyone who marks the Word. What was already erased cannot be brought back: highlights live only on the device.

## Decision

1. A verse color never touches a word highlight.
2. The pens are strokes: rounded ends, one bar for each line, beginning at the verse number. Deep color with light words on the dark looks, soft color with dark words on the light ones.
3. All the colors, inks and marks that were there are still there. A red pen joins them. It carries the red's one meaning: the Blood, the Godhead, His own words.
4. Bold, Box, Underline and Struck are drawn in the page's own ink.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Highlights live on one device; a new phone starts empty | Darrell, agent | open: keep them on his own account, private to him; re-review: 2027-01-05 |
| The lessons have no highlighter | agent | open: the same pens in a lesson; re-review: 2027-01-08 |

## Verification

`a-highlighter-like-a-real-marker.test.js`, and Revelation 3 looked at in a phone-size browser, dark and light.
