# DR-2245 — L592: Yahweh's Judgment and Vengeance

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-23
- **Scope:** `app/src/lib/living-lessons/ll592-yahwehs-judgment-and-vengeance.js` (L592, new, one file to a lesson); `app/src/__tests__/living-lessons-l592-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `80fea0b6-9f73-44d6-a56d-0c60cb93a694` (Darrell, typed, 2026-12-16 01:57:27). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `c196db86aafdc202e3554e98756cfcb29470975d2a8e6677aa7a563352c44924`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 58 / 58 | passed | 1368773 ms |

## Impact

The teaching reaches the reader as L592 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L592.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Yahweh's Judgment and Vengeance in 5 movements: Yahweh Is the Judge of All the Earth; Consequences for Treacherous Intent; The Penalty for Murder; Cooperation Between State and Federal Authorities; Legal Challenges for Federal Agents. It is placed in living-lessons.

Movements, Word first:

1. Yahweh Is the Judge of All the Earth
2. Consequences for Treacherous Intent
3. The Penalty for Murder
4. Cooperation Between State and Federal Authorities
5. Legal Challenges for Federal Agents

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 58 of 58 verbatim.
- Pinned in `living-lessons-l592-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `80fea0b6-9f73-44d6-a56d-0c60cb93a694`.
- re-review: 2027-01-22
