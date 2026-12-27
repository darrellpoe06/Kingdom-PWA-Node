# DR-2434 — L670: The Septuagint vs Masoretic Text — Understanding Biblical Chronology

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-27
- **Scope:** `app/src/lib/living-lessons/ll670-the-septuagint-vs-masoretic-text-understanding-biblical-chronology.js` (L670, new, one file to a lesson); `app/src/__tests__/living-lessons-l670-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `dc2d38c3-6921-4cf1-bfb2-ef856da649a7` (Darrell, typed, 2026-12-25 18:33:56). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `c1799cb7393a503a858a6c47c464b8a5ca11b313f4a43c7d34e740a098165dea`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 55 / 55 | passed | 2096399 ms |

## Impact

The teaching reaches the reader as L670 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L670.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Septuagint vs Masoretic Text — Understanding Biblical Chronology in 6 movements: The Septuagint Preserves the True Chronology; Interpreting Genesis 5 and 11; Young Earth Creationist Views; Syntax and Genealogies; Internal Biblical Evidence; Spiritual and Historical Crisis. It is placed in living-lessons.

Movements, Word first:

1. The Septuagint Preserves the True Chronology
2. Interpreting Genesis 5 and 11
3. Young Earth Creationist Views
4. Syntax and Genealogies
5. Internal Biblical Evidence
6. Spiritual and Historical Crisis

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 55 of 55 verbatim.
- Pinned in `living-lessons-l670-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `dc2d38c3-6921-4cf1-bfb2-ef856da649a7`.
- re-review: 2027-01-26
