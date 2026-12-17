# DR-2021 — L474: From Darkness to Light — A Journey of Redemption and Transformation

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-17
- **Scope:** `app/src/lib/living-lessons/ll474-from-darkness-to-light-a-journey-of-redemption-and-transformation.js` (L474, new, one file to a lesson); `app/src/__tests__/living-lessons-l474-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `47c0022a-50c5-4b81-b749-af3c8054464e` (Darrell, typed, 2026-12-08 10:47:42). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `5eebdbe6fbe53d02d4695fb7d298f36b650a7ec79c16e2b450a0eff11f38a412`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 90 / 90 | passed | 1427224 ms |

## Impact

The teaching reaches the reader as L474 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L474.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches From Darkness to Light — A Journey of Redemption and Transformation in 6 movements: The Cycle of Sin and Its Consequences; Ancient Demons and Bloodline Curses; Yahweh's Grace in the Midst of Sin; Dependence on Yahweh for Life; Vulnerability and Forgiveness; Personal Experience with Yahweh. It is placed in living-lessons.

Movements, Word first:

1. The Cycle of Sin and Its Consequences
2. Ancient Demons and Bloodline Curses
3. Yahweh's Grace in the Midst of Sin
4. Dependence on Yahweh for Life
5. Vulnerability and Forgiveness
6. Personal Experience with Yahweh

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 90 of 90 verbatim.
- Pinned in `living-lessons-l474-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `47c0022a-50c5-4b81-b749-af3c8054464e`.
- re-review: 2027-01-16
