# DR-2144: L445 folded into L378 — one sent-in source, one lesson

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll378-unto-edifying-not-into-the-air.js` (WEIGHED BY THE WORD and WHY HE ALLOWS IT added), `ll445-…js` and its verse test (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `living-lessons-id-collision.test.js` (KNOWN_MISSING), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 13 (TEACHING 4), under DR-2084; app lesson row `af39569d-e9d4-4252-b701-d9e046c876fb`.
**Reserved:** `refs/heads/reserve/dr-2144` on origin.
**Pairs with:** DR-1832 (L378, built from this row), DR-1986 (L445's record, which stays), DR-2129 to DR-2133 (train 12's folds), DR-1185, DR-0610, DR-2084

## Context

L378 was built from row af39569d, a written summary of a video study of 1 Corinthians 14 on the gift of tongues (DR-1832). The house builder later built L445 from the same row, so one teaching stood twice (DR-0610), and L445 quoted one verse three times in a field.

## Decision

1. **Fold, do not rebuild**, as train 12 folded five (DR-2129 to DR-2133). L378 keeps the teaching; `ll445` and its verse test are removed.
2. **What L445 had that is new and true: nothing L378 lacked.** Its purpose-and-practice summary restates what L378 already teaches from 1 Corinthians 14 itself. It carries nothing about the modern state (DR-2084), so nothing was carried, and we say so plainly.
3. **L378 gains WEIGHED BY THE WORD** in the adult lesson and all four bands: the study's two hosts near in reading the chapter by its own cross-references and making edification the point (1 Corinthians 14:12), partly near where the summary reaches past the text (1 Thessalonians 5:21); Corinth far in selfish use; believers on both sides of the question today weighed by the same measure, neither with contempt. **WHY HE ALLOWS IT** (child: WHY DOES YAHWEH LET): for a church divided over gifts, divisions show who is approved (1 Corinthians 11:19); His will is unity (1 Corinthians 1:10; John 17:21).
4. **A shared link still lands**: RETIRED_LESSONS sends `ll445` to L378; FOLDED_AWAY and KNOWN_MISSING record 445 with dated notes.
5. **Repetition baseline** 57 to 56.

## What was measured

| what | measured |
| --- | --- |
| L378 after the fold | adult 1,793 words with quotations (gate 1,500 to 3,500); band shares 0.62 / 0.71 / 0.73 / 0.91; five verses added, filled verbatim |
| repetition baseline | 56 (was 57) |
| L445's record | DR-1986 stays as history |

## Impact

The study of 1 Corinthians 14 is taught once, in the lesson that measures every gift by the other person, and now weighs every voice. `re-review: 2027-03-22`.

## Verification

L378's gate, the fold, repetition, plain-meaning, process-language, points-numbered, anchor, spelling, title and course-band files with the shared-verse pin and credit files (55 files, 2,067 tests green; the learn-integrity baseline re-measured in its own commit).
