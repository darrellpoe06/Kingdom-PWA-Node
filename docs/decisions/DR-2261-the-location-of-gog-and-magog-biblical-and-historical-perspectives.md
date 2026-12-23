# DR-2261 — L604: The Location of Gog and Magog — Biblical and Historical Perspectives

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-23
- **Scope:** `app/src/lib/living-lessons/ll604-the-location-of-gog-and-magog-biblical-and-historical-perspectives.js` (L604, new, one file to a lesson); `app/src/__tests__/living-lessons-l604-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `fb4ce8a5-d7d3-451e-a403-421b06941513` (Darrell, typed, 2026-12-16 05:18:48). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `399688ebfa9a9914b9794a76b8defd31130c7af2beecf1998da00d3d8f320d1a`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 50 / 50 | passed | 1435305 ms |

## Impact

The teaching reaches the reader as L604 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L604.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Location of Gog and Magog — Biblical and Historical Perspectives in 3 movements: The Identity of Gog and Magog; The Historical Context of Gog and Magog; The Geographical Evidence for Gog and Magog. It is placed in living-lessons.

Movements, Word first:

1. The Identity of Gog and Magog
2. The Historical Context of Gog and Magog
3. The Geographical Evidence for Gog and Magog

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 50 of 50 verbatim.
- Pinned in `living-lessons-l604-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `fb4ce8a5-d7d3-451e-a403-421b06941513`.
- re-review: 2027-01-22
