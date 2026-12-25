# DR-2364 — L637: Aaron Abke on the Contradictions in Christian Doctrine

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-25
- **Scope:** `app/src/lib/living-lessons/ll637-aaron-abke-on-the-contradictions-in-christian-doctrine.js` (L637, new, one file to a lesson); `app/src/__tests__/living-lessons-l637-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `b108f646-b09f-4644-915d-a65705fab31a` (Darrell, typed, 2026-12-07 07:02:38). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `c499df7b205f8852f83183caac5c323b05f39aef69f72d1dffc4bb64ce4e01ab`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 61 / 61 | passed | 1503239 ms |

## Impact

The teaching reaches the reader as L637 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L637.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Aaron Abke on the Contradictions in Christian Doctrine in 4 movements: The Logical Fallacy of a Partially Saved Humanity; The Conflict Between Jesus' Disciples and Paul; The Discovery and Significance of the Dead Sea Scrolls; The Schism Between Paul and the Original Disciples. It is placed in living-lessons.

Movements, Word first:

1. The Logical Fallacy of a Partially Saved Humanity
2. The Conflict Between Jesus' Disciples and Paul
3. The Discovery and Significance of the Dead Sea Scrolls
4. The Schism Between Paul and the Original Disciples

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 61 of 61 verbatim.
- Pinned in `living-lessons-l637-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `b108f646-b09f-4644-915d-a65705fab31a`.
- re-review: 2027-01-24
