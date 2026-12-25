# DR-2358 — L632: Restitution and Justice in Times of Crisis

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-25
- **Scope:** `app/src/lib/living-lessons/ll632-restitution-and-justice-in-times-of-crisis.js` (L632, new, one file to a lesson); `app/src/__tests__/living-lessons-l632-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `0b4ec2d3-08d9-4f00-9379-5af673f2a2ff` (Darrell, typed, 2026-12-07 05:47:34). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `b46320f5e70b32bc27f78d0af1ebc8c5f77802b886331976b64eef94c82099f6`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 41 / 41 | passed | 1182556 ms |

## Impact

The teaching reaches the reader as L632 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L632.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Restitution and Justice in Times of Crisis in 4 movements: Restitution for Wrongdoing; Justice and Healing from Violence; Leadership and Accountability; Celebrating Achievements and Overcoming Adversity. It is placed in living-lessons.

Movements, Word first:

1. Restitution for Wrongdoing
2. Justice and Healing from Violence
3. Leadership and Accountability
4. Celebrating Achievements and Overcoming Adversity

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 41 of 41 verbatim.
- Pinned in `living-lessons-l632-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `0b4ec2d3-08d9-4f00-9379-5af673f2a2ff`.
- re-review: 2027-01-24
