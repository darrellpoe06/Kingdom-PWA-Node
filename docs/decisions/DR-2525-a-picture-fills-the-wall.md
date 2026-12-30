# DR-2525: A picture fills the wall

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** A (one more button on the picture viewers; nothing else on them changes)
**Type:** build
**Area:** `app/src/components/WallPicture.jsx`, `app/src/components/lovecorner/ChurchOfficeBoard.jsx`, `app/src/components/DocumentViewer.jsx`, `app/src/components/Lightbox.jsx`, `app/src/index.css`
**Sent in by:** Darrell, 2026-12-29, 5:41 PM CT, with two pictures of a flyer on the church's LED wall: "The wall unit should be able to have these things look full screen when we put them up."
**Pairs with:** DR-0177, DR-1575, DR-2519, DR-2520

## Context

A flyer opened on the wall showed the window's title, Smaller, Larger, Close, a scroll bar and the bottom menu, and the lower half of the flyer was cut off.

## What was measured

The same viewer on a screen of the wall's shape, 1920 by 1080, with a flyer taller than it is wide: the picture is drawn as wide as the screen, so its bottom is below the edge, and the buttons and the bottom menu stay on it.

## Decision

1. Every picture viewer has a "Full screen" button: the church's flyers, calendar and letters, documents that are pictures, and every photo gallery in all five apps.
2. Full screen shows the whole picture as large as the screen allows, and nothing else. The browser's own bar goes too.
3. Where the picture is another shape than the wall, the same picture, blurred, fills the sides. Nothing of the flyer is cut or stretched.
4. The Close button and the mouse arrow leave after two and a half seconds and come back when the mouse moves. Escape closes it and leaves the viewer open.
5. The screen is asked to stay awake while it is up.
6. Smaller, Larger and Close stay as they were.

## Impact

It costs nothing.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: flyers, calendar, letters, picture documents, galleries | all three viewers | closed |
| Every person: signed in or not | the same button | closed |
| Not in the app yet: a PDF's pages on the wall, one page at a time | they open in the viewer with Larger and Smaller | open: re-review: 2027-01-05 |
| Not in the app yet: several flyers taking turns on the wall | one at a time | open: when Darrell asks for it; re-review: 2027-01-05 |
| What was already there: size buttons, scrolling, the reader's own size | untouched | closed |
| What could be lost: closing by accident | the viewer is still open under it | closed |
| Every road in: mouse, keyboard, touch | walked on three sizes | closed |
| When it fails: a phone that does not give an app the whole screen | the picture still covers the page | closed |
| Who watches it: every release | the test | closed |
| Signed in as them: a visitor with nothing but the page | walked | closed |

## Verification

`a-picture-fills-the-wall.test.jsx`; walked at 1920x1080, 390x844 and 820x1180.
