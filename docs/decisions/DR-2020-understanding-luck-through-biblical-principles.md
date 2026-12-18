# DR-2020 — L473: Understanding Luck Through Biblical Principles

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-17
- **Scope:** `app/src/lib/living-lessons/ll473-understanding-luck-through-biblical-principles.js` (L473, new, one file to a lesson); `app/src/__tests__/living-lessons-l473-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `b6a7c889-2670-4a1e-b5af-dcb6f6dca815` (Darrell, typed, 2026-12-08 07:32:40). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `6cbd7166b1a90304d26120c56636e412caf12d72468753b2ae369d4c43e9e72f`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 91 / 91 | passed | 1481305 ms |

## Impact

The teaching reaches the reader as L473 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L473.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Understanding Luck Through Biblical Principles in 6 movements: Fortune is Beyond Human Control; Luck Involves Controlling Responses; Attention Affects Outcomes; Understanding Risk Profiles; Reciprocity in Interactions; Mapping Your Risk Profile. It is placed in living-lessons.

Movements, Word first:

1. Fortune is Beyond Human Control
2. Luck Involves Controlling Responses
3. Attention Affects Outcomes
4. Understanding Risk Profiles
5. Reciprocity in Interactions
6. Mapping Your Risk Profile

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 91 of 91 verbatim.
- Pinned in `living-lessons-l473-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `b6a7c889-2670-4a1e-b5af-dcb6f6dca815`.
- re-review: 2027-01-16
