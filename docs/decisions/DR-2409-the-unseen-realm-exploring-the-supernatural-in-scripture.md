# DR-2409 — L659: The Unseen Realm — Exploring the Supernatural in Scripture

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-26
- **Scope:** `app/src/lib/living-lessons/ll659-the-unseen-realm-exploring-the-supernatural-in-scripture.js` (L659, new, one file to a lesson); `app/src/__tests__/living-lessons-l659-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `b9390dce-5924-455e-97b6-22d79b9baca0` (Darrell, typed, 2026-12-25 00:03:20). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `3a09b40bb9cc74ef0eff4f3814ab0d8d3d89a36105897664dad980a10a58575b`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 78 / 78 | passed | 1819606 ms |

## Impact

The teaching reaches the reader as L659 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L659.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Unseen Realm — Exploring the Supernatural in Scripture in 6 movements: Understanding the Deception of the Unseen Realm; The Importance of Accurate Biblical Interpretation; Navigating Theological Disagreements; Exploring Biblical Mysteries with Caution; Verifying Copyright and Usage Rights; Balancing Exploration and Doctrine. It is placed in living-lessons.

Movements, Word first:

1. Understanding the Deception of the Unseen Realm
2. The Importance of Accurate Biblical Interpretation
3. Navigating Theological Disagreements
4. Exploring Biblical Mysteries with Caution
5. Verifying Copyright and Usage Rights
6. Balancing Exploration and Doctrine

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 78 of 78 verbatim.
- Pinned in `living-lessons-l659-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `b9390dce-5924-455e-97b6-22d79b9baca0`.
- re-review: 2027-01-25
