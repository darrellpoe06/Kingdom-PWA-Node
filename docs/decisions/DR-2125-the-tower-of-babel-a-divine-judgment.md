# DR-2125 — L524: The Tower of Babel — A Divine Judgment

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-20
- **Scope:** `app/src/lib/living-lessons/ll524-the-tower-of-babel-a-divine-judgment.js` (L524, new, one file to a lesson); `app/src/__tests__/living-lessons-l524-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `13feeb34-973e-400c-9728-de47696885ce` (Darrell, typed, 2026-12-06 23:02:33). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `83e9cd3d8f62cf8f140c3228bc2e8d72447535a22e1ba7135393b2a8a28c2d46`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 52 / 52 | passed | 2039786 ms |

## Impact

The teaching reaches the reader as L524 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L524.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Tower of Babel — A Divine Judgment in 5 movements: The Tower of Babel as a Divine Judgment; The Esagila Tablet and the Tower's Dimensions; The Tower's Reconstruction and Destruction; The Tower's Final Days and Destruction; Questions and Uncertainties About the Tower. It is placed in living-lessons.

Movements, Word first:

1. The Tower of Babel as a Divine Judgment
2. The Esagila Tablet and the Tower's Dimensions
3. The Tower's Reconstruction and Destruction
4. The Tower's Final Days and Destruction
5. Questions and Uncertainties About the Tower

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 52 of 52 verbatim.
- Pinned in `living-lessons-l524-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `13feeb34-973e-400c-9728-de47696885ce`.
- re-review: 2027-01-19
