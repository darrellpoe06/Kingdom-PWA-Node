# DR-2279 — L608: The Deception of Infidelity

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-23
- **Scope:** `app/src/lib/living-lessons/ll608-the-deception-of-infidelity.js` (L608, new, one file to a lesson); `app/src/__tests__/living-lessons-l608-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `8ca7df55-1185-42c5-be60-87629902591c` (Darrell, typed, 2026-12-16 23:17:50). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `4698712dfaba236686de14bb299a22baf08c46689591ccfd38543e1f444ab4b2`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 72 / 72 | passed | 1368936 ms |

## Impact

The teaching reaches the reader as L608 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L608.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Deception of Infidelity in 5 movements: Actions Outside of Yahweh's Will Are Deceptive; Restitution is Required for Wrongdoing; The Importance of Renewing the Mind; Seeking Validation and Love; Consequences of Repentance. It is placed in living-lessons.

Movements, Word first:

1. Actions Outside of Yahweh's Will Are Deceptive
2. Restitution is Required for Wrongdoing
3. The Importance of Renewing the Mind
4. Seeking Validation and Love
5. Consequences of Repentance

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 72 of 72 verbatim.
- Pinned in `living-lessons-l608-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `8ca7df55-1185-42c5-be60-87629902591c`.
- re-review: 2027-01-22
