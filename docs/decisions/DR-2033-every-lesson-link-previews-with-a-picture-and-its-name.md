# DR-2033 — Every lesson link previews with a picture and the lesson's own name

- **Date:** 2026-12-17
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Learn (shared links)
- **Sent in by:** Darrell, 2026-12-17
- **Pairs with:** DR-1673, DR-1751, DR-2032, DR-0076

## Context

Darrell, 2026-12-17, holding a sent link that showed only the church's
general card: links being sent should show the image and title of the lesson.

## What was measured

DR-1673 built the preview from cover records only. 207 of the 1,194 lessons
on the shelf had no row, so their links previewed as the door's name with no
picture. A short link to a lesson the build did not hold yet was sent on to
the app's front page, whose card is the church's general one.

## Impact

Every lesson link now carries a picture and a name. Which link Darrell sent
is not known from the screenshot; a raw app address copied from a browser bar
still previews as the app, because a text app reads the page's fixed tags.

## Decision

1. The preview index holds every lesson in the catalog: its cover and display
   title where a record has them, else its own title; Bishop Gwin's lessons
   under his name and cover (`buildPreviewIndex`, `vite.config.js`).
2. A preview always has a picture: the lesson's cover, else its door's mark.
3. A short link the build does not know previews as its lesson number with
   the door's mark, and opens the door's Learn.

## Verification

`every-lesson-link-previews-as-its-lesson.test.js` (proven to catch: the
records alone leave over 100 lessons with no preview). Not yet checked in a
text app on the live site.

re-review: 2026-12-19
