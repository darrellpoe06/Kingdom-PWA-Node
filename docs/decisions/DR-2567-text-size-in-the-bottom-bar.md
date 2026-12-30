# DR-2567 — A- and A+ sit in the bottom bar on every screen

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-0716 (the bottom bar), DR-1540 (text size somewhere on every screen), DR-1484 (the church's bar)

## Context

"I would like the option to increase and decrease the text to be at the bottom of these types of screens... I don't want to have to open something to do it... some small in the left corner... Not taking it away from anywhere else, just making sure we also have it in another location."

## What was measured

The bar carried A- and A+ inside a lesson only. On every other screen the size was two taps away, behind Aa.

In a real browser, at the smallest and the biggest letters: the bar is one row of 44 px, nothing pushes the page wide, and both buttons keep their size. On a screen 900 px wide each is 44 by 44. On a 360 px phone each is 36 by 44, and the sections beside them slide sideways, as that row already did.

## Decision

1. A- and A+ are the first thing in the bar's left corner, on every screen the bar is on, in PoeTech and The Love Corner.
2. In a lesson they stay where they were.
3. The Aa in the header, Personalize and every other place keep theirs.
4. They step through the same five sizes and are kept the same way.

## Impact

One push, nothing to open.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Every screen with the bar | done |
| Every person | Anybody, signed in or not | done |
| Not in the app yet | Poe Properties, Moore Divahs and TLC have no such bar; their size is in the header | open: his word; re-review: 2027-01-03 |
| What was already there | Every other text-size control | kept |
| What could be lost | On a 360 px phone the last one or two sections start past the edge | they slide into view, and the menu has them |
| Every road in | The bar | done |
| When it fails | The header's Aa | done |
| Who watches it | `lovecorner-dock.test.jsx`, `floaters-live-in-the-bars.test.jsx` | done |
| Signed in as them | Darrell on his Fold | open: Darrell; re-review: 2027-01-02 |

## Verification

In a browser at two widths and both ends of the letters, and by test.
