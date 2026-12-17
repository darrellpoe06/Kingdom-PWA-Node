# DR-1962 — L428: The Strategic Shift in Black Communities — Peace and Autonomy

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll428-the-strategic-shift-in-black-communities-peace-and-autonomy.js` (L428, new, one file to a lesson); `app/src/__tests__/living-lessons-l428-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `7a3fe289-383b-4347-aded-81fe43e35335` (Darrell, typed, 2026-12-01 00:47:27). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `0037ff5d2a0a7b3d0281032cef4efa6ef55cbdbd175f35eea302ff586239bbe7`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 89 / 89 | passed | 909314 ms |

## Impact

The teaching reaches the reader as L428 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L428.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Strategic Shift in Black Communities — Peace and Autonomy in 4 movements: Desiring Peace and Autonomy; Resting as a Form of Protest; Economic Discipline as Resistance; Redistribution of Burdens. It is placed in living-lessons.

Movements, Word first:

1. Desiring Peace and Autonomy
2. Resting as a Form of Protest
3. Economic Discipline as Resistance
4. Redistribution of Burdens

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 89 of 89 verbatim.
- Pinned in `living-lessons-l428-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `7a3fe289-383b-4347-aded-81fe43e35335`.
- re-review: 2027-01-15
