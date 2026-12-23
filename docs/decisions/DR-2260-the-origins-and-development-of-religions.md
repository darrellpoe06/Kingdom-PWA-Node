# DR-2260 — L603: The Origins and Development of Religions

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-23
- **Scope:** `app/src/lib/living-lessons/ll603-the-origins-and-development-of-religions.js` (L603, new, one file to a lesson); `app/src/__tests__/living-lessons-l603-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `7cf61715-41a3-4cde-a28f-be962ccd969c` (Darrell, typed, 2026-12-16 04:48:41). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `2f5d62476668b879c21ce8a53009a14c1df7201954227a26cda718f44a9a6fdd`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 118 / 118 | passed | 1859768 ms |

## Impact

The teaching reaches the reader as L603 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L603.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Origins and Development of Religions in 6 movements: The Beginnings of Religious Belief; Göbekli Tepe: The World's First Temple?; The Spread of Religious Beliefs; The Importance of Ancestral Worship; The Development of Judaism; The Teachings of Buddha. It is placed in living-lessons.

Movements, Word first:

1. The Beginnings of Religious Belief
2. Göbekli Tepe: The World's First Temple?
3. The Spread of Religious Beliefs
4. The Importance of Ancestral Worship
5. The Development of Judaism
6. The Teachings of Buddha

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 118 of 118 verbatim.
- Pinned in `living-lessons-l603-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `7cf61715-41a3-4cde-a28f-be962ccd969c`.
- re-review: 2027-01-22
