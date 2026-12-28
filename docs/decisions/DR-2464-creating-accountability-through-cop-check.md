# DR-2464 — L680: Creating Accountability Through Cop Check

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-27
- **Scope:** `app/src/lib/living-lessons/ll680-creating-accountability-through-cop-check.js` (L680, new, one file to a lesson); `app/src/__tests__/living-lessons-l680-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `2e963bdb-8c99-439a-868c-3ae2729f2394` (Darrell, typed, 2026-12-25 00:04:03). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `41bfeb2173ad13356ccede9046b6adc92e222cf90be484e35565fc278ee62d13`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 85 / 85 | passed | 1367659 ms |

## Impact

The teaching reaches the reader as L680 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L680.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Creating Accountability Through Cop Check in 6 movements: The Need for Transparency and Community Involvement; Ensuring Officers Have the Right Qualities; Tracking Officers with a History of Misconduct; Funding the Initiative Through Sales; Promoting Accountability and Transparency; Addressing Legal and Privacy Concerns. It is placed in living-lessons.

Movements, Word first:

1. The Need for Transparency and Community Involvement
2. Ensuring Officers Have the Right Qualities
3. Tracking Officers with a History of Misconduct
4. Funding the Initiative Through Sales
5. Promoting Accountability and Transparency
6. Addressing Legal and Privacy Concerns

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 85 of 85 verbatim.
- Pinned in `living-lessons-l680-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `2e963bdb-8c99-439a-868c-3ae2729f2394`.
- re-review: 2027-01-26
