# DR-1963 — L429: Systemic Racism and Its Impact on Society

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll429-systemic-racism-and-its-impact-on-society.js` (L429, new, one file to a lesson); `app/src/__tests__/living-lessons-l429-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `e1aff195-0fca-4184-a6d3-bef84c13108c` (Darrell, typed, 2026-12-01 01:47:30). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `b3f6db4485e98b5d29f7fc8a749b4385cbcb4d35e8104829ea60b788f5cac067`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 81 / 81 | passed | 1805007 ms |

## Impact

The teaching reaches the reader as L429 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L429.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Systemic Racism and Its Impact on Society in 5 movements: Systemic Racism and Economic Issues; Racism's Impact on Daily Life; Taxpayer Money and Systemic Racism; Economic and Social Costs of Racism; Building a Just System. It is placed in living-lessons.

Movements, Word first:

1. Systemic Racism and Economic Issues
2. Racism's Impact on Daily Life
3. Taxpayer Money and Systemic Racism
4. Economic and Social Costs of Racism
5. Building a Just System

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 81 of 81 verbatim.
- Pinned in `living-lessons-l429-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `e1aff195-0fca-4184-a6d3-bef84c13108c`.
- re-review: 2027-01-15
