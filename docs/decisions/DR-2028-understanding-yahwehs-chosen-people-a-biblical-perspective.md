# DR-2028 — L477: Understanding Yahweh's Chosen People — A Biblical Perspective

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-17
- **Scope:** `app/src/lib/living-lessons/ll477-understanding-yahwehs-chosen-people-a-biblical-perspective.js` (L477, new, one file to a lesson); `app/src/__tests__/living-lessons-l477-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `c170b6b0-6785-4321-9592-8444bd613650` (Darrell, typed, 2026-12-07 06:32:33). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `909abe1d022075df0c2d66b7f51600f88224eb0ff2f4a24a2c0f69f91203a63f`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 62 / 62 | passed | 1249187 ms |

## Impact

The teaching reaches the reader as L477 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L477.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Understanding Yahweh's Chosen People — A Biblical Perspective in 5 movements: Black People as the Chosen of Yahweh; Jesus and Ethnicity; The True Descendants and Inheritance; True Children of Abraham; Reclaiming Biblical Identity. It is placed in living-lessons.

Movements, Word first:

1. Black People as the Chosen of Yahweh
2. Jesus and Ethnicity
3. The True Descendants and Inheritance
4. True Children of Abraham
5. Reclaiming Biblical Identity

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 62 of 62 verbatim.
- Pinned in `living-lessons-l477-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `c170b6b0-6785-4321-9592-8444bd613650`.
- re-review: 2027-01-16
