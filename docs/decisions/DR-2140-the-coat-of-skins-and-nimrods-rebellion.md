# DR-2140 — L533: The Coat of Skins and Nimrod's Rebellion

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-21
- **Scope:** `app/src/lib/living-lessons/ll533-the-coat-of-skins-and-nimrods-rebellion.js` (L533, new, one file to a lesson); `app/src/__tests__/living-lessons-l533-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `a09bc286-21f2-446e-ab01-458855fe21b1` (Darrell, typed, 2026-12-15 17:24:50). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `fcb47779cd233e140d70cae52fe92bb74132000ce50c58ee6dd01f1a9710e600`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 65 / 65 | passed | 2010761 ms |

## Impact

The teaching reaches the reader as L533 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L533.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Coat of Skins and Nimrod's Rebellion in 5 movements: The Power of the Coat of Skins; Nimrod's Rise to Power; Nimrod's Rebellion and Yahweh's Judgment; Abram's Faith and Obedience; Haran's Deception and Consequences. It is placed in living-lessons.

Movements, Word first:

1. The Power of the Coat of Skins
2. Nimrod's Rise to Power
3. Nimrod's Rebellion and Yahweh's Judgment
4. Abram's Faith and Obedience
5. Haran's Deception and Consequences

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 65 of 65 verbatim.
- Pinned in `living-lessons-l533-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `a09bc286-21f2-446e-ab01-458855fe21b1`.
- re-review: 2027-01-20
