# DR-2421 — L666: The Ferguson Brothers and the Chitlin' Circuit — Building Community and Overcoming Barriers

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-26
- **Scope:** `app/src/lib/living-lessons/ll666-the-ferguson-brothers-and-the-chitlin-circuit-building-community-and-overcoming-barriers.js` (L666, new, one file to a lesson); `app/src/__tests__/living-lessons-l666-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `6e1e84d4-f36c-4082-9621-11d647c8ee7c` (Darrell, typed, 2026-12-25 01:21:02). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `1b566b8bce3c060ef2a4c95527142386cc7061591ea9f4f4ff61aa065090be11`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 56 / 56 | passed | 1413959 ms |

## Impact

The teaching reaches the reader as L666 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L666.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Ferguson Brothers and the Chitlin' Circuit — Building Community and Overcoming Barriers in 4 movements: Community Building Through Illegality and Legitimacy; The Chitlin' Circuit and the Rise of Black Entertainment; Marketing and Promotion of Acts; The Importance of Repaying Debts and Honoring Community. It is placed in living-lessons.

Movements, Word first:

1. Community Building Through Illegality and Legitimacy
2. The Chitlin' Circuit and the Rise of Black Entertainment
3. Marketing and Promotion of Acts
4. The Importance of Repaying Debts and Honoring Community

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 56 of 56 verbatim.
- Pinned in `living-lessons-l666-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `6e1e84d4-f36c-4082-9621-11d647c8ee7c`.
- re-review: 2027-01-25
