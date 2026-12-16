# DR-1990 — L448: Aligning with Yahweh’s Word

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll448-aligning-with-yahwehs-word.js` (L448, new, one file to a lesson); `app/src/__tests__/living-lessons-l448-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `41b1f235-a51e-4f0a-a933-20f0228f2058` (Darrell, typed, 2026-12-05 05:17:29). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `5a980696ad74a9eb4b75b9190a6f4a69ef10065f419a42cb54995e018c1faca8`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 155 / 155 | passed | 1590773 ms |

## Impact

The teaching reaches the reader as L448 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L448.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Aligning with Yahweh’s Word in 6 movements: The Importance of Speaking the Truth in Love; Avoiding False Prophets and Teachers; The Rich Rule Over the Poor; The Power of Yahweh’s Word; The Rich Rule Over the Poor; The Rich Rule Over the Poor. It is placed in living-lessons.

Movements, Word first:

1. The Importance of Speaking the Truth in Love
2. Avoiding False Prophets and Teachers
3. The Rich Rule Over the Poor
4. The Power of Yahweh’s Word
5. The Rich Rule Over the Poor
6. The Rich Rule Over the Poor

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 155 of 155 verbatim.
- Pinned in `living-lessons-l448-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `41b1f235-a51e-4f0a-a933-20f0228f2058`.
- re-review: 2027-01-15
