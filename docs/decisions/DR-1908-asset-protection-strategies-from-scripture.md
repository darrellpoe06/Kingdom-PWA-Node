# DR-1908 — L308: Asset Protection — Strategies from Scripture

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-15
- **Scope:** `app/src/lib/living-lessons-class.js` (L308, `ll308-asset-protection-strategies-from-scripture`); `app/src/lib/living-lessons-dates.js`; `app/src/__tests__/living-lessons-l308-verses.test.js` (new); the counts a new lesson moves (`learn-crosslist.test.js` and the six baselines).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `84f74456-d0eb-4fc8-ac58-b4d70ef3ba33` (Darrell, typed, 2026-11-19 21:02:21). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `4eef45928a6d06ec6df99224364580a1a335b25fbac94a4315d97722faba864c`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 100 / 100 | passed | 1695202 ms |

## Impact

The teaching reaches the reader as L308 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L308.** Shipped version: **tower-left** (primary gemini did not pass; best-gated passing version is tower-left). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Asset Protection — Strategies from Scripture in 5 movements: Strategies for Wealth Preservation; Revocable vs. Irrevocable Trusts; Legal Structures for Privacy and Protection; Holistic Planning for Wealth Management; State-Specific Legal Advantages. It is placed in living-lessons.

Movements, Word first:

1. Strategies for Wealth Preservation
2. Revocable vs. Irrevocable Trusts
3. Legal Structures for Privacy and Protection
4. Holistic Planning for Wealth Management
5. State-Specific Legal Advantages

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 100 of 100 verbatim.
- Pinned in `living-lessons-l308-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `84f74456-d0eb-4fc8-ac58-b4d70ef3ba33`.
- re-review: 2027-01-14
