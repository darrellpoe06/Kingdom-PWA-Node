# DR-1965 — L431: The Sovereignty of Yahweh in Current Events — Understanding His Judgment and Kingdom

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll431-the-sovereignty-of-yahweh-in-current-events-understanding-his-judgment-and-kingdom.js` (L431, new, one file to a lesson); `app/src/__tests__/living-lessons-l431-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `6e2c27fb-565f-4479-804a-c9949f9e8387` (Darrell, typed, 2026-12-04 13:47:40). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `d707b3df091ab6b2b311511f626cce31d6d4a471239f6979f0555b350c355fa9`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 131 / 131 | passed | 1430842 ms |

## Impact

The teaching reaches the reader as L431 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L431.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Sovereignty of Yahweh in Current Events — Understanding His Judgment and Kingdom in 6 movements: Yahweh Judges All Nations; Yahweh Hates Those Who Sow Discord; Yahweh Establishes Kings and Deposes Them; Yahweh's Kingdom Is Not Shaken by Earthly Powers; Social Media Platforms and Personal Narratives; Economic Challenges and Rural Influencers. It is placed in living-lessons.

Movements, Word first:

1. Yahweh Judges All Nations
2. Yahweh Hates Those Who Sow Discord
3. Yahweh Establishes Kings and Deposes Them
4. Yahweh's Kingdom Is Not Shaken by Earthly Powers
5. Social Media Platforms and Personal Narratives
6. Economic Challenges and Rural Influencers

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 131 of 131 verbatim.
- Pinned in `living-lessons-l431-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `6e2c27fb-565f-4479-804a-c9949f9e8387`.
- re-review: 2027-01-15
