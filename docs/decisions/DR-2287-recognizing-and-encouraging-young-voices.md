# DR-2287 — L610: Recognizing and Encouraging Young Voices

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-24
- **Scope:** `app/src/lib/living-lessons/ll610-recognizing-and-encouraging-young-voices.js` (L610, new, one file to a lesson); `app/src/__tests__/living-lessons-l610-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `3eeb4a08-e44f-4719-95fe-e8a1a5823e4d` (Darrell, typed, 2026-12-17 00:02:52). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `e4a82cd7077cd96978080248a69d65f23b8fadfbb28d790431c7a268e9d51939`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 60 / 60 | passed | 1631214 ms |

## Impact

The teaching reaches the reader as L610 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L610.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Recognizing and Encouraging Young Voices in 6 movements: Children Can Speak Prophecy; Responsibility and Opportunities; The Importance of Divine Support; Doing What is Right; Overcoming Family History; Healing and Restoration. It is placed in living-lessons.

Movements, Word first:

1. Children Can Speak Prophecy
2. Responsibility and Opportunities
3. The Importance of Divine Support
4. Doing What is Right
5. Overcoming Family History
6. Healing and Restoration

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 60 of 60 verbatim.
- Pinned in `living-lessons-l610-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `3eeb4a08-e44f-4719-95fe-e8a1a5823e4d`.
- re-review: 2027-01-23
