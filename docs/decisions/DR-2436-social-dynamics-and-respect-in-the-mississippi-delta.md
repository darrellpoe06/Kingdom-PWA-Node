# DR-2436 — L671: Social Dynamics and Respect in the Mississippi Delta

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-27
- **Scope:** `app/src/lib/living-lessons/ll671-social-dynamics-and-respect-in-the-mississippi-delta.js` (L671, new, one file to a lesson); `app/src/__tests__/living-lessons-l671-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `9fa709cc-4b3f-49e6-bc8a-05dc2df16c2b` (Darrell, typed, 2026-12-26 16:50:39). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `30a84aa440c1a7388ae5273a5fb327778e0e24f253f15e5d55de46e263bbbd58`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 65 / 65 | passed | 1236933 ms |

## Impact

The teaching reaches the reader as L671 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L671.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Social Dynamics and Respect in the Mississippi Delta in 4 movements: Respect and Humility; The Role of the Civil Rights Movement; Racial Prejudice and Bloodlines; Responsibility and Accountability. It is placed in living-lessons.

Movements, Word first:

1. Respect and Humility
2. The Role of the Civil Rights Movement
3. Racial Prejudice and Bloodlines
4. Responsibility and Accountability

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 65 of 65 verbatim.
- Pinned in `living-lessons-l671-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `9fa709cc-4b3f-49e6-bc8a-05dc2df16c2b`.
- re-review: 2027-01-26
