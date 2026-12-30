# DR-2527: The wall has every choice, and the controls leave

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** A (more ways to show a picture; the way it opens is kept)
**Type:** build
**Area:** `app/src/components/WallPicture.jsx`, `app/src/components/lovecorner/ChurchOfficeBoard.jsx`, `app/src/index.css`
**Sent in by:** Darrell, 2026-12-29, 7:07 to 7:08 PM CT, with the flyer on the church's wall: "options to get full screen without the side margins... make sure the controls leave... unless we move the mouse... we don't have to make it full screen... Give me all options."
**Pairs with:** DR-1575, DR-2525, DR-2526
**Amends:** DR-2525: full screen showed the whole picture one way. The person at the screen chooses.

## Context

Full screen put the whole flyer up with soft sides. He may want no sides, or the flyer wide with only its top showing, and not full screen at all.

## What was measured

A flyer taller than it is wide, on 1920 by 1080, 820 by 1180 and 390 by 844, in the window and in full screen, in each way below. After three seconds with the mouse still, nothing is on the picture.

## Decision

1. The church's flyers, calendar and letters open in the window, wide and scrolling, as before. Smaller now goes below the width of the screen.
2. Six ways to fit: wide and scroll; whole with soft sides; whole with black sides; fill with no sides, and slide it; fill and move slowly from end to end; stretch.
3. Full screen goes on and off with any of them. Keys 1 to 6 choose, the arrows slide, Escape leaves full screen first and then closes.
4. With a mouse, every control and the app's bottom bar leave after two and a half seconds and come back when the mouse moves. On a phone in the window they stay, off the picture.
5. The last choice is kept on the device.
6. Photo galleries and picture documents have the same choices from their Full screen button.

## Impact

It costs nothing.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: flyers, calendar, letters, galleries, picture documents | one viewer | closed |
| Every person: signed in or not | the same | closed |
| Not in the app yet: a PDF's pages, and flyers taking turns | DR-2525 | open: re-review: 2027-01-05 |
| Not in the app yet: running the wall from a phone in the seats | the mouse at the desk | open: if he wants it; re-review: 2027-01-05 |
| What was already there: Smaller, Larger, Close, scrolling | kept | closed |
| What could be lost: fill leaves part of a flyer off the screen | the slide, and fill and move | closed |
| Every road in: mouse, keyboard, touch | tried | closed |
| When it fails: a browser that refuses the whole screen | the picture covers the page | closed |
| Who watches it: every release | the test | closed |
| Signed in as them: a visitor | walked | closed |

## Verification

`a-picture-fills-the-wall.test.jsx`, `a-picture-grows-with-the-text-size.test.jsx`, and the pages opened at three sizes.
