# DR-1976 — L438: Reading Scripture Without Bias — Understanding Yahweh's Word

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll438-reading-scripture-without-bias-understanding-yahwehs-word.js` (L438, new, one file to a lesson); `app/src/__tests__/living-lessons-l438-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `df7b23f3-3c8f-4b60-bccc-43a95f93ab66` (Darrell, typed, 2026-12-05 02:32:27). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `a1d2b06a905e0a2f9d49811136578b6032e8b95d399dcff4eb928a00392012a8`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 188 / 188 | passed | 1434652 ms |

## Impact

The teaching reaches the reader as L438 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L438.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Reading Scripture Without Bias — Understanding Yahweh's Word in 6 movements: The Importance of Reading Scripture Alone; The Deceitful Heart; Archaeological Confirmation; The Word Became Flesh; Isolating Primary Sources; Verifying Institutional Claims. It is placed in living-lessons.

Movements, Word first:

1. The Importance of Reading Scripture Alone
2. The Deceitful Heart
3. Archaeological Confirmation
4. The Word Became Flesh
5. Isolating Primary Sources
6. Verifying Institutional Claims

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 188 of 188 verbatim.
- Pinned in `living-lessons-l438-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `df7b23f3-3c8f-4b60-bccc-43a95f93ab66`.
- re-review: 2027-01-15
