# DR-2017 — L470: The Weight of Israel's Actions in Gaza — A Biblical Perspective

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-17
- **Scope:** `app/src/lib/living-lessons/ll470-the-weight-of-israels-actions-in-gaza-a-biblical-perspective.js` (L470, new, one file to a lesson); `app/src/__tests__/living-lessons-l470-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `ecb92b1e-90d2-443f-af31-1fc369a920f5` (Darrell, typed, 2026-12-07 08:02:35). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `d4a3a5ea955bb4302ec3a15572b1203641467a2999a7577b73ad4952db8f8861`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 87 / 87 | passed | 1490413 ms |

## Impact

The teaching reaches the reader as L470 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L470.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Weight of Israel's Actions in Gaza — A Biblical Perspective in 6 movements: Defining Genocide According to the Convention; Protests and Criticism at Ben Gurion University; Destruction and Ethical Concerns in Gaza; Identity Crisis Among Jewish Communities; Holocaust Memory and Violence Justification; Academic Intimidation and Freedom. It is placed in living-lessons.

Movements, Word first:

1. Defining Genocide According to the Convention
2. Protests and Criticism at Ben Gurion University
3. Destruction and Ethical Concerns in Gaza
4. Identity Crisis Among Jewish Communities
5. Holocaust Memory and Violence Justification
6. Academic Intimidation and Freedom

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 87 of 87 verbatim.
- Pinned in `living-lessons-l470-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `ecb92b1e-90d2-443f-af31-1fc369a920f5`.
- re-review: 2027-01-16
