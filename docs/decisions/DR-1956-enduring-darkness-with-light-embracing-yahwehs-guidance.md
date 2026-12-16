# DR-1956 — L422: Enduring Darkness with Light — Embracing Yahweh’s Guidance

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll422-enduring-darkness-with-light-embracing-yahwehs-guidance.js` (L422, new, one file to a lesson); `app/src/__tests__/living-lessons-l422-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `a981daa4-0eea-4f4e-913c-6ee065ee7e81` (Darrell, typed, 2026-11-27 06:03:06). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `c46ad92ca379168dd9d9702868f996a206fcc4fda5d28e6673a86863de6d63ac`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 185 / 185 | passed | 1304261 ms |

## Impact

The teaching reaches the reader as L422 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L422.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Enduring Darkness with Light — Embracing Yahweh’s Guidance in 6 movements: Troubled but Not Distressed; Inner Light from Yahweh's Word; The Treasure Inside Us; Pressure Does Not Eliminate Purpose; Turning Pressure into Good; Overcoming Setbacks with Resilience. It is placed in living-lessons.

Movements, Word first:

1. Troubled but Not Distressed
2. Inner Light from Yahweh's Word
3. The Treasure Inside Us
4. Pressure Does Not Eliminate Purpose
5. Turning Pressure into Good
6. Overcoming Setbacks with Resilience

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 185 of 185 verbatim.
- Pinned in `living-lessons-l422-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `a981daa4-0eea-4f4e-913c-6ee065ee7e81`.
- re-review: 2027-01-15
