# DR-1987 — L446: The Rise and Decline of Black Towns — Part I: Foundations in Scripture

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll446-the-rise-and-decline-of-black-towns-part-i-foundations-in-scripture.js` (L446, new, one file to a lesson); `app/src/__tests__/living-lessons-l446-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `63e3d25d-5799-426b-9f72-5109bf7395fd` (Darrell, typed, 2026-11-29 23:32:37). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `55308311237a21424522320ebbda12ca196dfd3e8c1cdd0e557d31556e7d0ce4`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 156 / 156 | passed | 1488127 ms |

## Impact

The teaching reaches the reader as L446 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L446.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Rise and Decline of Black Towns — Part I: Foundations in Scripture in 6 movements: Scriptural Principles for Justice and Equality; Legal Barriers to Justice; Systemic Challenges to Economic Survival; Historical Context and Development; Challenges to Black Towns; Legal Disenfranchisement. It is placed in living-lessons.

Movements, Word first:

1. Scriptural Principles for Justice and Equality
2. Legal Barriers to Justice
3. Systemic Challenges to Economic Survival
4. Historical Context and Development
5. Challenges to Black Towns
6. Legal Disenfranchisement

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 156 of 156 verbatim.
- Pinned in `living-lessons-l446-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `63e3d25d-5799-426b-9f72-5109bf7395fd`.
- re-review: 2027-01-15
