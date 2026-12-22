# DR-2194 — L556: The Evidence for Jesus — Jeremiah Johnston's Claims Weighed by the Word

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-22
- **Scope:** `app/src/lib/living-lessons/ll556-the-evidence-for-jesus-jeremiah-johnstons-claims-weighed-by-the-word.js` (L556, new, one file to a lesson); `app/src/__tests__/living-lessons-l556-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `55040b98-1a6b-4723-88ac-fc48ea8709de` (Darrell, typed, 2026-12-15 18:17:08). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `e28f620daf5f8581922af252e7d08f527681a1b0ace9c98b71d45ed46ce7de7c`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 93 / 93 | passed | 2005736 ms |

## Impact

The teaching reaches the reader as L556 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L556.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Evidence for Jesus — Jeremiah Johnston's Claims Weighed by the Word in 6 movements: Jeremiah Johnston's Claims About Jesus; The Importance of Evidence in Faith; Prophecies and the Fulfillment of Isaiah; Historical Evidence for the Bible; Credibility of the Gospels; Probability and Prophecies. It is placed in living-lessons.

Movements, Word first:

1. Jeremiah Johnston's Claims About Jesus
2. The Importance of Evidence in Faith
3. Prophecies and the Fulfillment of Isaiah
4. Historical Evidence for the Bible
5. Credibility of the Gospels
6. Probability and Prophecies

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 93 of 93 verbatim.
- Pinned in `living-lessons-l556-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `55040b98-1a6b-4723-88ac-fc48ea8709de`.
- re-review: 2027-01-21
