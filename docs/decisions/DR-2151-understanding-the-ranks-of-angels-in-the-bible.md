# DR-2151 — L539: Understanding the Ranks of Angels in the Bible

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-21
- **Scope:** `app/src/lib/living-lessons/ll539-understanding-the-ranks-of-angels-in-the-bible.js` (L539, new, one file to a lesson); `app/src/__tests__/living-lessons-l539-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `7ca46b43-d0b3-453c-9656-bc577281bb5d` (Darrell, typed, 2026-12-15 17:32:09). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `270a6c7bcd9e000f35b73d4cab2a6933dd9907c738641aee69c4e0b5cac4c9f3`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 70 / 70 | passed | 2068995 ms |

## Impact

The teaching reaches the reader as L539 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L539.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Understanding the Ranks of Angels in the Bible in 6 movements: The Seraphim in Isaiah 6; Cherubim in the Bible; The Rank of Thrones; Dominions and Virtues; Principalities in the Bible; Archangels in the Bible. It is placed in living-lessons.

Movements, Word first:

1. The Seraphim in Isaiah 6
2. Cherubim in the Bible
3. The Rank of Thrones
4. Dominions and Virtues
5. Principalities in the Bible
6. Archangels in the Bible

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 70 of 70 verbatim.
- Pinned in `living-lessons-l539-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `7ca46b43-d0b3-453c-9656-bc577281bb5d`.
- re-review: 2027-01-20
