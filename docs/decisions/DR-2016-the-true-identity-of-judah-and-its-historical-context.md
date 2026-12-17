# DR-2016 — L469: The True Identity of Judah and Its Historical Context

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-17
- **Scope:** `app/src/lib/living-lessons/ll469-the-true-identity-of-judah-and-its-historical-context.js` (L469, new, one file to a lesson); `app/src/__tests__/living-lessons-l469-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `f6846c03-c1a1-4232-b67f-fd91f339d8d1` (Darrell, typed, 2026-12-07 07:47:31). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `76312355f61586466584fe5f0c2dfcaf6694a1a1124205a0972ddbadaa7bbcb4`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 106 / 106 | passed | 1685888 ms |

## Impact

The teaching reaches the reader as L469 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L469.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The True Identity of Judah and Its Historical Context in 6 movements: The True Name for the Kingdom of Judah; The Inscription from Ethiopia; Radam's Role as a Priest-King; Shishak's Invasion and Divine Wrath; Judah's Location in Shishak’s Inscription; Linguistic Evidence of David's Name. It is placed in living-lessons.

Movements, Word first:

1. The True Name for the Kingdom of Judah
2. The Inscription from Ethiopia
3. Radam's Role as a Priest-King
4. Shishak's Invasion and Divine Wrath
5. Judah's Location in Shishak’s Inscription
6. Linguistic Evidence of David's Name

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 106 of 106 verbatim.
- Pinned in `living-lessons-l469-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `f6846c03-c1a1-4232-b67f-fd91f339d8d1`.
- re-review: 2027-01-16
