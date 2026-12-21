# DR-2128 — L527: Exposing Corporate Accountability — Holding Companies to Their Promises

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-21
- **Scope:** `app/src/lib/living-lessons/ll527-exposing-corporate-accountability-holding-companies-to-their-promises.js` (L527, new, one file to a lesson); `app/src/__tests__/living-lessons-l527-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `f426edc9-f6b9-44b7-902a-36a5f107e317` (Darrell, typed, 2026-12-15 16:47:15). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `011781dee2371b8475983f62c401160db18a1550a9a7e5728b232c31fcfacc17`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 71 / 71 | passed | 1802131 ms |

## Impact

The teaching reaches the reader as L527 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L527.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Exposing Corporate Accountability — Holding Companies to Their Promises in 6 movements: The Command to Not Bear False Witness; The Need for Enforceable Promises; The Power of Collective Action; The Importance of Accountability; The Spirit of Commitment; The Power of the Ballot, Wallet, Voice, and Community. It is placed in living-lessons.

Movements, Word first:

1. The Command to Not Bear False Witness
2. The Need for Enforceable Promises
3. The Power of Collective Action
4. The Importance of Accountability
5. The Spirit of Commitment
6. The Power of the Ballot, Wallet, Voice, and Community

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 71 of 71 verbatim.
- Pinned in `living-lessons-l527-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `f426edc9-f6b9-44b7-902a-36a5f107e317`.
- re-review: 2027-01-20
