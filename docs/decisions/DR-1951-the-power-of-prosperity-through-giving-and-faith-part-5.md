# DR-1951 — L418: The Power of Prosperity Through Giving and Faith — Part 5

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll418-the-power-of-prosperity-through-giving-and-faith-part-5.js` (L418, new, one file to a lesson); `app/src/__tests__/living-lessons-l418-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `1f3fa4ad-2da5-460b-b4fa-a6cd1e290ccf` (Darrell, typed, 2026-11-24 21:17:24). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `e702fc9d387888acb03230ec9bd1f3306d62ee5a7778392dcd1ac1fed646e611`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 85 / 85 | passed | 1286935 ms |

## Impact

The teaching reaches the reader as L418 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L418.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Power of Prosperity Through Giving and Faith — Part 5 in 6 movements: Prosperity through Sharing; The Importance of Faith; Celebrating Life; Rejoicing in Yahweh; The Impact of Words; Claiming Yahweh's Strength. It is placed in living-lessons.

Movements, Word first:

1. Prosperity through Sharing
2. The Importance of Faith
3. Celebrating Life
4. Rejoicing in Yahweh
5. The Impact of Words
6. Claiming Yahweh's Strength

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 85 of 85 verbatim.
- Pinned in `living-lessons-l418-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `1f3fa4ad-2da5-460b-b4fa-a6cd1e290ccf`.
- re-review: 2027-01-15
