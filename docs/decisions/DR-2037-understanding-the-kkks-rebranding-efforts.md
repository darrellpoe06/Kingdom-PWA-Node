# DR-2037 — L478: Understanding the KKK's Rebranding Efforts

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-17
- **Scope:** `app/src/lib/living-lessons/ll478-understanding-the-kkks-rebranding-efforts.js` (L478, new, one file to a lesson); `app/src/__tests__/living-lessons-l478-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `9b382a86-19d7-4651-bf34-f9c04e74bd66` (Darrell, typed, 2026-12-15 14:53:22). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `4cbf7ca884fe80ebf0d407e8eb36ad91431d19f47c93d77da326fda08d6192ea`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 67 / 67 | passed | 1264763 ms |

## Impact

The teaching reaches the reader as L478 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L478.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Understanding the KKK's Rebranding Efforts in 3 movements: Avoiding Falsehood and Deception; The Importance of Integrity and Justice; Standing Against Evil. It is placed in living-lessons.

Movements, Word first:

1. Avoiding Falsehood and Deception
2. The Importance of Integrity and Justice
3. Standing Against Evil

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 67 of 67 verbatim.
- Pinned in `living-lessons-l478-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `9b382a86-19d7-4651-bf34-f9c04e74bd66`.
- re-review: 2027-01-16
