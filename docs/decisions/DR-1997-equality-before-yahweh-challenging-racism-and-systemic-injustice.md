# DR-1997 — L452: Equality Before Yahweh — Challenging Racism and Systemic Injustice

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll452-equality-before-yahweh-challenging-racism-and-systemic-injustice.js` (L452, new, one file to a lesson); `app/src/__tests__/living-lessons-l452-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `a6045254-3e37-4590-b216-bac28afd3619` (Darrell, typed, 2026-12-06 03:02:30). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `757032118736501299ee4ba8d60e478ca1f57e2b05e794d659433fbe5c22b928`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 85 / 85 | passed | 1125272 ms |

## Impact

The teaching reaches the reader as L452 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L452.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Equality Before Yahweh — Challenging Racism and Systemic Injustice in 5 movements: All People Are Equal Before Yahweh; Systemic Issues Affecting Black Communities; Understanding Racism as a System of Power; Spiritual Traps of Materialism; Challenging Narratives of Inequality. It is placed in living-lessons.

Movements, Word first:

1. All People Are Equal Before Yahweh
2. Systemic Issues Affecting Black Communities
3. Understanding Racism as a System of Power
4. Spiritual Traps of Materialism
5. Challenging Narratives of Inequality

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 85 of 85 verbatim.
- Pinned in `living-lessons-l452-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `a6045254-3e37-4590-b216-bac28afd3619`.
- re-review: 2027-01-15
