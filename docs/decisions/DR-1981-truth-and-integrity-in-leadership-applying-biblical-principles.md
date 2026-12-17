# DR-1981 — L441: Truth and Integrity in Leadership — Applying Biblical Principles

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll441-truth-and-integrity-in-leadership-applying-biblical-principles.js` (L441, new, one file to a lesson); `app/src/__tests__/living-lessons-l441-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `dbf8fae1-7255-434f-bebd-fc47dd3f2176` (Darrell, typed, 2026-12-06 01:32:40). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `c44b320c6dbee7b3757a117c2dff75271be1fccdd2e013a07a89a3620a539159`) went to 2 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 0 / 0 | no draft: staged: the lesson could not be joined; missing part(s): out | 201167 ms |
| tower-left | ollama | 65 / 65 | passed | 1448925 ms |

## Impact

The teaching reaches the reader as L441 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L441.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Truth and Integrity in Leadership — Applying Biblical Principles in 5 movements: The Importance of Truth in Leadership; Navigating Complex Relationships; Protecting Vulnerable Individuals; The Role of Transparency; Maintaining Moral Integrity. It is placed in living-lessons.

Movements, Word first:

1. The Importance of Truth in Leadership
2. Navigating Complex Relationships
3. Protecting Vulnerable Individuals
4. The Role of Transparency
5. Maintaining Moral Integrity

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 65 of 65 verbatim.
- Pinned in `living-lessons-l441-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `dbf8fae1-7255-434f-bebd-fc47dd3f2176`.
- re-review: 2027-01-15
