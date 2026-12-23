# DR-2268 — L606: The State of the Earth Before Adam and Eve

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-23
- **Scope:** `app/src/lib/living-lessons/ll606-the-state-of-the-earth-before-adam-and-eve.js` (L606, new, one file to a lesson); `app/src/__tests__/living-lessons-l606-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `2e431176-e457-4d11-bdc1-86f43d2e33d2` (Darrell, typed, 2026-12-16 05:34:10). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `b6793f57d50532b308839928a709c8f60fcf7f69ca4028b24dc785dff4208f2c`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 76 / 76 | passed | 2100332 ms |

## Impact

The teaching reaches the reader as L606 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L606.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The State of the Earth Before Adam and Eve in 5 movements: The Earth Was Not Initially Created in Ruin; Cain’s Wife and the City of Enoch; The Existence of Beings Before Adam; Yahweh’s Unique Creation of Adam; The Consistency of Yahweh’s Redemption. It is placed in living-lessons.

Movements, Word first:

1. The Earth Was Not Initially Created in Ruin
2. Cain’s Wife and the City of Enoch
3. The Existence of Beings Before Adam
4. Yahweh’s Unique Creation of Adam
5. The Consistency of Yahweh’s Redemption

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 76 of 76 verbatim.
- Pinned in `living-lessons-l606-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `2e431176-e457-4d11-bdc1-86f43d2e33d2`.
- re-review: 2027-01-22
