# DR-2145: L446 folded into L381 — one sent-in source, one lesson

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll381-they-shall-not-build-and-another-inhabit-the-freedom-towns.js` (WEIGHED BY THE WORD and WHY HE ALLOWS IT added), `ll446-…js` and its verse test (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `living-lessons-id-collision.test.js` (KNOWN_MISSING), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 13 (TEACHING 5), under DR-2084; app lesson row `63e3d25d-5799-426b-9f72-5109bf7395fd`.
**Reserved:** `refs/heads/reserve/dr-2145` on origin.
**Pairs with:** DR-1835 (L381, built from this row), DR-1987 (L446's record, which stays), DR-2129 to DR-2133 (train 12's folds), DR-1185, DR-0610, DR-2084

## Context

L381 was built from row 63e3d25d, an episode of The Color Line Files on the rise and disappearance of Black towns and freedom colonies (DR-1835). The house builder later built L446 from the same row, so one teaching stood twice (DR-0610), and L446 quoted one verse three times in a field.

## Decision

1. **Fold, do not rebuild**, as train 12 folded five (DR-2129 to DR-2133). L381 keeps the teaching; `ll446` and its verse test are removed.
2. **What L446 had that is new and true: nothing L381 lacked.** Its foundations-in-Scripture summary restates what L381 already teaches from Isaiah 65:21-22 and Proverbs 22:28. It carries nothing about the modern state (DR-2084), so nothing was carried, and we say so plainly.
3. **L381 gains WEIGHED BY THE WORD** in the adult lesson and all four bands: The Color Line Files, the Oklahoma Historical Society and Andrea Roberts's team near in recovering a quiet history (Proverbs 12:17); the town builders near (Nehemiah 4:6); the mobs at Rosewood and Greenwood far, under Habakkuk 2:12; the railroads, deeds, decrees, bonds and banks stated as what they did, beside His word to Isaiah's Judah against joining field to field (Isaiah 5:8), a pattern for every people; none with contempt. **WHY HE ALLOWS IT** (child: WHY DOES YAHWEH LET): He sees and requites (Psalms 10:14); He is a refuge (Psalms 9:9); His patience is room to repent (2 Peter 3:9); Jesus came for the bruised (Luke 4:18).
4. **A shared link still lands**: RETIRED_LESSONS sends `ll446` to L381; FOLDED_AWAY and KNOWN_MISSING record 446 with dated notes.
5. **Repetition baseline** 56 to 55, the train's target, confirmed by `lesson-repetition-baseline-write.mjs` (55 over the ceiling).

## What was measured

| what | measured |
| --- | --- |
| L381 after the fold | adult 2,328 words with quotations (gate 1,500 to 3,500); band shares 0.59 / 0.70 / 0.65 / 0.66; eight verses added, filled verbatim |
| repetition baseline | 55, the train's target, confirmed by `lesson-repetition-baseline-write.mjs` (55 over the ceiling) (was 56) |
| L446's record | DR-1987 stays as history |

## Impact

The freedom-towns documentary is taught once, in the lesson on building and another inhabiting, and now weighs every voice in it. `re-review: 2027-03-22`.

## Verification

L381's gate, the fold, repetition, plain-meaning, process-language, points-numbered, anchor, spelling, title and course-band files with the shared-verse pin and credit files (33 files, 1,107 tests green; the learn-integrity baseline re-measured in its own commit).
