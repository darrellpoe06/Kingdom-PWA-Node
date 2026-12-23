# DR-2257 — L600: The Ethiopian Bible's Perspective on the Rapture

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-23
- **Scope:** `app/src/lib/living-lessons/ll600-the-ethiopian-bibles-perspective-on-the-rapture.js` (L600, new, one file to a lesson); `app/src/__tests__/living-lessons-l600-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `91431672-4352-4af4-b46d-5f4ed7daad68` (Darrell, typed, 2026-12-16 02:18:58). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `5a66a991776c1f7d09d3dbc3dce02ba2fe2094ebb75701df007ebbd109c78c72`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 51 / 51 | passed | 1265901 ms |

## Impact

The teaching reaches the reader as L600 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L600.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Ethiopian Bible's Perspective on the Rapture in 3 movements: The Ethiopian Bible's Unique Understanding of the Rapture; Enoch's Account of the Rapture; The Resurrection and Judgment. It is placed in living-lessons.

Movements, Word first:

1. The Ethiopian Bible's Unique Understanding of the Rapture
2. Enoch's Account of the Rapture
3. The Resurrection and Judgment

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 51 of 51 verbatim.
- Pinned in `living-lessons-l600-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `91431672-4352-4af4-b46d-5f4ed7daad68`.
- re-review: 2027-01-22
