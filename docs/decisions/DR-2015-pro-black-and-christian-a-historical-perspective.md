# DR-2015 — L468: Pro-black and Christian — A Historical Perspective

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-17
- **Scope:** `app/src/lib/living-lessons/ll468-pro-black-and-christian-a-historical-perspective.js` (L468, new, one file to a lesson); `app/src/__tests__/living-lessons-l468-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `277d19ba-1e74-4c78-92a2-e47cad55061c` (Darrell, typed, 2026-12-07 07:17:37). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `36392cce8ff798b90387585aee1922aabc3b1299572a1d7c5d19c66b033f16c0`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 76 / 76 | passed | 1475867 ms |

## Impact

The teaching reaches the reader as L468 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L468.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Pro-black and Christian — A Historical Perspective in 6 movements: The Conflict Between Being Pro-black and Christian; The Question of Race in Church Identity; Historical Context and Theological Traditions; Racial Consciousness and Salvation; Historical Purpose and Identity; The Christianity of Christ vs. Slaveholder Christianity. It is placed in living-lessons.

Movements, Word first:

1. The Conflict Between Being Pro-black and Christian
2. The Question of Race in Church Identity
3. Historical Context and Theological Traditions
4. Racial Consciousness and Salvation
5. Historical Purpose and Identity
6. The Christianity of Christ vs. Slaveholder Christianity

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 76 of 76 verbatim.
- Pinned in `living-lessons-l468-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `277d19ba-1e74-4c78-92a2-e47cad55061c`.
- re-review: 2027-01-16
