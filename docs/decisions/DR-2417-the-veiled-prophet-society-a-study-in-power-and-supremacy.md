# DR-2417 — L662: The Veiled Prophet Society — A Study in Power and Supremacy

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-26
- **Scope:** `app/src/lib/living-lessons/ll662-the-veiled-prophet-society-a-study-in-power-and-supremacy.js` (L662, new, one file to a lesson); `app/src/__tests__/living-lessons-l662-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `b18aab0e-5137-46c1-8d8f-daaee656e616` (Darrell, typed, 2026-12-17 01:34:00). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `8348134009ffc7b93cda63edad885bde1bb803fe6edaf2f68ec36988f7cbbee3`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 101 / 101 | passed | 1314339 ms |

## Impact

The teaching reaches the reader as L662 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L662.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Veiled Prophet Society — A Study in Power and Supremacy in 4 movements: Establishing Control Through Parades and Rituals; Revealing the Veiled Prophet; Challenging Systemic Exclusion; Activism and Retaliation. It is placed in living-lessons.

Movements, Word first:

1. Establishing Control Through Parades and Rituals
2. Revealing the Veiled Prophet
3. Challenging Systemic Exclusion
4. Activism and Retaliation

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 101 of 101 verbatim.
- Pinned in `living-lessons-l662-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `b18aab0e-5137-46c1-8d8f-daaee656e616`.
- re-review: 2027-01-25
