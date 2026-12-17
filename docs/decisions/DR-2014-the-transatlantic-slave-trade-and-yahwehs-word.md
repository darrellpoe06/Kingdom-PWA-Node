# DR-2014 — L467: The Transatlantic Slave Trade and Yahweh's Word

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-17
- **Scope:** `app/src/lib/living-lessons/ll467-the-transatlantic-slave-trade-and-yahwehs-word.js` (L467, new, one file to a lesson); `app/src/__tests__/living-lessons-l467-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `933b100b-b2e0-4f22-8538-b71f4b9a716d` (Darrell, typed, 2026-12-06 22:34:17). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `6dcbe4d0045ce7888bb6477b984ec9ecc1fa3d70b4ea90aa86d5384092d374c0`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 72 / 72 | passed | 1853032 ms |

## Impact

The teaching reaches the reader as L467 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L467.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Transatlantic Slave Trade and Yahweh's Word in 5 movements: Yahweh's Word on Slavery; European Involvement in the Slave Trade; Complexity of African Involvement; Acknowledging Historical Distortion; Reparations and Accountability. It is placed in living-lessons.

Movements, Word first:

1. Yahweh's Word on Slavery
2. European Involvement in the Slave Trade
3. Complexity of African Involvement
4. Acknowledging Historical Distortion
5. Reparations and Accountability

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 72 of 72 verbatim.
- Pinned in `living-lessons-l467-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `933b100b-b2e0-4f22-8538-b71f4b9a716d`.
- re-review: 2027-01-16
