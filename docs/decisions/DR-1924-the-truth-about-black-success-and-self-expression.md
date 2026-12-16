# DR-1924 — L432: The Truth About Black Success and Self-Expression

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-15
- **Scope:** `app/src/lib/living-lessons-class.js` (L432, `ll432-the-truth-about-black-success-and-self-expression`); `app/src/lib/living-lessons-dates.js`; `app/src/__tests__/living-lessons-l432-verses.test.js` (new); the counts a new lesson moves (`learn-crosslist.test.js` and the six baselines).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `0c40eb0a-9b95-4985-9b4b-3614af9f78d2` (Darrell, typed, 2026-12-07 18:47:35). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `69140b38924eb843a675a35aa817e784fd297638184c0d9cea72b90b4657017b`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 96 / 96 | passed | 1258344 ms |

## Impact

The teaching reaches the reader as L432 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L432.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Truth About Black Success and Self-Expression in 5 movements: Booker T. Washington's Teachings on Success; The Impact of Prioritizing Blackness Over Faith; The Role of Divine Providence in Black History; Pride in Heritage Reduces Control by Others; Challenging Narratives of Constant Racial Oppression. It is placed in living-lessons.

Movements, Word first:

1. Booker T. Washington's Teachings on Success
2. The Impact of Prioritizing Blackness Over Faith
3. The Role of Divine Providence in Black History
4. Pride in Heritage Reduces Control by Others
5. Challenging Narratives of Constant Racial Oppression

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 96 of 96 verbatim.
- Pinned in `living-lessons-l432-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `0c40eb0a-9b95-4985-9b4b-3614af9f78d2`.
- re-review: 2027-01-14
