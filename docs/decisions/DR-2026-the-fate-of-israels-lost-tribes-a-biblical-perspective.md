# DR-2026 — L476: The Fate of Israel's Lost Tribes — A Biblical Perspective

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-17
- **Scope:** `app/src/lib/living-lessons/ll476-the-fate-of-israels-lost-tribes-a-biblical-perspective.js` (L476, new, one file to a lesson); `app/src/__tests__/living-lessons-l476-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `4aad8d85-3d81-4c63-8345-0329cc7ad345` (Darrell, typed, 2026-12-06 15:17:35). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `edf0834f09120c44863f430200754ba474b82d1d11bb1c918122a3f0d51a4155`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 60 / 60 | passed | 1615697 ms |

## Impact

The teaching reaches the reader as L476 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L476.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Fate of Israel's Lost Tribes — A Biblical Perspective in 6 movements: The Word on the Dispersion and Restoration of Israel; Interpreting Ancient Texts with Discernment; The Historical Fate of the Northern Kingdom; The Southern Kingdom's Exile; The Prophecy of Restoration and Identity; The Spiritual Devolution and Loss of Knowledge. It is placed in living-lessons.

Movements, Word first:

1. The Word on the Dispersion and Restoration of Israel
2. Interpreting Ancient Texts with Discernment
3. The Historical Fate of the Northern Kingdom
4. The Southern Kingdom's Exile
5. The Prophecy of Restoration and Identity
6. The Spiritual Devolution and Loss of Knowledge

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 60 of 60 verbatim.
- Pinned in `living-lessons-l476-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `4aad8d85-3d81-4c63-8345-0329cc7ad345`.
- re-review: 2027-01-16
