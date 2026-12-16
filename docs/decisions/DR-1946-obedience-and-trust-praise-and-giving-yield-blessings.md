# DR-1946 — L413: Obedience and Trust — Praise and Giving Yield Blessings

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll413-obedience-and-trust-praise-and-giving-yield-blessings.js` (L413, new, one file to a lesson); `app/src/__tests__/living-lessons-l413-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `1e9235c0-4b30-42df-945b-1607c58b975c` (Darrell, typed, 2026-11-24 20:47:26). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `4ef39478ef68e1bd4ae6524a0a13d3b393dfdbbbbbe977d956996f7d602f8b27`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 93 / 93 | passed | 1376644 ms |

## Impact

The teaching reaches the reader as L413 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L413.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Obedience and Trust — Praise and Giving Yield Blessings in 6 movements: Obey Yahweh's Voice Even When It Seems Unreasonable; Worship Yahweh with Praise and Honor in His House; Give Gladly and With a Grateful Heart; Express Unconditional Love for Yahweh; Meditate on the Word Day and Night for Obedience and Success; Be Strong and Courageous in the Face of Challenges. It is placed in living-lessons.

Movements, Word first:

1. Obey Yahweh's Voice Even When It Seems Unreasonable
2. Worship Yahweh with Praise and Honor in His House
3. Give Gladly and With a Grateful Heart
4. Express Unconditional Love for Yahweh
5. Meditate on the Word Day and Night for Obedience and Success
6. Be Strong and Courageous in the Face of Challenges

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 93 of 93 verbatim.
- Pinned in `living-lessons-l413-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `1e9235c0-4b30-42df-945b-1607c58b975c`.
- re-review: 2027-01-15
