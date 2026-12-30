# DR-2130: L427 folded into L388 — one sent-in video, one lesson

**Date:** 2026-12-21
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll388-if-it-first-begin-at-us-two-prayers-in-the-temple-and-the.js` (WEIGHED BY THE WORD and WHY HE ALLOWS IT added), `ll427-…js` and `living-lessons-l427-verses.test.js` (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `living-lessons-id-collision.test.js` (KNOWN_MISSING), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 12 (TEACHING 2), under DR-2084; app lesson row `0a154fb3-d837-4421-b888-7449188a912c`.
**Reserved:** `refs/heads/reserve/dr-2130` on origin.
**Pairs with:** DR-1844 (L388, built from this row), DR-1961 (L427's record, which stays), DR-2129, DR-1185, DR-0610, DR-2084

## Context

L388 was built from row 0a154fb3, a commentary video answering a preacher's warning that a Bible Belt state is being invaded (DR-1844). The house builder later built L427 from the same row, so one teaching stood twice (DR-0610), and L427 quoted one verse three times in a field and said one sentence twice.

## Decision

1. **Fold, do not rebuild**, as L425 was folded into L383 (DR-2129). L388 keeps the teaching; `ll427` and its verse test are removed.
2. **What L427 had that is new and true: nothing L388 lacked.** Its sections on alliances and revival drift from the row's own question, and it carries nothing about the modern state (DR-2084), so nothing was carried, and we say so plainly.
3. **L388 gains WEIGHED BY THE WORD** in the adult lesson and all four bands: the preacher near on prayer (Ephesians 6:18) and partly far in making a state the church's measure (John 4:23, read in its setting at the well); the voice that praised him near on prayer, partly far on fear (2 Timothy 1:7); the host and the second commentator near in naming the shame from within (1 Peter 4:17), weighed by Galatians 6:1. **WHY HE ALLOWS IT** (child: WHY DOES YAHWEH LET): He sees and requites (Psalms 10:14); He chastens His own in love (Hebrews 12:6); His patience is room to repent (2 Peter 3:9); He is the refuge of everyone the house failed (Psalms 9:9).
4. **A shared link still lands**: RETIRED_LESSONS sends `ll427` to L388; FOLDED_AWAY and KNOWN_MISSING record 427 with dated notes.
5. **Repetition baseline** 64 to 63.

## What was measured

| what | measured |
| --- | --- |
| L388 after the fold | adult 2,256 words with quotations (gate 1,500 to 3,500); band shares 0.53 / 0.62 / 0.62 / 0.73; seven verses added, filled verbatim |
| repetition baseline | 63 (was 64) |
| L427's record | DR-1961 stays as history |

## Impact

The video is taught once, in the lesson that sets judgment at His own house first, and now weighs every voice in it. `re-review: 2027-03-21`.

## Verification

L388's gate, the fold, repetition, plain-meaning, process-language, anchor, spelling, title and course-band files, and the shared-verse pin and credit files (37 files, 1,522 tests green; the learn-integrity baseline re-measured in its own commit).
