# DR-1989 — L447: The Kingdom of Yahweh and Social Justice — Part 1

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll447-the-kingdom-of-yahweh-and-social-justice-part-1.js` (L447, new, one file to a lesson); `app/src/__tests__/living-lessons-l447-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `6580f81d-ed3f-4f08-8f9a-2af3791fff1a` (Darrell, typed, 2026-12-04 23:32:29). Row `82515955-6811-4066-a78e-ff2e3adaae61` (Darrell, typed, 2026-12-05 01:03:43). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `2346e8f00ad97f174bde123ac4a2ce5a1af5487a1592d3b147301124e8a4d14c`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 214 / 214 | passed | 1702526 ms |

## Impact

The teaching reaches the reader as L447 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L447.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Kingdom of Yahweh and Social Justice — Part 1 in 6 movements: Yahweh's Call to Serve the Least; The Heart's Deceit and the Need for Knowledge; Distinguishing the Kingdom of Christ from Modern States; The Importance of True Justice; Denying Oneself and Walking in Yahweh's Way; Discerning Truth through Scripture and Evidence. It is placed in living-lessons.

Movements, Word first:

1. Yahweh's Call to Serve the Least
2. The Heart's Deceit and the Need for Knowledge
3. Distinguishing the Kingdom of Christ from Modern States
4. The Importance of True Justice
5. Denying Oneself and Walking in Yahweh's Way
6. Discerning Truth through Scripture and Evidence

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 214 of 214 verbatim.
- Pinned in `living-lessons-l447-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `6580f81d-ed3f-4f08-8f9a-2af3791fff1a`, `82515955-6811-4066-a78e-ff2e3adaae61`.
- re-review: 2027-01-15
