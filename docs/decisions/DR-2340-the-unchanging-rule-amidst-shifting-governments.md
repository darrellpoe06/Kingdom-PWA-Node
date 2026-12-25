# DR-2340 — L621: The Unchanging Rule Amidst Shifting Governments

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-24
- **Scope:** `app/src/lib/living-lessons/ll621-the-unchanging-rule-amidst-shifting-governments.js` (L621, new, one file to a lesson); `app/src/__tests__/living-lessons-l621-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `0b741281-481f-4c35-a4ec-e1608f12faea` (Darrell, typed, 2026-12-17 01:48:02). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `5e776462420a5b937a9595f650d159a8174be16b6bdbca00ee870d47c1e739e1`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 58 / 58 | passed | 1913787 ms |

## Impact

The teaching reaches the reader as L621 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L621.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Unchanging Rule Amidst Shifting Governments in 6 movements: The Unchanging Rule; The Triune Yahweh; Jesus' Fulfillment; Yahweh's Purpose for Israel; Blinding Traditions; Conditional Favor. It is placed in living-lessons.

Movements, Word first:

1. The Unchanging Rule
2. The Triune Yahweh
3. Jesus' Fulfillment
4. Yahweh's Purpose for Israel
5. Blinding Traditions
6. Conditional Favor

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 58 of 58 verbatim.
- Pinned in `living-lessons-l621-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `0b741281-481f-4c35-a4ec-e1608f12faea`.
- re-review: 2027-01-23
