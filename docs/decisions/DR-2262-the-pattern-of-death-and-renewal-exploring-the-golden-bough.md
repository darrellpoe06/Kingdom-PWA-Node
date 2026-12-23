# DR-2262 — L605: The Pattern of Death and Renewal — Exploring the Golden Bough

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-23
- **Scope:** `app/src/lib/living-lessons/ll605-the-pattern-of-death-and-renewal-exploring-the-golden-bough.js` (L605, new, one file to a lesson); `app/src/__tests__/living-lessons-l605-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `cffcc26e-6b91-4020-9fe2-8875ddbdda9e` (Darrell, typed, 2026-12-16 05:17:55). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `2159741baea077e23ee4b671c06ebb36cbfd52244b622ce60e219c9c1d1f6695`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 89 / 89 | passed | 1585947 ms |

## Impact

The teaching reaches the reader as L605 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L605.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Pattern of Death and Renewal — Exploring the Golden Bough in 5 movements: Restitution and Renewal; The Cycle of Nature and Sacrifice; The Pattern of Death and Resurrection; Personal Renewal and Transformation; The Revolutionary Message of the Bible. It is placed in living-lessons.

Movements, Word first:

1. Restitution and Renewal
2. The Cycle of Nature and Sacrifice
3. The Pattern of Death and Resurrection
4. Personal Renewal and Transformation
5. The Revolutionary Message of the Bible

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 89 of 89 verbatim.
- Pinned in `living-lessons-l605-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `cffcc26e-6b91-4020-9fe2-8875ddbdda9e`.
- re-review: 2027-01-22
