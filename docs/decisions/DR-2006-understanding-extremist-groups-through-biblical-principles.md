# DR-2006 — L460: Understanding Extremist Groups Through Biblical Principles

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll460-understanding-extremist-groups-through-biblical-principles.js` (L460, new, one file to a lesson); `app/src/__tests__/living-lessons-l460-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `c4a36aa4-4504-40e3-af14-6f5f34c27d75` (Darrell, typed, 2026-12-06 22:47:32). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `544e2077dff48b8f2090cc8a8738e895163a7b40b09387212eb9635a70ea31ff`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 126 / 126 | passed | 1723692 ms |

## Impact

The teaching reaches the reader as L460 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L460.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Understanding Extremist Groups Through Biblical Principles in 3 movements: Researching Extremist Groups; Navigating Ideological Differences; Maintaining Integrity and Safety. It is placed in living-lessons.

Movements, Word first:

1. Researching Extremist Groups
2. Navigating Ideological Differences
3. Maintaining Integrity and Safety

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 126 of 126 verbatim.
- Pinned in `living-lessons-l460-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `c4a36aa4-4504-40e3-af14-6f5f34c27d75`.
- re-review: 2027-01-15
