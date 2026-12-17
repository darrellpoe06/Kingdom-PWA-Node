# DR-1986 — L445: The Biblical Purpose and Proper Practice of Tongues in Church Worship

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll445-the-biblical-purpose-and-proper-practice-of-tongues-in-church-worship.js` (L445, new, one file to a lesson); `app/src/__tests__/living-lessons-l445-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `af39569d-e9d4-4252-b701-d9e046c876fb` (Darrell, typed, 2026-11-29 23:32:34). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `4ebd8642ab2f27ead76c2b819a5ad4b7751fb6106d1d3043b1f58d4568281b78`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 90 / 90 | passed | 1169509 ms |

## Impact

The teaching reaches the reader as L445 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L445.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Biblical Purpose and Proper Practice of Tongues in Church Worship in 6 movements: Spiritual Gifts for the Edification of the Church; Actual Languages as Biblical Tongues; Tongues as a Sign for Unbelievers; Rebuke for Misuse of Spiritual Gifts; Importance of Interpretation; Orderly Worship with Spiritual Gifts. It is placed in living-lessons.

Movements, Word first:

1. Spiritual Gifts for the Edification of the Church
2. Actual Languages as Biblical Tongues
3. Tongues as a Sign for Unbelievers
4. Rebuke for Misuse of Spiritual Gifts
5. Importance of Interpretation
6. Orderly Worship with Spiritual Gifts

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 90 of 90 verbatim.
- Pinned in `living-lessons-l445-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `af39569d-e9d4-4252-b701-d9e046c876fb`.
- re-review: 2027-01-15
