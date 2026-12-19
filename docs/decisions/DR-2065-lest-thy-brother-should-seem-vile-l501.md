# DR-2065: L501 — Lest Thy Brother Should Seem Vile: the Sentence That Never Ends, and the Young Man Who Was Turned Away

**Date:** 2026-12-19
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; one placement line in `learn-discover-reviewed.js`; content only)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll501-lest-thy-brother-should-seem-vile-the-sentence-that-never.js`, its own file per DR-1468), its gate test, its discovery shelf
**Sent in by:** Darrell, through the app's Research lesson door; app lesson row `0515d206-4d2c-4410-9643-6bddd6c3e72d`.
**Reserved:** `refs/heads/reserve/dr-2065` and `refs/heads/reserve/ll-501` on origin, by `scripts/new-lesson.mjs`.
**Pairs with:** DR-0610, DR-0076, DR-0098, DR-0100, DR-0210, DR-1468 / DR-1477, DR-1913, DR-2010, DR-2064 (L500)

## Context

The row held machine captions of the first 57 minutes of a public lecture by Michelle Alexander on mass incarceration and The New Jim Crow: a record as a redesigned caste; safety from schools and jobs; the drug war's growth; courts closed to bias claims; the barriers after release; and her confession about the young man she turned away. Per the intake, every statistic is tiered as her reported figure, and only what the notes hold is taught. The World Issues lesson on the prison-industrial complex is named, not re-taught. Justice and history, so Living Lessons; shelved under history.

## Decision

`ll501`, ORDER 501, ADDED 2026-12-19, Word first:

1. **The limit on punishment; the prisoner remembered** (Deuteronomy 25:3; Hebrews 13:3).
2. **The sword is real, and decrees can be unrighteous** (Romans 13:3-4; Isaiah 10:1-2; Lamentations 3:34-36; Exodus 23:6-7; Amos 5:12; Isaiah 42:22); **the falsely held** (Genesis 39:20-21; Jeremiah 37:15).
3. **No judge is better; the one who turns is restored** (Romans 2:1, 3:23; Luke 18:11; Ezekiel 18:21-22; 2 Corinthians 2:7-8; Acts 9:26-27; Philemon 1:11).
4. **I was in prison; the city's peace; what is required** (Matthew 25:36, 25:40; Psalms 69:33; Isaiah 61:1; Luke 4:18; Isaiah 42:7; Jeremiah 29:7; Proverbs 14:34; Isaiah 58:6; Proverbs 31:8-9; Micah 6:8; John 1:29).

## What was measured

| what | measured |
| --- | --- |
| verses | about 103 referenced quotations, filled by `fill-verses.mjs`; 0 verse faults; every anchor taught; the adult lesson quotes each reference once (DR-2010) |
| whole-Word retrieval (DR-1913), run before verses were chosen | 24 candidates on prisons; taught Isaiah 61:1, 42:7, 42:22, Genesis 39:20, 39:21, Jeremiah 37:15 |
| band shares | child 0.53, youth 0.61, teen 0.61, senior 0.61 (first draft 0.53 / 0.54 / 0.52 / 0.55); ladder 3.4 / 4.7 / 5.7 / 7.2 / 9.5; adult 1,807 words with quotations |
| DOCUMENTED | her authorship of The New Jim Crow; the growth of the prison population past two million; McCleskey v. Kemp |
| REPORTED | every figure and history in the lecture, the aide's quotation, the court rulings as she describes them, and her story of the young man; the row ends at 57:00. `re-review: 2027-03-19` |

## Impact

Readers affirm just punishment and refuse a sentence that never ends, remember prisoners as bound with them, and help the one who has turned to come home.

## Verification

`living-lessons-ll501-lest-thy-brother-should-seem-vile-the-sentence-that-never.test.js` (six spine spans), plus the fourteen targeted gates (15 files, 257 tests green) and 53 pin and course files (2,189 tests green).
