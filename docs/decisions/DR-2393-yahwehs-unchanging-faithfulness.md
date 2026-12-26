# DR-2393 — L656: Yahweh's Unchanging Faithfulness

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-25
- **Scope:** `app/src/lib/living-lessons/ll656-yahwehs-unchanging-faithfulness.js` (L656, new, one file to a lesson); `app/src/__tests__/living-lessons-l656-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `cf65f714-9677-4886-ae80-656417bc6e5d` (Darrell, typed, 2026-12-15 15:02:20). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `0301f4ec26e61a7c177edc13d361abfbd6641a6b3ac752c774f1fd9afe80d54d`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 98 / 98 | passed | 1811499 ms |

## Impact

The teaching reaches the reader as L656 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L656.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Yahweh's Unchanging Faithfulness in 6 movements: Yahweh Remains Faithful; Yahweh's Preparation for His Coming; Righteousness Over Religious Activity; Faithful Stewardship and Tithes; Blessings Through Faithful Giving; Walking in Faith. It is placed in living-lessons.

Movements, Word first:

1. Yahweh Remains Faithful
2. Yahweh's Preparation for His Coming
3. Righteousness Over Religious Activity
4. Faithful Stewardship and Tithes
5. Blessings Through Faithful Giving
6. Walking in Faith

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 98 of 98 verbatim.
- Pinned in `living-lessons-l656-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `cf65f714-9677-4886-ae80-656417bc6e5d`.
- re-review: 2027-01-24
