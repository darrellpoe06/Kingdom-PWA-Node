# DR-2131: L428 folded into L379 — one sent-in video, one lesson

**Date:** 2026-12-21
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll379-in-returning-and-rest-a-people-who-stayed-home-the-burden.js` (WEIGHED BY THE WORD and WHY HE ALLOWS IT added), `ll428-…js` and its verse test (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `living-lessons-id-collision.test.js` (KNOWN_MISSING), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 12 (TEACHING 3), under DR-2084; app lesson row `7a3fe289-383b-4347-aded-81fe43e35335`.
**Reserved:** `refs/heads/reserve/dr-2131` on origin.
**Pairs with:** DR-1833 (L379, built from this row), DR-1962 (L428's record, which stays), DR-2129, DR-2130, DR-1185, DR-0610, DR-2084

## Context

L379 was built from row 7a3fe289, a Neo Speaks compilation on Black Americans choosing rest after the 2024 election (DR-1833). The house builder later built L428 from the same row, so one teaching stood twice (DR-0610), and L428 quoted one verse three times in a field.

## Decision

1. **Fold, do not rebuild**, as L427 was folded into L388 (DR-2130). L379 keeps the teaching; `ll428` and its verse test are removed.
2. **What L428 had that is new and true: nothing L379 lacked.** Its peace-and-autonomy summary restates the video's claims without weighing them, and it carries nothing about the modern state (DR-2084), so nothing was carried, and we say so plainly.
3. **L379 gains WEIGHED BY THE WORD** in the adult lesson and all four bands: Neo Speaks near in gathering voices, partly near in declaring success unmeasured (Proverbs 12:17); rest and family near (Isaiah 30:15); the humbled listener near (James 4:10); care only for ourselves far (Philippians 2:4); the ancestors spoke far (Deuteronomy 18:11); gladness at another's fall far (Proverbs 24:17); none with contempt. **WHY HE ALLOWS IT** (child: WHY DOES YAHWEH LET): He sees and requites (Psalms 10:14); He is a refuge (Psalms 9:9); His patience is room to repent (2 Peter 3:9); Jesus came for the captives (Luke 4:18).
4. **A shared link still lands**: RETIRED_LESSONS sends `ll428` to L379; FOLDED_AWAY and KNOWN_MISSING record 428 with dated notes.
5. **Repetition baseline** 63 to 62.

## What was measured

| what | measured |
| --- | --- |
| L379 after the fold | adult 2,028 words with quotations (gate 1,500 to 3,500); band shares 0.53 / 0.61 / 0.61 / 0.66; seven verses added, filled verbatim |
| repetition baseline | 62 (was 63) |
| L428's record | DR-1962 stays as history |

## Impact

The video is taught once, in the lesson that answers it with returning and rest, and now weighs every voice in it. `re-review: 2027-03-21`.

## Verification

L379's gate and the repetition test (18 tests), then the fold, plain-meaning, process-language, anchor, spelling, title and course-band files with the shared-verse pin and credit files (25 files, 653 tests green; the learn-integrity baseline re-measured in its own commit).
