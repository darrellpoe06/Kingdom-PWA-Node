# DR-2011 — L464: Uncovering Forgotten Truths About Early Black Populations in Eurasia

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll464-uncovering-forgotten-truths-about-early-black-populations-in-eurasia.js` (L464, new, one file to a lesson); `app/src/__tests__/living-lessons-l464-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `43a4bb2f-22e6-48e3-a4e3-8cfa0050387c` (Darrell, typed, 2026-12-07 01:47:40). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `a3621b6a621ebbed9623f100eb4d9f228fcc1988cb3b193d9aebb42e7f45af3a`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 93 / 93 | passed | 1277481 ms |

## Impact

The teaching reaches the reader as L464 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L464.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Uncovering Forgotten Truths About Early Black Populations in Eurasia in 6 movements: Seeking the Truth Amid Historical Omissions; St. Maurice and Historical Black Kings; Early Black Migrants and Their Impact; The Legacy of Abcasia; Challenging Eurocentric Narratives; Complex History of Slavery. It is placed in living-lessons.

Movements, Word first:

1. Seeking the Truth Amid Historical Omissions
2. St. Maurice and Historical Black Kings
3. Early Black Migrants and Their Impact
4. The Legacy of Abcasia
5. Challenging Eurocentric Narratives
6. Complex History of Slavery

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 93 of 93 verbatim.
- Pinned in `living-lessons-l464-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `43a4bb2f-22e6-48e3-a4e3-8cfa0050387c`.
- re-review: 2027-01-15
