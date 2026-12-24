# DR-2332 — L617: Eternal Security and Salvation

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-24
- **Scope:** `app/src/lib/living-lessons/ll617-eternal-security-and-salvation.js` (L617, new, one file to a lesson); `app/src/__tests__/living-lessons-l617-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `5973c343-472a-4e46-83da-8e04201e028b` (Darrell, typed, 2026-12-17 01:20:40). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `b06f22e4df9e0bfb4eb4836acc7d9df27a7d2ddbd9bb87dcce3f0e9cf003f417`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 96 / 96 | passed | 1864125 ms |

## Impact

The teaching reaches the reader as L617 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L617.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Eternal Security and Salvation in 6 movements: Eternal Security Misunderstood; Salvation Requires Faithfulness; Promised Shepherd and Salvation; Abiding in Christ; Continuing in Faith; True Christians and the Heart. It is placed in living-lessons.

Movements, Word first:

1. Eternal Security Misunderstood
2. Salvation Requires Faithfulness
3. Promised Shepherd and Salvation
4. Abiding in Christ
5. Continuing in Faith
6. True Christians and the Heart

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 96 of 96 verbatim.
- Pinned in `living-lessons-l617-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `5973c343-472a-4e46-83da-8e04201e028b`.
- re-review: 2027-01-23
