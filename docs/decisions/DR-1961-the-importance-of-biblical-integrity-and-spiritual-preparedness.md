# DR-1961 — L427: The Importance of Biblical Integrity and Spiritual Preparedness

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll427-the-importance-of-biblical-integrity-and-spiritual-preparedness.js` (L427, new, one file to a lesson); `app/src/__tests__/living-lessons-l427-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `0a154fb3-d837-4421-b888-7449188a912c` (Darrell, typed, 2026-12-01 00:02:36). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `d13f6eec7df06f226d69bcc8da278b6953fa5e2ddc67a7cafffd40409fe20587`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 90 / 90 | passed | 1510808 ms |

## Impact

The teaching reaches the reader as L427 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L427.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Importance of Biblical Integrity and Spiritual Preparedness in 4 movements: Avoiding Unbiblical Alliances; The Need for Spiritual Resurrection; Humbling Ourselves Before Yahweh; Evaluating Leadership Through Scripture. It is placed in living-lessons.

Movements, Word first:

1. Avoiding Unbiblical Alliances
2. The Need for Spiritual Resurrection
3. Humbling Ourselves Before Yahweh
4. Evaluating Leadership Through Scripture

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 90 of 90 verbatim.
- Pinned in `living-lessons-l427-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `0a154fb3-d837-4421-b888-7449188a912c`.
- re-review: 2027-01-15
