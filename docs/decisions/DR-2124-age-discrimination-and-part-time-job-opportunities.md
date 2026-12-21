# DR-2124 — L523: Age Discrimination and Part-Time Job Opportunities

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-20
- **Scope:** `app/src/lib/living-lessons/ll523-age-discrimination-and-part-time-job-opportunities.js` (L523, new, one file to a lesson); `app/src/__tests__/living-lessons-l523-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `91b540f1-efb2-4dc8-88e0-4a6d769ba825` (Darrell, typed, 2026-12-15 16:47:09). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `b7ee3d5419085effbc0f42e27b4654456b8d64b8c112623ba921853690a01c16`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 53 / 53 | passed | 1737711 ms |

## Impact

The teaching reaches the reader as L523 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L523.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Age Discrimination and Part-Time Job Opportunities in 5 movements: Wisdom in Understanding Yahweh; Righteous Judgment and Fairness; Respect for Authority and Dignity; Diligence and Faithfulness in Work; Opportunities for Older Workers. It is placed in living-lessons.

Movements, Word first:

1. Wisdom in Understanding Yahweh
2. Righteous Judgment and Fairness
3. Respect for Authority and Dignity
4. Diligence and Faithfulness in Work
5. Opportunities for Older Workers

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 53 of 53 verbatim.
- Pinned in `living-lessons-l523-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `91b540f1-efb2-4dc8-88e0-4a6d769ba825`.
- re-review: 2027-01-19
