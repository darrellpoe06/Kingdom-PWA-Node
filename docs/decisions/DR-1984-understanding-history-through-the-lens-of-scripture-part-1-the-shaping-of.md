# DR-1984 — L444: Understanding History Through the Lens of Scripture — Part 1: The Shaping of Historical Narratives

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll444-understanding-history-through-the-lens-of-scripture-part-1-the-shaping-of.js` (L444, new, one file to a lesson); `app/src/__tests__/living-lessons-l444-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `60d5ad86-de17-4942-a2ac-65bb693e547d` (Darrell, typed, 2026-11-30 06:17:31). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `8940ca7b23782e0222edc90d0cd82984a2dac7c05cb72b2caa1a97bbefec84ff`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 110 / 110 | passed | 1262559 ms |

## Impact

The teaching reaches the reader as L444 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L444.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Understanding History Through the Lens of Scripture — Part 1: The Shaping of Historical Narratives in 5 movements: The Influence of Power on Historical Narratives; The Complexity of Lincoln's Role in Emancipation; The Role of Black Americans in Advocating for Equality; The Importance of Teaching Comprehensive History; The Impact of Reconstruction on Civil Rights. It is placed in living-lessons.

Movements, Word first:

1. The Influence of Power on Historical Narratives
2. The Complexity of Lincoln's Role in Emancipation
3. The Role of Black Americans in Advocating for Equality
4. The Importance of Teaching Comprehensive History
5. The Impact of Reconstruction on Civil Rights

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 110 of 110 verbatim.
- Pinned in `living-lessons-l444-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `60d5ad86-de17-4942-a2ac-65bb693e547d`.
- re-review: 2027-01-15
