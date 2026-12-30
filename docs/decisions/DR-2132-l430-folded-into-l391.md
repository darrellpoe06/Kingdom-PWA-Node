# DR-2132: L430 folded into L391 — one sent-in video, one lesson

**Date:** 2026-12-21
**Status:** Accepted
**Tier:** A (one lesson retired into another; a redirect; one baseline entry removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll391-who-only-hath-immortality-where-a-prophecy-chart-came-from.js` (WEIGHED BY THE WORD and WHY HE ALLOWS IT added), `ll430-…js` and its verse test (removed), `lesson-links.js` (RETIRED_LESSONS), `living-lessons-numbers-are-unique.test.js` (FOLDED_AWAY), `living-lessons-id-collision.test.js` (KNOWN_MISSING), `one-teaching-is-one-lesson.test.js`, `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 12 (TEACHING 4), under DR-2084; app lesson row `becabb87-4fa6-41a6-8989-7a8941ee27e8`.
**Reserved:** `refs/heads/reserve/dr-2132` on origin.
**Pairs with:** DR-1847 (L391, built from this row), DR-1964 (L430's record, which stays), DR-2129, DR-2130, DR-2131, DR-1185, DR-0610, DR-2084

## Context

L391 was built from row becabb87, clips of a preacher teaching an end-times chart answered by a video maker from Scripture and history (DR-1847). The house builder later built L430 from the same row, so one teaching stood twice (DR-0610), and L430 quoted one verse three times in a field.

## Decision

1. **Fold, do not rebuild**, as L428 was folded into L379 (DR-2131). L391 keeps the teaching; `ll430` and its verse test are removed.
2. **What L430 had that is new and true: nothing L391 lacked.** Its return-and-destiny summary restates the chart without the text L391 opens, and it carries nothing about the modern state (DR-2084), so nothing was carried, and we say so plainly.
3. **L391 gains WEIGHED BY THE WORD** in the adult lesson and all four bands: the preacher near in longing for Jesus' appearing, partly far in calling humans eternal by nature (1 Timothy 6:16); the video maker near in opening the text, partly far in the raised voice (James 1:20); Darby, Scofield and their heirs honored for their love of prophecy, partly far where notes were read as the text (Proverbs 30:6); every Berean listener near (Acts 17:11). **WHY HE ALLOWS IT** (child: WHY DOES YAHWEH LET): the delay is His longsuffering (2 Peter 3:9, read in its own setting on His coming); hope for the grieving (1 Thessalonians 4:13); the death of His saints precious (Psalms 116:15); no more death (Revelation 21:4).
4. **A shared link still lands**: RETIRED_LESSONS sends `ll430` to L391; FOLDED_AWAY and KNOWN_MISSING record 430 with dated notes.
5. **Repetition baseline** 62 to 61.

## What was measured

| what | measured |
| --- | --- |
| L391 after the fold | adult 2,041 words with quotations (gate 1,500 to 3,500); band shares 0.52 / 0.60 / 0.62 / 0.74; six verses added, filled verbatim |
| repetition baseline | 61 (was 62) |
| L430's record | DR-1964 stays as history |

## Impact

The video is taught once, in the lesson that opens the text before the chart, and now weighs every voice in it. `re-review: 2027-03-21`.

## Verification

L391's gate, the fold, repetition, plain-meaning, process-language, anchor, spelling, title and course-band files with the shared-verse pin and credit files (24 files, 563 tests green; the learn-integrity baseline re-measured in its own commit).
