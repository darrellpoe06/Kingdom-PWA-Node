# DR-1959 — L425: The Unfinished Struggle for Racial Justice — A Biblical Perspective

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll425-the-unfinished-struggle-for-racial-justice-a-biblical-perspective.js` (L425, new, one file to a lesson); `app/src/__tests__/living-lessons-l425-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `ed450231-2b78-49b1-8e6e-2daaeb677b84` (Darrell, typed, 2026-11-30 13:32:47). Row `761481b8-cd0e-4fa3-a6b7-d1302e40696c` (Darrell, typed, 2026-12-04 03:17:44). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `1fa9b647f385c59c669eeaa49b4087b3df9f3ff95381b7b8be2a6af0d9959ef7`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 109 / 109 | passed | 1315414 ms |

## Impact

The teaching reaches the reader as L425 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L425.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Unfinished Struggle for Racial Justice — A Biblical Perspective in 6 movements: The Gospel is the Power of Yahweh unto Salvation; Christ is Our Peace; Understanding Human Beliefs About Race Relations; Judging Human Beliefs with Scripture; Issues Raised by Research; Opportunities for Change. It is placed in living-lessons.

Movements, Word first:

1. The Gospel is the Power of Yahweh unto Salvation
2. Christ is Our Peace
3. Understanding Human Beliefs About Race Relations
4. Judging Human Beliefs with Scripture
5. Issues Raised by Research
6. Opportunities for Change

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 109 of 109 verbatim.
- Pinned in `living-lessons-l425-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `ed450231-2b78-49b1-8e6e-2daaeb677b84`, `761481b8-cd0e-4fa3-a6b7-d1302e40696c`.
- re-review: 2027-01-15
