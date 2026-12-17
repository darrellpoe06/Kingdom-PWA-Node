# DR-1983 — L443: Equality and Accountability in Marriage — What Does the Bible Say?

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll443-equality-and-accountability-in-marriage-what-does-the-bible-say.js` (L443, new, one file to a lesson); `app/src/__tests__/living-lessons-l443-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `eaab09d2-b996-44e6-96ad-03ce8ee86b0c` (Darrell, typed, 2026-12-06 01:33:09). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `d27d1165118ff392a32a38a292d8a59c1e2313e1d3da7b998d205a11f0264c7e`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 80 / 80 | passed | 1318275 ms |

## Impact

The teaching reaches the reader as L443 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L443.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Equality and Accountability in Marriage — What Does the Bible Say? in 6 movements: Mutual Submission; Wives Submitting to Their Husbands; Husbands Loving Their Wives; Equality in Marriage; Accountability in Marriage; Communication in Marriage. It is placed in living-lessons.

Movements, Word first:

1. Mutual Submission
2. Wives Submitting to Their Husbands
3. Husbands Loving Their Wives
4. Equality in Marriage
5. Accountability in Marriage
6. Communication in Marriage

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 80 of 80 verbatim.
- Pinned in `living-lessons-l443-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `eaab09d2-b996-44e6-96ad-03ce8ee86b0c`.
- re-review: 2027-01-15
