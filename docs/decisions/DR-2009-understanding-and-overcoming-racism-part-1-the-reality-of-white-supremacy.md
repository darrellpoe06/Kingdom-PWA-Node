# DR-2009 — L463: Understanding and Overcoming Racism — Part 1: The Reality of White Supremacy

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll463-understanding-and-overcoming-racism-part-1-the-reality-of-white-supremacy.js` (L463, new, one file to a lesson); `app/src/__tests__/living-lessons-l463-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `29d62c64-4482-4eff-bf12-b44ceb324f65` (Darrell, typed, 2026-12-07 05:02:34). Row `10d58b86-8718-44b1-841e-d3e10d23f8a8` (Darrell, typed, 2026-12-07 05:17:38). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `4342a81364d6338c6f31161c0186e2a177e92c4c1f97b35ad7951d174f2b37e1`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 107 / 107 | passed | 951302 ms |

## Impact

The teaching reaches the reader as L463 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L463.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Understanding and Overcoming Racism — Part 1: The Reality of White Supremacy in 4 movements: The Illusion of White Superiority; The Credibility Gap; Black People's Perspective on Trump; The Spiritual Stunting of White Narcissism. It is placed in living-lessons.

Movements, Word first:

1. The Illusion of White Superiority
2. The Credibility Gap
3. Black People's Perspective on Trump
4. The Spiritual Stunting of White Narcissism

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 107 of 107 verbatim.
- Pinned in `living-lessons-l463-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `29d62c64-4482-4eff-bf12-b44ceb324f65`, `10d58b86-8718-44b1-841e-d3e10d23f8a8`.
- re-review: 2027-01-15
