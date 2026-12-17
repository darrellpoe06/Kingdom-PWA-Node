# DR-1960 — L426: Finding Identity and Truth in Yahweh's Word — a Liberating Revelation

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll426-finding-identity-and-truth-in-yahwehs-word-a-liberating-revelation.js` (L426, new, one file to a lesson); `app/src/__tests__/living-lessons-l426-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `62aaeeab-373d-45e9-9be1-4518996b6916` (Darrell, typed, 2026-12-01 00:17:28). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `9e5fe926a28821dd814faa90083a0c82236cdc91c96acfc06d96af162d10b7a5`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 93 / 93 | passed | 791112 ms |

## Impact

The teaching reaches the reader as L426 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L426.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Finding Identity and Truth in Yahweh's Word — a Liberating Revelation in 4 movements: The Message of Restoration by Yahweh; Government Influence on Art and Identity; The Truth Sets You Free; Exposing False Narratives. It is placed in living-lessons.

Movements, Word first:

1. The Message of Restoration by Yahweh
2. Government Influence on Art and Identity
3. The Truth Sets You Free
4. Exposing False Narratives

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 93 of 93 verbatim.
- Pinned in `living-lessons-l426-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `62aaeeab-373d-45e9-9be1-4518996b6916`.
- re-review: 2027-01-15
