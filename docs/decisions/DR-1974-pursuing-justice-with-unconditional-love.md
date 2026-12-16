# DR-1974 — L436: Pursuing Justice with Unconditional Love

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll436-pursuing-justice-with-unconditional-love.js` (L436, new, one file to a lesson); `app/src/__tests__/living-lessons-l436-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `7f38006f-edbf-4956-899d-a46318190940` (Darrell, typed, 2026-12-02 02:02:41). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `6f9a1b07a98633cd8c84585e89f4db05305fe88915767a03027fe0be7744efa5`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 120 / 120 | passed | 2101141 ms |

## Impact

The teaching reaches the reader as L436 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L436.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Pursuing Justice with Unconditional Love in 6 movements: Justice and Love; Historical Context; The Role of the Church; Love and Justice; Wealth and Compassion; Music and Resilience. It is placed in living-lessons.

Movements, Word first:

1. Justice and Love
2. Historical Context
3. The Role of the Church
4. Love and Justice
5. Wealth and Compassion
6. Music and Resilience

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 120 of 120 verbatim.
- Pinned in `living-lessons-l436-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `7f38006f-edbf-4956-899d-a46318190940`.
- re-review: 2027-01-15
