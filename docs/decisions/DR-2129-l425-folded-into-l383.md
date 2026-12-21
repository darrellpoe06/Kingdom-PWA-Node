# DR-2129: L425 folded into L383 — one sent-in clip, one lesson

**Date:** 2026-12-21
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll383-not-in-word-neither-in-tongue-thirty-years-of-talk-on-race.js` (WEIGHED BY THE WORD and WHY HE ALLOWS IT added), `ll425-…js` and its verse test (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `living-lessons-id-collision.test.js` (KNOWN_MISSING), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 12 (TEACHING 1), under DR-2084; app lesson row `ed450231-2b78-49b1-8e6e-2daaeb677b84`.
**Reserved:** `refs/heads/reserve/dr-2129` on origin.
**Pairs with:** DR-1838 (L383, built from this row), DR-1959 (L425's record, which stays), DR-2109 and DR-2110 (the earlier folds), DR-1185, DR-0610, DR-2084

## Context

L383 was built from row ed450231, an Instagram post by Our Daily Africa carrying a clip of the 1992 PBS special The Issue Is Race (DR-1838). The house builder later built L425 from the same row, so one teaching stood twice (DR-0610), and L425 quoted one verse three times in a field. L425 also listed a second row (761481b8), which L380 already teaches; nothing of it was carried here either.

## Decision

1. **Fold, do not rebuild**, as L409 was folded into L389 (DR-2109). L383 keeps the teaching; `ll425` and its verse test are removed.
2. **What L425 had that is new and true: nothing L383 lacked.** Its Romans 1:16 and Ephesians 2:14 summary restates what L383 teaches from the Word with more care, and it carries nothing about the modern state (DR-2084), so nothing was carried, and we say so plainly.
3. **L383 gains WEIGHED BY THE WORD** in the adult lesson and all four bands: Our Daily Africa near for keeping the record, partly near for the caption's slip on the years (Proverbs 12:17); the 1992 program near in its hearing (James 1:19); conversation alone as the cure partly far (1 John 3:18); the Civil Rights Act near as a just law (Leviticus 19:15). **WHY HE ALLOWS IT** (child: WHY DOES YAHWEH LET): the Preacher saw the tears (Ecclesiastes 4:1); He sees and requites (Psalms 10:14); He is a refuge (Psalms 9:9); His patience is room to repent (2 Peter 3:9); Jesus came for the captives (Luke 4:18).
4. **A shared link still lands**: RETIRED_LESSONS sends `ll425` to L383; FOLDED_AWAY and KNOWN_MISSING record 425 with dated notes.
5. **Repetition baseline** 65 to 64.

## What was measured

| what | measured |
| --- | --- |
| L383 after the fold | adult 2,523 words with quotations (gate 1,500 to 3,500); band shares 0.52 / 0.63 / 0.63 / 0.67; seven verses added, filled verbatim |
| repetition baseline | 64 (was 65) |
| L425's record | DR-1959 stays as history |

## Impact

The 1992 clip is taught once, in the lesson that answers it by love in deed, and now weighs every voice. `re-review: 2027-03-21`.

## Verification

L383's gate, `one-teaching-is-one-lesson`, `living-lessons-numbers-are-unique`, `living-lessons-id-collision`, `a-lesson-does-not-repeat-itself`, `the-plain-meaning-comes-first`, `lessons-carry-no-process-language` and the anchor, spelling, title and course-band files (13 files, 169 tests), and 23 shared-verse pin, credit and learn files (842 tests green; the learn-integrity baseline re-measured in its own commit).
