# DR-2420 — L665: The Term 'Church' and Its Origins

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-26
- **Scope:** `app/src/lib/living-lessons/ll665-the-term-church-and-its-origins.js` (L665, new, one file to a lesson); `app/src/__tests__/living-lessons-l665-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `5bd98bf4-42ea-4e14-87ae-314d07bfe5f4` (Darrell, typed, 2026-12-25 00:34:47). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `56a922a74b1c86b41d42446e505e21a58f6a49460918336fc7c301e8469b244f`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 56 / 56 | passed | 1127177 ms |

## Impact

The teaching reaches the reader as L665 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L665.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Term 'Church' and Its Origins in 3 movements: The Origin of the Term 'Church'; The True Body of Christ; Divine Naming and Blessings. It is placed in living-lessons.

Movements, Word first:

1. The Origin of the Term 'Church'
2. The True Body of Christ
3. Divine Naming and Blessings

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 56 of 56 verbatim.
- Pinned in `living-lessons-l665-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `5bd98bf4-42ea-4e14-87ae-314d07bfe5f4`.
- re-review: 2027-01-25
