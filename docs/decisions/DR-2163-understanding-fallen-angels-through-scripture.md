# DR-2163 — L545: Understanding Fallen Angels Through Scripture

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-22
- **Scope:** `app/src/lib/living-lessons/ll545-understanding-fallen-angels-through-scripture.js` (L545, new, one file to a lesson); `app/src/__tests__/living-lessons-l545-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `510427f9-86ba-459d-8b17-0a92bb973ee3` (Darrell, typed, 2026-12-15 17:47:21). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `24434be3a4261184fe4cb76f0731fede6783ca4d5465d29e128d6ccc969c900a`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 56 / 56 | passed | 1836695 ms |

## Impact

The teaching reaches the reader as L545 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L545.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Understanding Fallen Angels Through Scripture in 5 movements: The Serpent as a Symbol of satan; The War in Heaven; Jesus' Triumph Over Principalities and Powers; Overcoming the Accuser; The Saints' Victory. It is placed in living-lessons.

Movements, Word first:

1. The Serpent as a Symbol of satan
2. The War in Heaven
3. Jesus' Triumph Over Principalities and Powers
4. Overcoming the Accuser
5. The Saints' Victory

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 56 of 56 verbatim.
- Pinned in `living-lessons-l545-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `510427f9-86ba-459d-8b17-0a92bb973ee3`.
- re-review: 2027-01-21
