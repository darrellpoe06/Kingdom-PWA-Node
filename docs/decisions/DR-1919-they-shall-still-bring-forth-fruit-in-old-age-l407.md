# DR-1919: L407 — They Shall Still Bring Forth Fruit in Old Age: Five Part-Time Jobs That Hire After Fifty

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll407-they-shall-still-bring-forth-fruit-in-old-age-five-part-time.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, through the app's Research lesson door; app lesson row `91b540f1-efb2-4dc8-88e0-4a6d769ba825`.
**Reserved:** `refs/heads/reserve/dr-1919` and `refs/heads/reserve/ll-407` on origin, by `scripts/new-lesson.mjs`.
**Pairs with:** DR-0610, DR-0076, DR-0100, DR-0190, DR-0210, DR-1468 / DR-1477, DR-0416 (World Issues 16), L332 (Give Me This Mountain)

## Context

The row held machine captions of a public career video (YouTube `6Vspb8J7frM`, research item `912548e0-616f-4300-ad50-a6a6c4576655`) on five part-time jobs that hire people over fifty, read, not heard. L332 teaches Caleb at eighty-five; DR-0416 teaches the non-degree trades. Both are named, not re-taught. New here: the hiring filter and age bias, the part-time door around them, five jobs weighed honestly, and the closing interview question. Placed in Living Lessons (work and age, taught from the Word; INTAKE-AND-FIT).

## Decision

`ll407`, ORDER 407, ADDED 2026-12-15, Word first in every place:

1. **Fruit in old age** (Psalms 92:14); honor for the aged (Leviticus 19:32; Proverbs 16:31; Job 12:12); age bias named as respect of persons (James 2:1); Caleb named once (Joshua 14:10-11).
2. **Five doors, each read by the Word**: the bus (Mark 10:14), the notary as witness at the gate (Ruth 4:9, 4:11; Proverbs 22:1), the standardized patient (Matthew 25:36), the census (Numbers 1:2; Luke 2:1, 2:3), the tax preparer (Romans 13:7).
3. **The honest ask** (Matthew 7:7; Colossians 4:6); the worker worthy (1 Timothy 5:18; Proverbs 12:24; Galatians 6:9); the elders' calling (Titus 2:2-3; Psalms 71:18); carried (Isaiah 46:4).

## What was measured

| what | measured |
| --- | --- |
| verses | 105 referenced quotations, filled by `fill-verses.mjs`; 0 verse faults |
| band shares | child 0.51, youth 0.61, teen 0.61, senior 0.62 (first draft 0.40 / 0.41 / 0.42 / 0.54); adult 1,523 words with quotations (first 1,448, under the DR-1353 floor; Joshua 14:10 and Psalms 90:12 added) |
| ladder / overlap | child 2.5, youth 3.8, teen 5.5, senior 9.7 (first draft youth above teen); worst pair 0.05 |
| DOCUMENTED | about 64% of workers 50+ report seeing or experiencing age discrimination (AARP's own pages, read through search results 2026-12-15) |
| REPORTED | every pay figure, the driver shortage figures, notary costs and fees, the census posting range, the tax course hours |
| NOT TAUGHT | any figure as fact on our authority; the creator's name. `re-review: 2027-03-15` |

Whole-Word retrieval (DR-1913, landed mid-train, run after the build as a back-check): `verse_retrieval.py` on the material returned 40 candidates; the lesson teaches Isaiah 46:4 of them. The rest were keyword noise; none displaced a chosen verse.

## Impact

Readers over fifty see their years as fruit, not a liability, and leave with five concrete doors and one honest question; younger readers learn to honor them.

## Verification

`living-lessons-ll407-they-shall-still-bring-forth-fruit-in-old-age-five-part-time.test.js` (9 cases, six spine spans), plus title-in-narrative, every-anchor-is-named, american-spelling, course-band-coverage, research-integrity and quoted-verse-is-the-verse.
