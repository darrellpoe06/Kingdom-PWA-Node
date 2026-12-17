# DR-1998 — L453: The Exclusivity of Salvation — Understanding Jesus as the Only Way

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll453-the-exclusivity-of-salvation-understanding-jesus-as-the-only-way.js` (L453, new, one file to a lesson); `app/src/__tests__/living-lessons-l453-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `fd252aba-1a3c-463c-89a3-8cac7364ff57` (Darrell, typed, 2026-12-06 05:17:35). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `7c5d17db0c97933991faaf2ed75fa420d7090c9d946e5bfcffd99673b844f384`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 139 / 139 | passed | 1382868 ms |

## Impact

The teaching reaches the reader as L453 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L453.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Exclusivity of Salvation — Understanding Jesus as the Only Way in 6 movements: Jesus is the Exclusive Path to Salvation; Reverend Chris Wickland's Critique of King Charles; The Inclusivity Debate and Traditional Values; Darrell's Critique of King Charles; Historical Treatment of Non-Muslims; The Disconnect Between the Monarchy and Common People. It is placed in living-lessons.

Movements, Word first:

1. Jesus is the Exclusive Path to Salvation
2. Reverend Chris Wickland's Critique of King Charles
3. The Inclusivity Debate and Traditional Values
4. Darrell's Critique of King Charles
5. Historical Treatment of Non-Muslims
6. The Disconnect Between the Monarchy and Common People

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 139 of 139 verbatim.
- Pinned in `living-lessons-l453-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `fd252aba-1a3c-463c-89a3-8cac7364ff57`.
- re-review: 2027-01-15
