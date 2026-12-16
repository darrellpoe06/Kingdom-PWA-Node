# DR-1971 — L434: Engaging with Diverse Perspectives — Standing on Truth

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll434-engaging-with-diverse-perspectives-standing-on-truth.js` (L434, new, one file to a lesson); `app/src/__tests__/living-lessons-l434-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `c5fc2e13-4f64-4683-a285-2953b8cf7928` (Darrell, typed, 2026-12-04 14:32:28). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `2da04909886ca54c29a3371168fb21abef043b04ea115e3e76f20c911b68216c`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 201 / 201 | passed | 1308220 ms |

## Impact

The teaching reaches the reader as L434 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L434.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Engaging with Diverse Perspectives — Standing on Truth in 6 movements: Seeking Wisdom and Understanding; Choosing Speakers Wisely; Engaging in Constructive Dialogue; Wisdom in Interactions with Law Enforcement; Addressing Controversial Issues Openly; Operating with Wisdom and Obedience. It is placed in living-lessons.

Movements, Word first:

1. Seeking Wisdom and Understanding
2. Choosing Speakers Wisely
3. Engaging in Constructive Dialogue
4. Wisdom in Interactions with Law Enforcement
5. Addressing Controversial Issues Openly
6. Operating with Wisdom and Obedience

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 201 of 201 verbatim.
- Pinned in `living-lessons-l434-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `c5fc2e13-4f64-4683-a285-2953b8cf7928`.
- re-review: 2027-01-15
