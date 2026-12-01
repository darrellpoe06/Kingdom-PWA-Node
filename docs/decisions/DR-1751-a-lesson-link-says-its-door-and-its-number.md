# DR-1751: A lesson link says its door and its number

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** A (how a lesson link is written and previewed; no schema, no lesson, no price)
**Type:** fix
**Area:** `app/src/lib/learn-link-preview.js` (`shortLessonCode`, `buildShortIndex`, `lessonPreviewUrl`, `parseShortPath`, `previewPage`), `app/src/lib/lesson-links.js` (`lessonSharePayload`), `app/functions/_lib/short-lesson.js` + `app/functions/lovecorner/lesson/[[path]].js` + `app/functions/poetech/lesson/[[path]].js` (new), `app/vite.config.js` (emits `learn-short.json`), `app/public/_routes.json`, four test files
**Sent in by:** Darrell, 2026-12-01, holding `poetech.us/lovecorner/app/?view=church&sub=learn&course=living-lessons&lesson=ll351-even-as-thy-soul-prospereth-yahwehs-wealth-plan-for-the`: "The links are to long and say the same thing twice!!!!! Fix it!!!!! Short and sweet... maybe just the title and image", then "Carry only the name on the image", "You can say lesson 351", "We want to say LoveCorner", and, on the door split, "There's a DR for all of this".
**Pairs with:** DR-1673 (a shared lesson previews as the lesson), DR-1428 (each lesson opens in its own app), DR-0698 (the share token records the open), DR-0076

## Context

A shared lesson link carried the view, the tab, the course and the lesson's whole slug. The course and the lesson's own prefix said the same thing twice. Its preview showed the lesson's picture, its name, and a second line ("The Love Corner · Lesson 351"). The message around it carried the name, the course, a summary, the link and a how-to.

## What was measured

- All 1,041 lessons in the discovery index get a unique short code. Living Lessons use their number (`ll351` gives `351`). Other lessons use their own prefix (`fin1`, `whohe14`). The one prefix two lessons share (`hr1`) keeps its whole id. No codes collide.
- Doors follow DR-1428, read from it: 709 lessons in the spiritual departments open in the Love Corner, and 332 open in PoeTech. Both apps hold the one catalog, and every lesson stays free (`ACCESS_ENFORCEMENT` is false).
- The build emits `learn-short.json` with 1,041 codes; `351` gives `[ll351-…, living-lessons, lovecorner]`.

## Impact

- A lesson link reads `poetech.us/lovecorner/lesson/351`, or `poetech.us/poetech/lesson/fin1` for a PoeTech subject, with `?s=` when the share has a token. A message is the link alone. Its card is the lesson's picture with its name, nothing else.
- Old links (`/lovecorner/app/?…`, `/l/<door>/?…`) still open exactly as before. A link with any other parameter keeps the `/l/` preview page.

## Decision

1. **The short link.** `lessonPreviewUrl` rewrites a plain lesson link (view, sub, course, lesson and token only) to `/<door>/lesson/<code>`. The door path is `lovecorner` or `poetech`, as DR-1428 assigns.
2. **The answer.** `/lovecorner/lesson/*` and `/poetech/lesson/*` resolve the code through `learn-short.json`. They answer with a page that carries only `og:title` (the name) and `og:image` (the picture), then refresh into the lesson with the same token. An unknown code, a missing index or any error goes straight to the door's Learn; a link never fails.
3. **The message.** `lessonSharePayload` sends the link alone. Section shares keep their section text; only their link is shortened.

## Verification

- 87 of 87 across the six link and share suites. `lesson-share-note.test.js` walks every lesson in the catalog: each share is the short link alone, under 120 characters, with its token. The preview test asserts no `og:description` and no `og:site_name`.
- The build passes and `dist/learn-short.json` holds 1,041 codes; the routes include both short paths; eslint is clean on the changed `src` files.
- Live check after deploy: share Lesson 351 from a phone and see the card.

`re-review: 2026-12-15` (Darrell texts a lesson to his wife and the card reads as the picture and the name).
