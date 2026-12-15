# DR-1917 — L406: Revisiting Historical Narratives — Challenging Preconceived Notions of Medieval Europe

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-15
- **Scope:** `app/src/lib/living-lessons-class.js` (L406, `ll406-revisiting-historical-narratives-challenging-preconceived-notions-of-medieval-europe`); `app/src/lib/living-lessons-dates.js`; `app/src/__tests__/living-lessons-l406-verses.test.js` (new); the counts a new lesson moves (`learn-crosslist.test.js` and the six baselines).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `41ef8fcc-6a54-48a3-b42c-4d292b2d0849` (Darrell, typed, 2026-11-24 15:02:26). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `b2e6dbbea51b9a1d7858cadbcae86b890d6dbe37ade66aa994f99bbe5bf5ee6a`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 102 / 102 | passed | 1333962 ms |

## Impact

The teaching reaches the reader as L406 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L406.** Shipped version: **tower-left** (primary gemini did not pass; best-gated passing version is tower-left). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Revisiting Historical Narratives — Challenging Preconceived Notions of Medieval Europe in 5 movements: African Presence in Medieval Art and History; Ibn Khaldun's Questioning of Societal Patterns; Saint Maurice and His Representation in Medieval Art; Scholarship and Learning in Arabic-speaking Regions; Purpose of Revisiting Historical Narratives. It is placed in living-lessons.

Movements, Word first:

1. African Presence in Medieval Art and History
2. Ibn Khaldun's Questioning of Societal Patterns
3. Saint Maurice and His Representation in Medieval Art
4. Scholarship and Learning in Arabic-speaking Regions
5. Purpose of Revisiting Historical Narratives

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 102 of 102 verbatim.
- Pinned in `living-lessons-l406-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `41ef8fcc-6a54-48a3-b42c-4d292b2d0849`.
- re-review: 2027-01-14
