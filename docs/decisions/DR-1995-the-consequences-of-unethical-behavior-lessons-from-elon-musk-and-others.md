# DR-1995 — L451: The Consequences of Unethical Behavior — Lessons from Elon Musk and Others

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll451-the-consequences-of-unethical-behavior-lessons-from-elon-musk-and-others.js` (L451, new, one file to a lesson); `app/src/__tests__/living-lessons-l451-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `7fca7661-63da-4d02-8bd1-1bfd6bdb6788` (Darrell, typed, 2026-12-06 01:47:35). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `89189444ee36472edff2da56dd28a6fcf54d23d833ab5898506e752389737784`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 87 / 87 | passed | 1807851 ms |

## Impact

The teaching reaches the reader as L451 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L451.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Consequences of Unethical Behavior — Lessons from Elon Musk and Others in 5 movements: The Consequences of Unethical Behavior; The Importance of Accountability and Ethical Leadership; Darrell's Concerns and Interactions with Elon Musk; Sam Harris' Criticism of Elon Musk's Behavior; The Impact of Influential Figures Spreading Disinformation. It is placed in living-lessons.

Movements, Word first:

1. The Consequences of Unethical Behavior
2. The Importance of Accountability and Ethical Leadership
3. Darrell's Concerns and Interactions with Elon Musk
4. Sam Harris' Criticism of Elon Musk's Behavior
5. The Impact of Influential Figures Spreading Disinformation

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 87 of 87 verbatim.
- Pinned in `living-lessons-l451-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `7fca7661-63da-4d02-8bd1-1bfd6bdb6788`.
- re-review: 2027-01-15
