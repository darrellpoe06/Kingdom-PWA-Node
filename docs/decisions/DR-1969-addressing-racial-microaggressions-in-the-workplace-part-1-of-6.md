# DR-1969 — L433: Addressing Racial Microaggressions in the Workplace — Part 1 of 6

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll433-addressing-racial-microaggressions-in-the-workplace-part-1-of-6.js` (L433, new, one file to a lesson); `app/src/__tests__/living-lessons-l433-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `ea02f90b-ef72-4519-891b-269c80355bd4` (Darrell, typed, 2026-12-04 14:02:34). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `729ec456e6c60b917d52186015b498fb1907c6133c3a4dbb178fb73f94df1bb4`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 129 / 129 | passed | 1414416 ms |

## Impact

The teaching reaches the reader as L433 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L433.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Addressing Racial Microaggressions in the Workplace — Part 1 of 6 in 6 movements: Understanding Low Expectations and Conformity; The Impact of Microaggressions; Standing Together Against Injustice; Recognizing Low Expectations; Praise Due to Surprise; Impact of Self-Degradation. It is placed in living-lessons.

Movements, Word first:

1. Understanding Low Expectations and Conformity
2. The Impact of Microaggressions
3. Standing Together Against Injustice
4. Recognizing Low Expectations
5. Praise Due to Surprise
6. Impact of Self-Degradation

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 129 of 129 verbatim.
- Pinned in `living-lessons-l433-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `ea02f90b-ef72-4519-891b-269c80355bd4`.
- re-review: 2027-01-15
