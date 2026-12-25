# DR-2361 — L634: Aaron Abke's Critique of Paul's Teachings

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-25
- **Scope:** `app/src/lib/living-lessons/ll634-aaron-abkes-critique-of-pauls-teachings.js` (L634, new, one file to a lesson); `app/src/__tests__/living-lessons-l634-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `7adc8d57-f431-4f65-a356-48f3646a12ff` (Darrell, typed, 2026-12-07 06:47:39). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `576d582f46a2cbbf79f3e4fcba4a243c1d4aab4769f9a382c5a89a19ed910e8a`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 80 / 80 | passed | 1924866 ms |

## Impact

The teaching reaches the reader as L634 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L634.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Aaron Abke's Critique of Paul's Teachings in 6 movements: Salvation by Faith vs. Commandments; Contradictions in Paul's Teachings; False Prophets and Paul; Paul's Witness and Claims; Paul's Rejection by Apostles; Paul's Influence and Legacy. It is placed in living-lessons.

Movements, Word first:

1. Salvation by Faith vs. Commandments
2. Contradictions in Paul's Teachings
3. False Prophets and Paul
4. Paul's Witness and Claims
5. Paul's Rejection by Apostles
6. Paul's Influence and Legacy

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 80 of 80 verbatim.
- Pinned in `living-lessons-l634-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `7adc8d57-f431-4f65-a356-48f3646a12ff`.
- re-review: 2027-01-24
