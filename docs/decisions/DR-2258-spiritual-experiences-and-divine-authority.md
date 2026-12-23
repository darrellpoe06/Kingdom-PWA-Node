# DR-2258 — L601: Spiritual Experiences and Divine Authority

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-23
- **Scope:** `app/src/lib/living-lessons/ll601-spiritual-experiences-and-divine-authority.js` (L601, new, one file to a lesson); `app/src/__tests__/living-lessons-l601-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `67ab3cea-c596-4f06-9008-6cf90caab9d8` (Darrell, typed, 2026-12-16 02:21:30). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `776844f0591b8bcbdfc87b96ec0b98fb84ff54e8f0c520559b600e4960e98ff7`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 84 / 84 | passed | 1704011 ms |

## Impact

The teaching reaches the reader as L601 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L601.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Spiritual Experiences and Divine Authority in 6 movements: True Visions Come from Yahweh; Biblical Support for Supernatural Encounters; Jesus Demonstrates Dominion Over Elements; Sustainable Development and Divine Commands; Spiritual Attacks and Protection; Refusing Global Proposals. It is placed in living-lessons.

Movements, Word first:

1. True Visions Come from Yahweh
2. Biblical Support for Supernatural Encounters
3. Jesus Demonstrates Dominion Over Elements
4. Sustainable Development and Divine Commands
5. Spiritual Attacks and Protection
6. Refusing Global Proposals

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 84 of 84 verbatim.
- Pinned in `living-lessons-l601-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `67ab3cea-c596-4f06-9008-6cf90caab9d8`.
- re-review: 2027-01-22
