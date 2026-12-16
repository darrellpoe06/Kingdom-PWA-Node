# DR-1950 — L417: Remembering Yahweh’s Faithfulness and Mighty Hand — An 80-Year Celebration

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll417-remembering-yahwehs-faithfulness-and-mighty-hand-an-80-year-celebration.js` (L417, new, one file to a lesson); `app/src/__tests__/living-lessons-l417-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `3b8d106b-4d83-4633-9e62-a93335faee8f` (Darrell, typed, 2026-11-24 20:47:26). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `0d09a75b4249b287d6d347f649e09bb35ac4d911ae9750543c010cd50da607cc`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 79 / 79 | passed | 1308202 ms |

## Impact

The teaching reaches the reader as L417 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L417.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Remembering Yahweh’s Faithfulness and Mighty Hand — An 80-Year Celebration in 6 movements: Reflection on Yahweh's Works; Nothing Too Hard for Yahweh; Generosity Rewarded; Praise Yahweh; Maintain Spiritual Purpose; Passion for Ministry. It is placed in living-lessons.

Movements, Word first:

1. Reflection on Yahweh's Works
2. Nothing Too Hard for Yahweh
3. Generosity Rewarded
4. Praise Yahweh
5. Maintain Spiritual Purpose
6. Passion for Ministry

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 79 of 79 verbatim.
- Pinned in `living-lessons-l417-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `3b8d106b-4d83-4633-9e62-a93335faee8f`.
- re-review: 2027-01-15
