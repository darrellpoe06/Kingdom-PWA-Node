# DR-2206 — L563: The Bible Is BLACK History

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-22
- **Scope:** `app/src/lib/living-lessons/ll563-the-bible-is-black-history.js` (L563, new, one file to a lesson); `app/src/__tests__/living-lessons-l563-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `dee9b745-e302-44ac-85ee-2aeb8066e78e` (Darrell, typed, 2026-12-15 18:47:24). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `7e105ec8e54e94602aa6d903af8a5d46cebb3cdc36067c1b397558c503c0bc9a`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 86 / 86 | passed | 1797767 ms |

## Impact

The teaching reaches the reader as L563 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L563.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Bible Is BLACK History in 5 movements: The Bible Does Not Specify Race; The Holy Land's Location; The Nature of Religion and Pigmentation; The Spread of Torah and the Wailing Wall; The Entire Word of Yahweh. It is placed in living-lessons.

Movements, Word first:

1. The Bible Does Not Specify Race
2. The Holy Land's Location
3. The Nature of Religion and Pigmentation
4. The Spread of Torah and the Wailing Wall
5. The Entire Word of Yahweh

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 86 of 86 verbatim.
- Pinned in `living-lessons-l563-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `dee9b745-e302-44ac-85ee-2aeb8066e78e`.
- re-review: 2027-01-21
