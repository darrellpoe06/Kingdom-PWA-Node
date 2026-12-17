# DR-1978 — L440: Transforming Faith in a Predatory Industry

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll440-transforming-faith-in-a-predatory-industry.js` (L440, new, one file to a lesson); `app/src/__tests__/living-lessons-l440-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `54f0b1ce-ba99-4a3f-9f78-bce8fb7b368d` (Darrell, typed, 2026-12-06 00:32:30). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `00255835753f892b4be8b196d8c709400db91f99552ab84232c38eb5d907b955`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 108 / 108 | passed | 1367482 ms |

## Impact

The teaching reaches the reader as L440 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L440.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Transforming Faith in a Predatory Industry in 4 movements: True Transformation Through Faith; The Influence of the Hip-Hop Industry; The Connection Between Music and Prisons; The Manufactured Image of Success. It is placed in living-lessons.

Movements, Word first:

1. True Transformation Through Faith
2. The Influence of the Hip-Hop Industry
3. The Connection Between Music and Prisons
4. The Manufactured Image of Success

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 108 of 108 verbatim.
- Pinned in `living-lessons-l440-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `54f0b1ce-ba99-4a3f-9f78-bce8fb7b368d`.
- re-review: 2027-01-15
