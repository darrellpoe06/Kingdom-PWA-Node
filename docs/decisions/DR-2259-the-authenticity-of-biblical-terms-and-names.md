# DR-2259 — L602: The Authenticity of Biblical Terms and Names

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-23
- **Scope:** `app/src/lib/living-lessons/ll602-the-authenticity-of-biblical-terms-and-names.js` (L602, new, one file to a lesson); `app/src/__tests__/living-lessons-l602-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `5952652d-5753-4e31-a2d2-11de75394928` (Darrell, typed, 2026-12-16 04:18:04). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `542e1d2e2d36c753d7a9b4c6c99e96a3606d18e40fa619cac2617248fd9a1c38`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 52 / 52 | passed | 1231867 ms |

## Impact

The teaching reaches the reader as L602 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L602.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Authenticity of Biblical Terms and Names in 3 movements: The True Meaning of Biblical Terms; The Name of Jesus; True Worship and Identity. It is placed in living-lessons.

Movements, Word first:

1. The True Meaning of Biblical Terms
2. The Name of Jesus
3. True Worship and Identity

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 52 of 52 verbatim.
- Pinned in `living-lessons-l602-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `5952652d-5753-4e31-a2d2-11de75394928`.
- re-review: 2027-01-22
