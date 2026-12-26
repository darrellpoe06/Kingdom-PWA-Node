# DR-2404 — L658: Peter and Judas Both Failed Jesus. What Was Different?

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-26
- **Scope:** `app/src/lib/living-lessons/ll658-peter-and-judas-both-failed-jesus-what-was-different.js` (L658, new, one file to a lesson); `app/src/__tests__/living-lessons-l658-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `3aaf526f-47fc-40bc-884e-31a37f608c5b` (Darrell, typed, 2026-12-19 04:50:59). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `f95bf7151ee8d38f960a8baa0228e73eae9697b0c9f3005e6a3ad1911f8395e9`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 80 / 80 | passed | 1568097 ms |

## Impact

The teaching reaches the reader as L658 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L658.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Peter and Judas Both Failed Jesus. What Was Different? in 6 movements: Forgiveness and Restoration; The Consequences of Betrayal; Communion and Spiritual Preparedness; Predestination and Free Will; The Role of the Holy Spirit; Repentance and Restoration. It is placed in living-lessons.

Movements, Word first:

1. Forgiveness and Restoration
2. The Consequences of Betrayal
3. Communion and Spiritual Preparedness
4. Predestination and Free Will
5. The Role of the Holy Spirit
6. Repentance and Restoration

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 80 of 80 verbatim.
- Pinned in `living-lessons-l658-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `3aaf526f-47fc-40bc-884e-31a37f608c5b`.
- re-review: 2027-01-25
