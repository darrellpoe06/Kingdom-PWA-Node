# DR-2224 — L573: Addressing Church Issues with Biblical Integrity

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-23
- **Scope:** `app/src/lib/living-lessons/ll573-addressing-church-issues-with-biblical-integrity.js` (L573, new, one file to a lesson); `app/src/__tests__/living-lessons-l573-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `c06c91e9-fdf3-41b8-af34-a66af6595dc2` (Darrell, typed, 2026-12-16 01:35:47). Row `8f9b0cc8-a837-41e5-96be-6126f2e88893` (Darrell, typed, 2026-12-16 01:38:51). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `1756584399af7d7ef7905efb0439c2ede8fe1fc956e23e48ee7e9a5fcb5889d2`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 91 / 91 | passed | 2004448 ms |

## Impact

The teaching reaches the reader as L573 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L573.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Addressing Church Issues with Biblical Integrity in 6 movements: Correcting Wrongdoings; Church's Image and Responsibility; Drawing Near to Yahweh; Self-Reflection and Improvement; Correct Representation of Christ; Humility and Faith in Ministry. It is placed in living-lessons.

Movements, Word first:

1. Correcting Wrongdoings
2. Church's Image and Responsibility
3. Drawing Near to Yahweh
4. Self-Reflection and Improvement
5. Correct Representation of Christ
6. Humility and Faith in Ministry

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 91 of 91 verbatim.
- Pinned in `living-lessons-l573-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `c06c91e9-fdf3-41b8-af34-a66af6595dc2`, `8f9b0cc8-a837-41e5-96be-6126f2e88893`.
- re-review: 2027-01-22
