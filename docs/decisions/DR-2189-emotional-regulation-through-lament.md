# DR-2189 — L554: Emotional Regulation Through Lament

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-22
- **Scope:** `app/src/lib/living-lessons/ll554-emotional-regulation-through-lament.js` (L554, new, one file to a lesson); `app/src/__tests__/living-lessons-l554-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `0cfcb7ba-f7e2-47e2-b1d0-e0b5946a0827` (Darrell, typed, 2026-12-15 18:04:22). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `d733e39bc9592a132fc27a04d05afaf974613b2a4b4cf96d677afc8d2e2d8c53`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 73 / 73 | passed | 1481697 ms |

## Impact

The teaching reaches the reader as L554 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L554.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Emotional Regulation Through Lament in 5 movements: The Word Teaches Emotional Regulation Through Lament; Expressing Emotions Is a Biblical Practice; Examine Your Thoughts to Understand Your Emotions; Remember Yahweh's Faithfulness for Hope and Stability; Emotional Regulation Through Lament Is a Biblical Principle. It is placed in living-lessons.

Movements, Word first:

1. The Word Teaches Emotional Regulation Through Lament
2. Expressing Emotions Is a Biblical Practice
3. Examine Your Thoughts to Understand Your Emotions
4. Remember Yahweh's Faithfulness for Hope and Stability
5. Emotional Regulation Through Lament Is a Biblical Principle

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 73 of 73 verbatim.
- Pinned in `living-lessons-l554-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `0cfcb7ba-f7e2-47e2-b1d0-e0b5946a0827`.
- re-review: 2027-01-21
