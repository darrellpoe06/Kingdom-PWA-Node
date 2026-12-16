# DR-1928 — L409: The Faith and Community of Black Men — Part 1: Belief and Practice

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-15
- **Scope:** `app/src/lib/living-lessons/ll409-the-faith-and-community-of-black-men-part-1-belief-and-practice.js` (L409, new, one file to a lesson); `app/src/__tests__/living-lessons-l409-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `825019ca-969e-4f55-87a0-21bbcd15da2c` (Darrell, typed, 2026-11-12 12:32:18). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `999a95cae89716ee139512f45525389a3a856afca9f641581fa519c69cac61c9`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 146 / 146 | passed | 1382612 ms |

## Impact

The teaching reaches the reader as L409 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L409.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Faith and Community of Black Men — Part 1: Belief and Practice in 6 movements: Belief in Yahweh Amidst Challenges; Scriptural Authority; Community and Success; Economic Progress; Entrepreneurial Impact; Generational Wealth Disparities. It is placed in living-lessons.

Movements, Word first:

1. Belief in Yahweh Amidst Challenges
2. Scriptural Authority
3. Community and Success
4. Economic Progress
5. Entrepreneurial Impact
6. Generational Wealth Disparities

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 146 of 146 verbatim.
- Pinned in `living-lessons-l409-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `825019ca-969e-4f55-87a0-21bbcd15da2c`.
- re-review: 2027-01-14
