# DR-1905 — L307: The Noahide Laws — A Universal Moral Code?

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-15
- **Scope:** `app/src/lib/living-lessons-class.js` (L307, `ll307-the-noahide-laws-a-universal-moral-code`); `app/src/lib/living-lessons-dates.js`; `app/src/__tests__/living-lessons-l307-verses.test.js` (new); the counts a new lesson moves (`learn-crosslist.test.js` and the six baselines).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `7a79db92-f370-4a7a-830b-24e77caa4ace` (Darrell, typed, 2026-11-12 12:17:20). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `47a59f173808d06b9cfcf990d742c8d213981e65d9c836f2c75c96eb9d83a875`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 67 / 67 | passed | 1278182 ms |

## Impact

The teaching reaches the reader as L307 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L307.** Shipped version: **tower-left** (primary gemini did not pass; best-gated passing version is tower-left). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Noahide Laws — A Universal Moral Code? in 5 movements: Understanding the Noahide Laws; The Role of Rabbinic Tradition; Maimonides' Influence; Legal Recognition and Enforcement; Implications and Controversies. It is placed in living-lessons.

Movements, Word first:

1. Understanding the Noahide Laws
2. The Role of Rabbinic Tradition
3. Maimonides' Influence
4. Legal Recognition and Enforcement
5. Implications and Controversies

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 67 of 67 verbatim.
- Pinned in `living-lessons-l307-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `7a79db92-f370-4a7a-830b-24e77caa4ace`.
- re-review: 2027-01-14
