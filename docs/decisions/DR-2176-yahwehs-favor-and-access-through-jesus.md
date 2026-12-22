# DR-2176 — L552: Yahweh's Favor and Access Through Jesus

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-22
- **Scope:** `app/src/lib/living-lessons/ll552-yahwehs-favor-and-access-through-jesus.js` (L552, new, one file to a lesson); `app/src/__tests__/living-lessons-l552-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `c45d41ee-00ae-447b-bb10-4e3a28fc86a7` (Darrell, typed, 2026-12-15 18:03:11). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `d8a8fea8c77fafd21a56158de8d804da1c16ae281b451b598b2d910dbc34190e`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 70 / 70 | passed | 1936603 ms |

## Impact

The teaching reaches the reader as L552 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L552.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Yahweh's Favor and Access Through Jesus in 6 movements: Yahweh Sees Us Positively; Praise Yahweh for Deliverance and Provision; Encouragement and Announcements; The Importance of Giving; Young People Can Lead for Yahweh; Standing Alone for Yahweh. It is placed in living-lessons.

Movements, Word first:

1. Yahweh Sees Us Positively
2. Praise Yahweh for Deliverance and Provision
3. Encouragement and Announcements
4. The Importance of Giving
5. Young People Can Lead for Yahweh
6. Standing Alone for Yahweh

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 70 of 70 verbatim.
- Pinned in `living-lessons-l552-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `c45d41ee-00ae-447b-bb10-4e3a28fc86a7`.
- re-review: 2027-01-21
