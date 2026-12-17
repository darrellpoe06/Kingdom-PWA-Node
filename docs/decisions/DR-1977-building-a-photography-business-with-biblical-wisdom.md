# DR-1977 — L439: Building a Photography Business with Biblical Wisdom

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll439-building-a-photography-business-with-biblical-wisdom.js` (L439, new, one file to a lesson); `app/src/__tests__/living-lessons-l439-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `6ced0318-e68f-4bb3-bf0a-221e3d5ba2f0` (Darrell, typed, 2026-12-05 22:02:36). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `bb64ee8c32c0e438463ec19d8a798d7f444e536b04dc4e8338041f23f1b53c2c`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 112 / 112 | passed | 1181551 ms |

## Impact

The teaching reaches the reader as L439 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L439.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Building a Photography Business with Biblical Wisdom in 5 movements: The Importance of Perseverance in Work; Marketing as a Key to Success; Embracing Uncomfortable Tasks; The Power of Authenticity; Understanding the Business Side. It is placed in living-lessons.

Movements, Word first:

1. The Importance of Perseverance in Work
2. Marketing as a Key to Success
3. Embracing Uncomfortable Tasks
4. The Power of Authenticity
5. Understanding the Business Side

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 112 of 112 verbatim.
- Pinned in `living-lessons-l439-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `6ced0318-e68f-4bb3-bf0a-221e3d5ba2f0`.
- re-review: 2027-01-15
