# DR-2445 — L678: The US Stock Market and Its Fragility

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-27
- **Scope:** `app/src/lib/living-lessons/ll678-the-us-stock-market-and-its-fragility.js` (L678, new, one file to a lesson); `app/src/__tests__/living-lessons-l678-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `1aedb547-6c26-4a0f-8c30-66a224c302de` (Darrell, typed, 2026-12-27 07:18:45). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `508042b933d075f269a4ecadc53c9f68700f159787c3ae6fa1f99c80f0f1387e`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 74 / 74 | passed | 1562539 ms |

## Impact

The teaching reaches the reader as L678 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L678.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The US Stock Market and Its Fragility in 5 movements: The Word on Trusting in the Market; Understanding Asset Valuation; The Importance of Transparency; The Need for Vigilance; Educating Family Members. It is placed in living-lessons.

Movements, Word first:

1. The Word on Trusting in the Market
2. Understanding Asset Valuation
3. The Importance of Transparency
4. The Need for Vigilance
5. Educating Family Members

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 74 of 74 verbatim.
- Pinned in `living-lessons-l678-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `1aedb547-6c26-4a0f-8c30-66a224c302de`.
- re-review: 2027-01-26
