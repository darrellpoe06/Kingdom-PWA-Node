# DR-2256 — L599: The Importance of Informed Consent in Medical Care

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-23
- **Scope:** `app/src/lib/living-lessons/ll599-the-importance-of-informed-consent-in-medical-care.js` (L599, new, one file to a lesson); `app/src/__tests__/living-lessons-l599-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `0e221ea6-6062-47a8-bbeb-6c5b6baefaaf` (Darrell, typed, 2026-12-16 02:20:28). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `85249caa043d896f5d03ea5c35788364afd4629b065c7f77ff47376e93cfc8f1`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 91 / 91 | passed | 1763958 ms |

## Impact

The teaching reaches the reader as L599 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L599.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Importance of Informed Consent in Medical Care in 6 movements: Informed Consent is a Biblical Principle; Medical Ethics and Patient Rights; Addressing Historical Injustices; Promoting Transparency and Trust; Community-Based Oversight; Restoration and Reparations. It is placed in living-lessons.

Movements, Word first:

1. Informed Consent is a Biblical Principle
2. Medical Ethics and Patient Rights
3. Addressing Historical Injustices
4. Promoting Transparency and Trust
5. Community-Based Oversight
6. Restoration and Reparations

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 91 of 91 verbatim.
- Pinned in `living-lessons-l599-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `0e221ea6-6062-47a8-bbeb-6c5b6baefaaf`.
- re-review: 2027-01-22
