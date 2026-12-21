# DR-2109: L409 folded into L389 — one research link, one lesson

**Date:** 2026-12-20
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll389-not-by-might-nor-by-power-the-light-the-young-are-leaving.js` (WEIGHED BY THE WORD and WHY HE ALLOWS IT added), `ll409-…js` and `living-lessons-l409-verses.test.js` (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `living-lessons-id-collision.test.js` (KNOWN_MISSING), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 11 (TEACHING 1), under DR-2084; app lesson row `825019ca-969e-4f55-87a0-21bbcd15da2c`.
**Reserved:** `refs/heads/reserve/dr-2109` on origin.
**Pairs with:** DR-1845 (L389, built from this row), DR-1928 (L409's record, which stays), DR-2097 and DR-2086 (the earlier folds), DR-1185, DR-0610, DR-2084

## Context

L389 was built from row 825019ca, a link to Pew Research Center's report on faith among Black Americans (DR-1845). The house builder later built L409 from the same row, so one teaching stood twice (DR-0610), and L409 quoted John 3:16 and Acts 4:12 again and again.

## Decision

1. **Fold, do not rebuild**, as L423 was folded into L390 (DR-2097). L389 keeps the teaching; `ll409` and its verse test are removed.
2. **What L409 had that is new and true: nothing L389 lacked.** Its earnings, business, middle-class and inheritance sections rest on the figures DR-1845 left untaught as unchecked, so nothing was carried, and we say so plainly.
3. **L389 gains WEIGHED BY THE WORD** in the adult lesson and all four bands: Pew near (Proverbs 12:17); the unchecked summary partly far (Proverbs 14:15); belief in another higher power partly near, answered as Paul answered Athens (Acts 17:23); the elders who kept the faith near. **WHY HE ALLOWS IT** (child: WHY DOES YAHWEH LET): He sees it, as He told Israel in Egypt (Exodus 3:7, read in its setting); He is a refuge (Psalms 9:9); His patience is room to repent (2 Peter 3:9); Jesus came for the captives (Luke 4:18).
4. **A shared link still lands**: RETIRED_LESSONS sends `ll409` to L389; FOLDED_AWAY and KNOWN_MISSING record 409 with dated notes, so the number is excused and never reused.
5. **Repetition baseline** 70 to 69, measured by `lesson-repetition-baseline-write.mjs`.

## What was measured

| what | measured |
| --- | --- |
| L389 after the fold | adult 2,791 words with quotations (gate 1,500 to 3,500); band shares 0.54 / 0.63 / 0.63 / 0.64; seven verses added, filled verbatim |
| repetition baseline | 69 lessons over the ceiling (was 70), measured |
| L409's record | DR-1928 stays as history |

## Impact

The research link is taught once, in the lesson that tested Pew's figures by the Word and now weighs every voice. `re-review: 2027-03-20`.

## Verification

L389's gate, `one-teaching-is-one-lesson`, `living-lessons-numbers-are-unique`, `living-lessons-id-collision`, `a-lesson-does-not-repeat-itself`, `the-plain-meaning-comes-first` and the credit and learn files (14 files; the learn-integrity baseline re-measured in its own commit), and 58 pin files (2,169 tests green).
