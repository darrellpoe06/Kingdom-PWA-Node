# DR-2204 — L561: Why Keeping The Law Is Wrong — A Scriptural Response

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-22
- **Scope:** `app/src/lib/living-lessons/ll561-why-keeping-the-law-is-wrong-a-scriptural-response.js` (L561, new, one file to a lesson); `app/src/__tests__/living-lessons-l561-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `72c04ea7-7220-42d9-83f9-2b85a31374bc` (Darrell, typed, 2026-12-15 18:32:19). Row `b43f3383-e501-47bd-9edf-1407967e36e2` (Darrell, typed, 2026-12-15 18:47:18). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `fdf3a0b1a6c3d9b7017fb3e5692033abba27cab98c20d955997835092faa210d`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 53 / 53 | passed | 2023349 ms |

## Impact

The teaching reaches the reader as L561 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L561.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Why Keeping The Law Is Wrong — A Scriptural Response in 6 movements: Believers Are Not Under the Law as a Tutor; The Law Has Become Obsolete; Following Yahweh's Commands Does Not Mean Following the Law; The Law Is Written on the Hearts of Believers; Being Under Grace Does Not Mean There Was No Grace Before; Early Church Did Not Give New Believers the Law to Follow. It is placed in living-lessons.

Movements, Word first:

1. Believers Are Not Under the Law as a Tutor
2. The Law Has Become Obsolete
3. Following Yahweh's Commands Does Not Mean Following the Law
4. The Law Is Written on the Hearts of Believers
5. Being Under Grace Does Not Mean There Was No Grace Before
6. Early Church Did Not Give New Believers the Law to Follow

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 53 of 53 verbatim.
- Pinned in `living-lessons-l561-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `72c04ea7-7220-42d9-83f9-2b85a31374bc`, `b43f3383-e501-47bd-9edf-1407967e36e2`.
- re-review: 2027-01-21
