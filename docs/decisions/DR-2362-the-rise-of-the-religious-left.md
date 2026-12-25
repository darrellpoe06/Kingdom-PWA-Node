# DR-2362 — L635: The Rise of the Religious Left

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-25
- **Scope:** `app/src/lib/living-lessons/ll635-the-rise-of-the-religious-left.js` (L635, new, one file to a lesson); `app/src/__tests__/living-lessons-l635-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `15b8d41f-e1ef-45a7-a69b-8878d317e4d3` (Darrell, typed, 2026-12-07 07:02:31). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `fae764110d38152b0c7d8f10e7e730d9a36aeaa8faa22454e03a93d3c1d79ba9`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 107 / 107 | passed | 1789568 ms |

## Impact

The teaching reaches the reader as L635 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L635.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Rise of the Religious Left in 6 movements: The Rise of Religious Left Candidates; Conflict Between Personal Convictions and Scriptural Interpretation; Unity and Wisdom in Political Engagement; Voting According to Convictions; Principled Voting and Faith; Jesus and Political Power. It is placed in living-lessons.

Movements, Word first:

1. The Rise of Religious Left Candidates
2. Conflict Between Personal Convictions and Scriptural Interpretation
3. Unity and Wisdom in Political Engagement
4. Voting According to Convictions
5. Principled Voting and Faith
6. Jesus and Political Power

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 107 of 107 verbatim.
- Pinned in `living-lessons-l635-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `15b8d41f-e1ef-45a7-a69b-8878d317e4d3`.
- re-review: 2027-01-24
