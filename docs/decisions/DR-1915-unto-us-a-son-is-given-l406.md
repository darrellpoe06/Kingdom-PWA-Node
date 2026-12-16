# DR-1915: L406 — Unto Us a Son Is Given: Xmas, the Tree, and What the Word Says of Christmas

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll406-unto-us-a-son-is-given-xmas-the-tree-and-what-the-word-says.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, through the app's Research lesson door; app lesson row `8c4ae69d-6edd-4cd8-9e08-97f645a47ec2`.
**Reserved:** `refs/heads/reserve/dr-1915` and `refs/heads/reserve/ll-406` on origin, by `scripts/new-lesson.mjs`.
**Pairs with:** DR-0610, DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-1468 / DR-1477, DR-1894, DR-1817 (L377)

## Context

The row held machine captions of a public academic-scholarship podcast, Data Over Dogma (YouTube `mFb3H0rAd0o`), a quick round of Christmas claims, read, not heard; the row was cut mid-episode (the whole stays on research item `715322e2-ba47-48f5-979a-d67740936fda`). DR-0098 and DR-0100 govern: much of its history is true and is stated plainly; two claims go past the Word (that Isaiah 9:6 cannot point to the Son, that the birth accounts were crafted). No record or lesson named the row or taught Xmas, the tree or Jeremiah 10. Placed in Living Lessons (devotional; INTAKE-AND-FIT).

## Decision

`ll406`, ORDER 406, ADDED 2026-12-15, Word first in every place:

1. **The Word explains Isaiah 9:6-7**: the same title used of Yahweh (Isaiah 10:21); the chapter's light fulfilled in Galilee (Matthew 4:16); Gabriel's throne without end (Luke 1:32-33); the sign (Matthew 1:22-23; Isaiah 7:14).
2. **The genealogies in their own terms** (Matthew 1:1, 1:17; Luke 3:23, 3:38; 1 Timothy 1:4); recorded, not crafted (Luke 1:3-4; 2 Peter 1:16).
3. **The true history plainly**: Xmas and the sacred names, IHS; no early source for the candy-cane J or the swaddled lambs; Jeremiah 10:3-5 an idol; the tree first on record at Sélestat, 1521; the day and Mary's age not given (Deuteronomy 29:29; Galatians 4:4; Proverbs 30:6); liberty to keep it (Romans 14:6). Never staged as a debate; no host quoted.

## What was measured

| what | measured |
| --- | --- |
| verses | 101 referenced quotations, filled by `fill-verses.mjs`; 0 verse faults |
| band shares | child 0.54, youth 0.62, teen 0.61, senior 0.69 (first draft 0.44 / 0.44 / 0.49) |
| ladder / overlap | child 1.9, youth 5.0, teen 5.8, senior 10.1; worst pair 0.03 |
| DOCUMENTED | nomina sacra, chi, IHS, the Protoevangelium's date, no 25 December before the third century (published scholarship); Sélestat 1521 (search results, 2026-12-15) |
| REPORTED | Xmas from about the 1100s; JHC on vestments; the swaddled-lamb story's recent first appearance |
| WORD CORRECTS | Isaiah 9:6 as a king of Isaiah's day only; the nativity as crafted. `re-review: 2027-03-15` |

Whole-Word retrieval (DR-1913, landed mid-train, run after the build as a back-check): `verse_retrieval.py` on the material returned 47 candidates; the lesson teaches nine of them: Isaiah 9:6, 7:14; Matthew 1:1, 1:17, 1:23; Luke 2:7, 2:11, 3:23; Jeremiah 10:4.

## Impact

Readers can sort the December claims by the record and the Word, keep the day or not unto the Lord, and tell the true account.

## Verification

`living-lessons-ll406-unto-us-a-son-is-given-xmas-the-tree-and-what-the-word-says.test.js` (9 cases, five spine spans), plus title-in-narrative, every-anchor-is-named, american-spelling, course-band-coverage, research-integrity and quoted-verse-is-the-verse.
