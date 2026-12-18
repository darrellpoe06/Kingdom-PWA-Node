# DR-2001 — L456: Jesus' Appearance — Challenging Eurocentric Views

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll456-jesus-appearance-challenging-eurocentric-views.js` (L456, new, one file to a lesson); `app/src/__tests__/living-lessons-l456-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `bb0b3062-f053-4c2f-af95-ec9445f10ed7` (Darrell, typed, 2026-12-06 05:47:33). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `4788686fec94ba346dd1a478fdb37cc8b894aac4c6943c8ce5f2a8a9e29e1abc`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 113 / 113 | passed | 1132927 ms |

## Impact

The teaching reaches the reader as L456 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L456.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Jesus' Appearance — Challenging Eurocentric Views in 6 movements: Jesus' Appearance in Revelation; Challenging Assumptions; Historical Context; Yahweh's Appearance; Jesus' Feet in Revelation; Spiritual Truth. It is placed in living-lessons.

Movements, Word first:

1. Jesus' Appearance in Revelation
2. Challenging Assumptions
3. Historical Context
4. Yahweh's Appearance
5. Jesus' Feet in Revelation
6. Spiritual Truth

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 113 of 113 verbatim.
- Pinned in `living-lessons-l456-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `bb0b3062-f053-4c2f-af95-ec9445f10ed7`.
- re-review: 2027-01-15
