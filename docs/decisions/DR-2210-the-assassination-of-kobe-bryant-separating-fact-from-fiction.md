# DR-2210 — L565: The Assassination of Kobe Bryant — Separating Fact from Fiction

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-22
- **Scope:** `app/src/lib/living-lessons/ll565-the-assassination-of-kobe-bryant-separating-fact-from-fiction.js` (L565, new, one file to a lesson); `app/src/__tests__/living-lessons-l565-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `0fac0cb5-f7fd-497e-8fdb-6356a29bed16` (Darrell, typed, 2026-12-15 19:02:12). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `3566fa98ab85b7487ced42acaddac8e6553c91112b79beced0ef00f551d1c71b`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 77 / 77 | passed | 2019933 ms |

## Impact

The teaching reaches the reader as L565 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L565.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Assassination of Kobe Bryant — Separating Fact from Fiction in 6 movements: The Word Does Not Support Conspiracy Theories; The Word Reveals the True Nature of Power and Control; The Word Exposes False Religions and Secret Societies; The Word Defines True Christianity; The Word Addresses Manipulation of Religious and Historical Narratives; The Word Teaches About the True Identity of Christ. It is placed in living-lessons.

Movements, Word first:

1. The Word Does Not Support Conspiracy Theories
2. The Word Reveals the True Nature of Power and Control
3. The Word Exposes False Religions and Secret Societies
4. The Word Defines True Christianity
5. The Word Addresses Manipulation of Religious and Historical Narratives
6. The Word Teaches About the True Identity of Christ

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 77 of 77 verbatim.
- Pinned in `living-lessons-l565-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `0fac0cb5-f7fd-497e-8fdb-6356a29bed16`.
- re-review: 2027-01-21
