# DR-2141: L434 folded into L396 — one sent-in source, one lesson

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll396-the-ear-trieth-words-the-speaker-who-was-uninvited.js` (WEIGHED BY THE WORD and WHY HE ALLOWS IT added), `ll434-…js` and its verse test (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `living-lessons-id-collision.test.js` (KNOWN_MISSING), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 13 (TEACHING 1), under DR-2084; app lesson row `c5fc2e13-4f64-4683-a285-2953b8cf7928`.
**Reserved:** `refs/heads/reserve/dr-2141` on origin.
**Pairs with:** DR-1852 (L396, built from this row), DR-1971 (L434's record, which stays), DR-2129 to DR-2133 (train 12's folds), DR-1185, DR-0610, DR-2084

## Context

L396 was built from row c5fc2e13, a commentary video on North Carolina Central University naming and then withdrawing an alumnus pastor as commencement speaker (DR-1852). The house builder later built L434 from the same row, so one teaching stood twice (DR-0610), and L434 quoted one verse three times in a field.

## Decision

1. **Fold, do not rebuild**, as train 12 folded five (DR-2129 to DR-2133). L396 keeps the teaching; `ll434` and its verse test are removed.
2. **What L434 had that is new and true: nothing L396 lacked.** Its diverse-perspectives summary restates the hearing L396 already teaches by Job 34:3 and Proverbs 18:13. It carries nothing about the modern state (DR-2084), so nothing was carried, and we say so plainly.
3. **L396 gains WEIGHED BY THE WORD** in the adult lesson and all four bands: the university near in seeking a joyful day, partly near in withdrawing a hearing within a day (Proverbs 18:13); the pastor near in praying over the class (Matthew 5:44) and in his apology (Proverbs 28:13), far in the blanket word he apologized for; the graduates near in pleading for grieving families, far where pleading became names (James 3:9); the host near in asking that students hear opponents, partly near where grief was waved aside; none with contempt. **WHY HE ALLOWS IT** (child: WHY DOES YAHWEH LET): He sees and requites (Psalms 10:14); He is a refuge (Psalms 9:9); His patience is room to repent (2 Peter 3:9); Jesus came for the brokenhearted (Luke 4:18).
4. **A shared link still lands**: RETIRED_LESSONS sends `ll434` to L396; FOLDED_AWAY and KNOWN_MISSING record 434 with dated notes.
5. **Repetition baseline** 60 to 59.

## What was measured

| what | measured |
| --- | --- |
| L396 after the fold | adult 2,093 words with quotations (gate 1,500 to 3,500); band shares 0.51 / 0.61 / 0.61 / 0.68; seven verses added, filled verbatim |
| repetition baseline | 59 (was 60) |
| L434's record | DR-1971 stays as history |

## Impact

The withdrawn invitation is taught once, in the lesson that tries words as the ear tries meat, and now weighs every voice in it. `re-review: 2027-03-22`.

## Verification

L396's gate, the fold, repetition, plain-meaning, process-language, points-numbered, anchor, spelling, title and course-band files with the shared-verse pin and credit files (38 files, 1,379 tests green; the learn-integrity baseline re-measured in its own commit).
