# DR-2422 — L667: Business Fundamentals and Entrepreneurship

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-26
- **Scope:** `app/src/lib/living-lessons/ll667-business-fundamentals-and-entrepreneurship.js` (L667, new, one file to a lesson); `app/src/__tests__/living-lessons-l667-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `375f1ac9-47e5-4a4d-bfec-adfd7010bf25` (Darrell, typed, 2026-12-25 01:06:02). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `6b21f414d053de524b0fbc9204c3fd50b47d17d6a456565b70dd0d31480f52f7`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 87 / 87 | passed | 1963620 ms |

## Impact

The teaching reaches the reader as L667 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L667.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Business Fundamentals and Entrepreneurship in 6 movements: Business Creation and Operation; Self-Directed Learning; Understanding Business Basics; Identifying Unmet Needs; Observing Consumer Behavior; Experimentation and Iteration. It is placed in living-lessons.

Movements, Word first:

1. Business Creation and Operation
2. Self-Directed Learning
3. Understanding Business Basics
4. Identifying Unmet Needs
5. Observing Consumer Behavior
6. Experimentation and Iteration

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 87 of 87 verbatim.
- Pinned in `living-lessons-l667-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `375f1ac9-47e5-4a4d-bfec-adfd7010bf25`.
- re-review: 2027-01-25
