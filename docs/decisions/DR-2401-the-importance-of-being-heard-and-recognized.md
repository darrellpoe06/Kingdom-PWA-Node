# DR-2401 — L657: The Importance of Being Heard and Recognized

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-25
- **Scope:** `app/src/lib/living-lessons/ll657-the-importance-of-being-heard-and-recognized.js` (L657, new, one file to a lesson); `app/src/__tests__/living-lessons-l657-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `bb59e3aa-e04a-44e6-8c41-4c042a335f01` (Darrell, typed, 2026-12-17 22:48:56). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `09fba26d25252c070d2262462ed27632bbfc21977043c574dd450124dc863cdd`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 77 / 77 | passed | 1734599 ms |

## Impact

The teaching reaches the reader as L657 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L657.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Importance of Being Heard and Recognized in 6 movements: Being Heard and Recognized; Divine Support in Difficult Situations; Influence of Family History; Loving Yahweh and Overcoming Sin; Restoration and Humility; Commitment to Yahweh. It is placed in living-lessons.

Movements, Word first:

1. Being Heard and Recognized
2. Divine Support in Difficult Situations
3. Influence of Family History
4. Loving Yahweh and Overcoming Sin
5. Restoration and Humility
6. Commitment to Yahweh

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 77 of 77 verbatim.
- Pinned in `living-lessons-l657-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `bb59e3aa-e04a-44e6-8c41-4c042a335f01`.
- re-review: 2027-01-24
