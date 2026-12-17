# DR-2018 — L471: Using Yahweh's Word for Judgment — a Case Study in Law and Morality

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-17
- **Scope:** `app/src/lib/living-lessons/ll471-using-yahwehs-word-for-judgment-a-case-study-in-law-and-morality.js` (L471, new, one file to a lesson); `app/src/__tests__/living-lessons-l471-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `652d7839-18fc-4402-b741-6b722a535f25` (Darrell, typed, 2026-12-07 18:17:41). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `278d3e280ec1dc558eb6c646a3d8b4398aeb028f39001bff46ca4b5cf9f424b2`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 77 / 77 | passed | 1295624 ms |

## Impact

The teaching reaches the reader as L471 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L471.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Using Yahweh's Word for Judgment — a Case Study in Law and Morality in 5 movements: Yahweh’s Word is Truth; Assessing Threats; Context Over Hindsight; Integrity and Justice; Settlement and Justice. It is placed in living-lessons.

Movements, Word first:

1. Yahweh’s Word is Truth
2. Assessing Threats
3. Context Over Hindsight
4. Integrity and Justice
5. Settlement and Justice

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 77 of 77 verbatim.
- Pinned in `living-lessons-l471-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `652d7839-18fc-4402-b741-6b722a535f25`.
- re-review: 2027-01-16
