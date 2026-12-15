# DR-1909 — L309: The Foundations of Civilization — A Biblical Perspective

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-15
- **Scope:** `app/src/lib/living-lessons-class.js` (L309, `ll309-the-foundations-of-civilization-a-biblical-perspective`); `app/src/lib/living-lessons-dates.js`; `app/src/__tests__/living-lessons-l309-verses.test.js` (new); the counts a new lesson moves (`learn-crosslist.test.js` and the six baselines).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `41f6dcbf-06da-4b89-a74c-fcb7fbc035ee` (Darrell, typed, 2026-11-24 15:17:25). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `f7b1b5e319f0abb9561a9182206e11e82df2e36cea41b68ace3406b18a8780cb`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 134 / 134 | passed | 1741137 ms |

## Impact

The teaching reaches the reader as L309 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L309.** Shipped version: **tower-left** (primary gemini did not pass; best-gated passing version is tower-left). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Foundations of Civilization — A Biblical Perspective in 5 movements: Civilization's Origins in Scripture; Maintaining Cosmic Order in Ancient Egypt; Genetic Lineage and Early Civilizations; Architectural Innovations and Social Structures; The Legacy of Ancient Civilizations. It is placed in living-lessons.

Movements, Word first:

1. Civilization's Origins in Scripture
2. Maintaining Cosmic Order in Ancient Egypt
3. Genetic Lineage and Early Civilizations
4. Architectural Innovations and Social Structures
5. The Legacy of Ancient Civilizations

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 134 of 134 verbatim.
- Pinned in `living-lessons-l309-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `41f6dcbf-06da-4b89-a74c-fcb7fbc035ee`.
- re-review: 2027-01-14
