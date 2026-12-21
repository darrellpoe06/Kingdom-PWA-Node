# DR-2133: L433 folded into L392 — one sent-in video, one lesson

**Date:** 2026-12-21
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll392-no-respect-of-persons-at-work-the-low-expectation-the-just.js` (WEIGHED BY THE WORD and WHY HE ALLOWS IT added), `ll433-…js` and its verse test (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `living-lessons-id-collision.test.js` (KNOWN_MISSING), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 12 (TEACHING 5), under DR-2084; app lesson row `ea02f90b-ef72-4519-891b-269c80355bd4`.
**Reserved:** `refs/heads/reserve/dr-2133` on origin.
**Pairs with:** DR-1848 (L392, built from this row), DR-1969 (L433's record, which stays), DR-2129 to DR-2132, DR-1185, DR-0610, DR-2084

## Context

L392 was built from row ea02f90b, an episode of The Ryles Report by Richard A. Ryles on phrases Black professionals hear at work (DR-1848). The house builder later built L433 from the same row, so one teaching stood twice (DR-0610), and L433 quoted one verse three times in a field.

## Decision

1. **Fold, do not rebuild**, as L430 was folded into L391 (DR-2132). L392 keeps the teaching; `ll433` and its verse test are removed.
2. **What L433 had that is new and true: nothing L392 lacked.** Its microaggressions summary restates the four phrases L392 already weighs by the just weight, and it carries nothing about the modern state (DR-2084), so nothing was carried, and we say so plainly.
3. **L392 gains WEIGHED BY THE WORD** in the adult lesson and all four bands: Ryles near on the just weight and standing together (Proverbs 11:1; Ecclesiastes 4:12) and honored for telling the truth plainly (Proverbs 12:17); the weathering research near as an honest measure of harm; the not-the-right-fit habit far as respect of persons (James 2:9); the worker who answers with a clear question near (James 1:19). **WHY HE ALLOWS IT** (child: WHY DOES YAHWEH LET): the One higher than the highest regards it (Ecclesiastes 5:8); He sees and requites (Psalms 10:14); He honors the one who endures wrong with a clean conscience (1 Peter 2:19); His patience is room to repent (2 Peter 3:9).
4. **A shared link still lands**: RETIRED_LESSONS sends `ll433` to L392; FOLDED_AWAY and KNOWN_MISSING record 433 with dated notes.
5. **Repetition baseline** 61 to 60, the train's target, confirmed by `lesson-repetition-baseline-write.mjs` (60 over the ceiling).

## What was measured

| what | measured |
| --- | --- |
| L392 after the fold | adult 2,418 words with quotations (gate 1,500 to 3,500); band shares 0.52 / 0.61 / 0.63 / 0.64; six verses added, filled verbatim |
| repetition baseline | 60 (was 61), measured |
| L433's record | DR-1969 stays as history |

## Impact

The video is taught once, in the lesson that weighs work by the just weight, and now weighs every voice in it. `re-review: 2027-03-21`.

## Verification

L392's gate, the fold, repetition, plain-meaning, process-language, anchor, spelling, title and course-band files with the shared-verse pin and credit files (30 files, 1,010 tests green; the learn-integrity baseline re-measured in its own commit).
