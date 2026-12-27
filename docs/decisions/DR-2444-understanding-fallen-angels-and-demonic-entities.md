# DR-2444 — L677: Understanding Fallen Angels and Demonic Entities

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-27
- **Scope:** `app/src/lib/living-lessons/ll677-understanding-fallen-angels-and-demonic-entities.js` (L677, new, one file to a lesson); `app/src/__tests__/living-lessons-l677-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `901a8ead-1a16-4e60-93bb-13dd8436d571` (Darrell, typed, 2026-12-27 05:20:08). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `c0d38a8d12f53528e36f2cf3eb3e073a0d9d985daae1698608da3ef8e1690d27`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 99 / 99 | passed | 1914035 ms |

## Impact

The teaching reaches the reader as L677 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L677.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Understanding Fallen Angels and Demonic Entities in 6 movements: Biblical Knowledge and Fallen Angels; The Impact of Spiritual Meetings; Current Spiritual Trends; Protecting Children from Spiritual Harm; Caution with Apps and Media; Understanding the Supernatural Hierarchy. It is placed in living-lessons.

Movements, Word first:

1. Biblical Knowledge and Fallen Angels
2. The Impact of Spiritual Meetings
3. Current Spiritual Trends
4. Protecting Children from Spiritual Harm
5. Caution with Apps and Media
6. Understanding the Supernatural Hierarchy

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 99 of 99 verbatim.
- Pinned in `living-lessons-l677-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `901a8ead-1a16-4e60-93bb-13dd8436d571`.
- re-review: 2027-01-26
