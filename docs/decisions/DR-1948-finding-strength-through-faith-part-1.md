# DR-1948 — L415: Finding Strength Through Faith — Part 1

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll415-finding-strength-through-faith-part-1.js` (L415, new, one file to a lesson); `app/src/__tests__/living-lessons-l415-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `dcc8d24c-802d-4f1a-9be7-ac38cebab40a` (Darrell, typed, 2026-11-24 21:02:23). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `60bf490c7daa6b2d96fbbdf3e46093d0679aa28912af589028f58cfecfd3b3b8`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 54 / 54 | passed | 1206524 ms |

## Impact

The teaching reaches the reader as L415 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L415.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Finding Strength Through Faith — Part 1 in 5 movements: The Earth Belongs to Yahweh; Rebuking the devil with Confidence; Prayer for Clarity and Healing; Calling on Yahweh's Name; Dwelling Under Yahweh’s Wings. It is placed in living-lessons.

Movements, Word first:

1. The Earth Belongs to Yahweh
2. Rebuking the devil with Confidence
3. Prayer for Clarity and Healing
4. Calling on Yahweh's Name
5. Dwelling Under Yahweh’s Wings

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 54 of 54 verbatim.
- Pinned in `living-lessons-l415-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `dcc8d24c-802d-4f1a-9be7-ac38cebab40a`.
- re-review: 2027-01-15
