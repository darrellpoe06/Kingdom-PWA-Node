# DR-2097: L423 folded into L390 — one teaching on the Israel of the Word, one lesson

**Date:** 2026-12-20
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll390-not-after-the-flesh-the-mark-of-cain-the-painted-jesus-and.js` (WEIGHED BY THE WORD and WHY HE ALLOWS IT added), `ll423-…js` and `living-lessons-l423-verses.test.js` (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 10 (TEACHING 1), under DR-2084; app lesson rows `b103e4e2-bb25-4f0b-89ba-070f28d37859` (lead), `d8cad893-bfc1-4859-ba7e-81a466a4ee15`, `4bd1acea-d668-4956-b555-d5c7dbdae4cd`, `a7681a3f-a357-4f51-831e-b4d8cfd90ae8`, `4862bbcd-4cac-4819-8e76-cb17e87c3844`, `796294e5-9172-41e6-b9a1-f195f3f01593`, `e5a43cce-c820-4cce-b830-4a344b757905`, `a69c4f3f-4244-474b-a62e-ffe43b514502`, `76eeaacf-65d9-4ad8-98ee-3bae59e9d8f5`, `3a778c4a-981c-4037-8b67-ecba6c411cd4`.
**Reserved:** `refs/heads/reserve/dr-2097` on origin.
**Pairs with:** DR-1846 (L390), DR-1957 (L423's record, which stays), DR-2086 and DR-1185 (the earlier folds), DR-0610, DR-2084, DR-0098, DR-0100

## Context

L423 was written by the house model on the NAS from ten rows on the same video stream L390 already teaches: the Hebrews in bondage in Egypt, Jesus a Jew of Judah, the scattered of Israel, the true children of Abraham, and the false crown of white superiority. One teaching stood in the catalog twice (DR-0610). L390 teaches all of it with the Word first, every claim tiered, and every bloodline crown taken out of every hand.

## Decision

1. **Fold, do not rebuild**, as L431 was folded into L384 (DR-2086). L390 keeps the teaching; `ll423` is removed with its verse test.
2. **What L423 had that is new and true: nothing L390 lacked.** Its anchors (Exodus 1:13; Matthew 2:13) and its points are already taught in L390, so nothing was carried, and we say so plainly.
3. **L390 gains WEIGHED BY THE WORD** in the adult lesson and all four bands: the preacher who hands a people to the devil far (James 3:9); the Chicago teacher partly near (Ezekiel 18:20); the Khazar guest far (Titus 3:9); the professor partly near (John 4:22); the woman who left the Cain teaching near (Ephesians 4:25); the European speaker near (Proverbs 12:17); the actor's clip near (Galatians 3:8); the creator speaking from Kenya near (Psalms 139:14). Each field answers **WHY HE ALLOWS IT** (child: WHY DOES YAHWEH LET BAD THINGS HAPPEN) from Genesis 50:20 and Romans 8:28. Retrieval was run on L390; these verses are chosen to weigh the named voices.
4. **A shared link still lands.** `RETIRED_LESSONS` sends the old id to L390 and tells the reader why; `FOLDED_AWAY` records 423 so the number is excused and never reused.
5. **The repetition baseline shrinks** from 75 to 74, measured by `lesson-repetition-baseline-write.mjs`.

## What was measured

| what | measured |
| --- | --- |
| L390 after the fold | adult 2,623 words with quotations (gate 1,500 to 3,500); band shares 0.55 / 0.65 / 0.70 / 0.89; 45 verse spans filled verbatim |
| repetition baseline | 74 lessons over the ceiling (was 75), measured |
| L423's record | DR-1957 stays as history |

## Impact

The teaching is read once, in the lesson that weighs every voice by the Word. `re-review: 2027-03-20`.

## Verification

L390's targeted gates, `one-teaching-is-one-lesson`, `living-lessons-numbers-are-unique`, `a-lesson-does-not-repeat-itself` and 48 pin files: 64 files, 2,292 tests green; the learn-integrity baseline re-measured in its own commit.
