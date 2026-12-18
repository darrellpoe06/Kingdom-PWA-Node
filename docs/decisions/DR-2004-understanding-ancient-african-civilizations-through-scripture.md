# DR-2004 — L458: Understanding Ancient African Civilizations Through Scripture

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll458-understanding-ancient-african-civilizations-through-scripture.js` (L458, new, one file to a lesson); `app/src/__tests__/living-lessons-l458-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `7a75fff6-4971-4b8c-9a19-e31e8b3e3751` (Darrell, typed, 2026-12-06 22:20:39). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `86a18d2bb8716b1629b29f36f2851a821838fa6fdc287dba162bc420dac2454f`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 117 / 117 | passed | 1222257 ms |

## Impact

The teaching reaches the reader as L458 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L458.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Understanding Ancient African Civilizations Through Scripture in 6 movements: Ancient Nubia's Role in Early Civilization; Influence of Nubian Figures on Egyptian Society; The Importance of Field Work; Ancient African Mathematics; African Calendar and Astronomy; Spiritual Leadership and Understanding. It is placed in living-lessons.

Movements, Word first:

1. Ancient Nubia's Role in Early Civilization
2. Influence of Nubian Figures on Egyptian Society
3. The Importance of Field Work
4. Ancient African Mathematics
5. African Calendar and Astronomy
6. Spiritual Leadership and Understanding

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 117 of 117 verbatim.
- Pinned in `living-lessons-l458-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `7a75fff6-4971-4b8c-9a19-e31e8b3e3751`.
- re-review: 2027-01-15
