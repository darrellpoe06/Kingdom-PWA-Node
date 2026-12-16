# DR-1953 — L420: Seeking Yahweh's Face and Embracing His Faithfulness

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll420-seeking-yahwehs-face-and-embracing-his-faithfulness.js` (L420, new, one file to a lesson); `app/src/__tests__/living-lessons-l420-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `fca46f41-8a9c-4a2b-8e60-c74b93847e81` (Darrell, typed, 2026-11-24 21:17:24). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `0179dcf6b0379fdd50a942b9120f4c2630d5a8bd93eb35f2fb91661f18c75b8f`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 103 / 103 | passed | 1575805 ms |

## Impact

The teaching reaches the reader as L420 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L420.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Seeking Yahweh's Face and Embracing His Faithfulness in 6 movements: Ask, Seek, Knock; Prayer Requests and Community Support; Generosity and Faithful Giving; Acknowledging Trials and Seeking Help; Emotional Struggles and Community Support; Restoring Faith Through Divine Intervention. It is placed in living-lessons.

Movements, Word first:

1. Ask, Seek, Knock
2. Prayer Requests and Community Support
3. Generosity and Faithful Giving
4. Acknowledging Trials and Seeking Help
5. Emotional Struggles and Community Support
6. Restoring Faith Through Divine Intervention

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 103 of 103 verbatim.
- Pinned in `living-lessons-l420-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `fca46f41-8a9c-4a2b-8e60-c74b93847e81`.
- re-review: 2027-01-15
