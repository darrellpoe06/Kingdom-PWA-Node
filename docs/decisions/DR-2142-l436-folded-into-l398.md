# DR-2142: L436 folded into L398 — one sent-in source, one lesson

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll398-mercy-rejoiceth-against-judgment-the-all-season-soldier.js` (WEIGHED BY THE WORD and WHY HE ALLOWS IT added), `ll436-…js` and its verse test (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `living-lessons-id-collision.test.js` (KNOWN_MISSING), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 13 (TEACHING 2), under DR-2084; app lesson row `7f38006f-edbf-4956-899d-a46318190940`.
**Reserved:** `refs/heads/reserve/dr-2142` on origin.
**Pairs with:** DR-1854 (L398, built from this row), DR-1974 (L436's record, which stays), DR-2129 to DR-2133 (train 12's folds), DR-1185, DR-0610, DR-2084

## Context

L398 was built from row 7f38006f, an episode of The Just Life in which Benjamin Watson talks with Dr. Cornel West about justice rooted in love (DR-1854). The house builder later built L436 from the same row, so one teaching stood twice (DR-0610), and L436 quoted one verse three times in a field.

## Decision

1. **Fold, do not rebuild**, as train 12 folded five (DR-2129 to DR-2133). L398 keeps the teaching; `ll436` and its verse test are removed.
2. **What L436 had that is new and true: nothing L398 lacked.** Its pursuing-justice summary restates what L398 already teaches from James 2:13 and Micah 6:8. It carries nothing about the modern state (DR-2084), so nothing was carried, and we say so plainly.
3. **L398 gains WEIGHED BY THE WORD** in the adult lesson and all four bands: Watson near in making justice a way of life and naming bitterness (Micah 6:8); West near in setting love beneath justice, hating sin while loving the sinner, and keeping track of the least (Matthew 25:40), the line he borrows near as far as it goes (1 Corinthians 13:3), his warning against a church run like a market near (John 2:16); both honored. **WHY HE ALLOWS IT** (child: WHY DOES YAHWEH LET): the Preacher saw the tears (Ecclesiastes 4:1); He sees and requites (Psalms 10:14); His patience is room to repent (2 Peter 3:9); Jesus came for the bruised (Luke 4:18).
4. **A shared link still lands**: RETIRED_LESSONS sends `ll436` to L398; FOLDED_AWAY and KNOWN_MISSING record 436 with dated notes.
5. **Repetition baseline** 59 to 58.

## What was measured

| what | measured |
| --- | --- |
| L398 after the fold | adult 3,001 words with quotations (gate 1,500 to 3,500); band shares 0.51 / 0.61 / 0.62 / 0.65; six verses added, filled verbatim |
| repetition baseline | 58 (was 59) |
| L436's record | DR-1974 stays as history |

## Impact

The episode is taught once, in the lesson that sets mercy above judgment, and now weighs both voices in it. `re-review: 2027-03-22`.

## Verification

L398's gate, the fold, repetition, plain-meaning, process-language, points-numbered, anchor, spelling, title and course-band files with the shared-verse pin and credit files (28 files, 782 tests green; the learn-integrity baseline re-measured in its own commit).
