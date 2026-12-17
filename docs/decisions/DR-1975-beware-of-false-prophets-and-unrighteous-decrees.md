# DR-1975 — L437: Beware of False Prophets and Unrighteous Decrees

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll437-beware-of-false-prophets-and-unrighteous-decrees.js` (L437, new, one file to a lesson); `app/src/__tests__/living-lessons-l437-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `ba13acf8-3ce4-4b2d-94fa-a6634e5dbab1` (Darrell, typed, 2026-12-05 00:02:33). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `0a44752f04bae94c8a15c3c0ffe9c0a053011fa832ef47ec7687e43887b65d46`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 150 / 150 | passed | 2079215 ms |

## Impact

The teaching reaches the reader as L437 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L437.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Beware of False Prophets and Unrighteous Decrees in 5 movements: Beware of False Prophets; Prove All Things; Defend the Poor and Needy; Refuse to Obey Unrighteousness; Hold Fast to Truth. It is placed in living-lessons.

Movements, Word first:

1. Beware of False Prophets
2. Prove All Things
3. Defend the Poor and Needy
4. Refuse to Obey Unrighteousness
5. Hold Fast to Truth

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 150 of 150 verbatim.
- Pinned in `living-lessons-l437-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `ba13acf8-3ce4-4b2d-94fa-a6634e5dbab1`.
- re-review: 2027-01-15
