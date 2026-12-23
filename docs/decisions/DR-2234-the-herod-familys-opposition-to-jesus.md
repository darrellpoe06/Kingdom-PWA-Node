# DR-2234 — L582: The Herod Family's Opposition to Jesus

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-23
- **Scope:** `app/src/lib/living-lessons/ll582-the-herod-familys-opposition-to-jesus.js` (L582, new, one file to a lesson); `app/src/__tests__/living-lessons-l582-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `3d3dee2b-75d7-4d17-8b28-d71982082329` (Darrell, typed, 2026-12-19 04:35:50). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `d3f20aaa5d523e0fba742c6c36434e71268d2beb1573c7af33cb189889832ea7`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 90 / 90 | passed | 1615194 ms |

## Impact

The teaching reaches the reader as L582 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L582.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Herod Family's Opposition to Jesus in 5 movements: The Herod Family's Generational Opposition; Herod's Cruelty and Legacy; Herod's Lineage and Prophecy; The War Against Amalek; Herod's Rise and the Prophecy. It is placed in living-lessons.

Movements, Word first:

1. The Herod Family's Generational Opposition
2. Herod's Cruelty and Legacy
3. Herod's Lineage and Prophecy
4. The War Against Amalek
5. Herod's Rise and the Prophecy

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 90 of 90 verbatim.
- Pinned in `living-lessons-l582-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `3d3dee2b-75d7-4d17-8b28-d71982082329`.
- re-review: 2027-01-22
