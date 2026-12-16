# DR-1955 — L421: Standing Boldly in Yahweh’s Power — Overcoming Intimidation and Anger Through Faith

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll421-standing-boldly-in-yahwehs-power-overcoming-intimidation-and-anger-through-faith.js` (L421, new, one file to a lesson); `app/src/__tests__/living-lessons-l421-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `5e144a14-f509-4f10-9b35-1640e627dc19` (Darrell, typed, 2026-11-26 14:47:53). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `a8171f63680929f71a035b3d6e40f828797985564a01c95a4f63a9a7eb1f78b1`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 118 / 118 | passed | 1307053 ms |

## Impact

The teaching reaches the reader as L421 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L421.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Standing Boldly in Yahweh’s Power — Overcoming Intimidation and Anger Through Faith in 6 movements: Stand on the Mighty Hand of Yahweh; Train Up Children in Generosity; Encourage Sharing as a Family Affair; Identify the Stages of Anger; Jesus' Focus Amidst Anger; Pray Without Ceasing. It is placed in living-lessons.

Movements, Word first:

1. Stand on the Mighty Hand of Yahweh
2. Train Up Children in Generosity
3. Encourage Sharing as a Family Affair
4. Identify the Stages of Anger
5. Jesus' Focus Amidst Anger
6. Pray Without Ceasing

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 118 of 118 verbatim.
- Pinned in `living-lessons-l421-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `5e144a14-f509-4f10-9b35-1640e627dc19`.
- re-review: 2027-01-15
