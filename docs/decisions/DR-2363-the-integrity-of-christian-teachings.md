# DR-2363 — L636: The Integrity of Christian Teachings

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-25
- **Scope:** `app/src/lib/living-lessons/ll636-the-integrity-of-christian-teachings.js` (L636, new, one file to a lesson); `app/src/__tests__/living-lessons-l636-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `feeb1c9f-d71a-49fe-9fd3-5729fb2c6e2e` (Darrell, typed, 2026-12-07 07:02:35). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `9f847518e98d38f6fe500e03680ef2be777e0998d362fd0d1210be8ac323cf2e`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 82 / 82 | passed | 1743865 ms |

## Impact

The teaching reaches the reader as L636 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L636.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Integrity of Christian Teachings in 6 movements: Christianity's Shift from Christ's Teachings; Challenging Paul's Dominance in the New Testament; Critiquing the Doctrine of Atonement; Emphasizing Jesus' Teachings over Paul's; Questioning the Reliability of the Bible; Rejecting Parts of the Bible. It is placed in living-lessons.

Movements, Word first:

1. Christianity's Shift from Christ's Teachings
2. Challenging Paul's Dominance in the New Testament
3. Critiquing the Doctrine of Atonement
4. Emphasizing Jesus' Teachings over Paul's
5. Questioning the Reliability of the Bible
6. Rejecting Parts of the Bible

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 82 of 82 verbatim.
- Pinned in `living-lessons-l636-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `feeb1c9f-d71a-49fe-9fd3-5729fb2c6e2e`.
- re-review: 2027-01-24
