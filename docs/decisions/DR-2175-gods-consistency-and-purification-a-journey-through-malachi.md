# DR-2175 — L551: Yahweh's Consistency and Purification — A Journey Through Malachi

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-22
- **Scope:** `app/src/lib/living-lessons/ll551-gods-consistency-and-purification-a-journey-through-malachi.js` (L551, new, one file to a lesson); `app/src/__tests__/living-lessons-l551-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `c17d6d4c-f42a-4b59-b643-b4c3df549a7d` (Darrell, typed, 2026-12-15 18:03:11). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `977e63468259a7ebaa4a01c0cc13ca0dc002273c69471930e0b4163a4bfddb9a`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 77 / 77 | passed | 2064413 ms |

## Impact

The teaching reaches the reader as L551 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L551.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Yahweh's Consistency and Purification — A Journey Through Malachi in 6 movements: Yahweh's Consistency; Purification and Righteousness; Walking Righteously; Tithes and Offerings; Yahweh's Coming in Many Ways; Giving with a Cheerful Heart. It is placed in living-lessons.

Movements, Word first:

1. Yahweh's Consistency
2. Purification and Righteousness
3. Walking Righteously
4. Tithes and Offerings
5. Yahweh's Coming in Many Ways
6. Giving with a Cheerful Heart

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 77 of 77 verbatim.
- Pinned in `living-lessons-l551-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `c17d6d4c-f42a-4b59-b643-b4c3df549a7d`.
- re-review: 2027-01-21
