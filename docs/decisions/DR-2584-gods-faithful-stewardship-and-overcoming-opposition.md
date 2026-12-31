# DR-2584 — L689: Yahweh's Faithful Stewardship and Overcoming Opposition

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-30
- **Scope:** `app/src/lib/living-lessons/ll689-gods-faithful-stewardship-and-overcoming-opposition.js` (L689, new, one file to a lesson); `app/src/__tests__/living-lessons-l689-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `b72722b2-bd1c-40b6-a93d-f32fb4318ec2` (Darrell, typed, 2026-12-29 07:04:48). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `5039098ccf37c41b21a0d7da4fc9d4464550e718dcf9d304edb9f77b6650cc21`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 46 / 46 | passed | 1988332 ms |

## Impact

The teaching reaches the reader as L689 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L689.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Yahweh's Faithful Stewardship and Overcoming Opposition in 6 movements: Yahweh Positions People in Situations; Praise Yahweh the King of kings; Prove Yourself Faithful; Stand Firm Against Opposition; Acknowledge Brokenness for Restoration; Do Not Let Criticism Halt Your Purpose. It is placed in living-lessons.

Movements, Word first:

1. Yahweh Positions People in Situations
2. Praise Yahweh the King of kings
3. Prove Yourself Faithful
4. Stand Firm Against Opposition
5. Acknowledge Brokenness for Restoration
6. Do Not Let Criticism Halt Your Purpose

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 46 of 46 verbatim.
- Pinned in `living-lessons-l689-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `b72722b2-bd1c-40b6-a93d-f32fb4318ec2`.
- re-review: 2027-01-29
