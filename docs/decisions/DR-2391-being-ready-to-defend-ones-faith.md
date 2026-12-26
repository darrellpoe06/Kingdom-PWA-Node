# DR-2391 — L655: Being Ready to Defend One's Faith

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-25
- **Scope:** `app/src/lib/living-lessons/ll655-being-ready-to-defend-ones-faith.js` (L655, new, one file to a lesson); `app/src/__tests__/living-lessons-l655-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `f00752d7-4848-402f-acea-ee45dd43d312` (Darrell, typed, 2026-12-08 18:17:59). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `f5c16c148bed94638bfd15ab4ed01bd8516c187aa2b38204748eee006dccaabd`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 98 / 98 | passed | 1888271 ms |

## Impact

The teaching reaches the reader as L655 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L655.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Being Ready to Defend One's Faith in 6 movements: Being Prepared to Defend One's Faith; Understanding the Implications of the Phrase; Historical Context of Legal Codes; Misinterpretation of Galatians 3:28; Educating About Historical Context; Cultural Practices and Christianity. It is placed in living-lessons.

Movements, Word first:

1. Being Prepared to Defend One's Faith
2. Understanding the Implications of the Phrase
3. Historical Context of Legal Codes
4. Misinterpretation of Galatians 3:28
5. Educating About Historical Context
6. Cultural Practices and Christianity

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 98 of 98 verbatim.
- Pinned in `living-lessons-l655-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `f00752d7-4848-402f-acea-ee45dd43d312`.
- re-review: 2027-01-24
