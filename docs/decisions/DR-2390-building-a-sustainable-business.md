# DR-2390 — L654: Building a Sustainable Business

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-25
- **Scope:** `app/src/lib/living-lessons/ll654-building-a-sustainable-business.js` (L654, new, one file to a lesson); `app/src/__tests__/living-lessons-l654-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `40aa2772-5c15-4b5f-a7ff-3bc6c38e7be5` (Darrell, typed, 2026-12-08 10:47:45). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `5d6a0f5a2a11611b6dd4135d896862a808606ae70bf733624e936b7dfd1f040d`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 68 / 68 | passed | 1410965 ms |

## Impact

The teaching reaches the reader as L654 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L654.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Building a Sustainable Business in 5 movements: Building a Business Requires More Than Commissions; Skill and Knowledge in Building a Sustainable Business; Turning Knowledge into Assets; Building Independent Income Streams; Surviving Platform Changes. It is placed in living-lessons.

Movements, Word first:

1. Building a Business Requires More Than Commissions
2. Skill and Knowledge in Building a Sustainable Business
3. Turning Knowledge into Assets
4. Building Independent Income Streams
5. Surviving Platform Changes

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 68 of 68 verbatim.
- Pinned in `living-lessons-l654-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `40aa2772-5c15-4b5f-a7ff-3bc6c38e7be5`.
- re-review: 2027-01-24
