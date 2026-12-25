# DR-2347 — L622: The Authenticity of the Nazarene Tradition

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-24
- **Scope:** `app/src/lib/living-lessons/ll622-the-authenticity-of-the-nazarene-tradition.js` (L622, new, one file to a lesson); `app/src/__tests__/living-lessons-l622-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `0e80376f-1ac7-4b7c-b70c-3d82d435689f` (Darrell, typed, 2026-12-07 06:47:33). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `33b6cbdf44f94973be8bacb8705653202ae52483d93ca897e50dd50d478bbbc3`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-right | ollama | 60 / 60 | passed | 1729150 ms |

## Impact

The teaching reaches the reader as L622 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L622.** Shipped version: **tower-right** (primary tower-left did not pass; best-gated passing version is tower-right). The house's own model wrote this lesson in parts from the teaching sent in. It teaches The Authenticity of the Nazarene Tradition in 6 movements: Modern Christianity and Gnosticism; The Importance of Investigating Origins; Lack of Evidence for Peter in Rome; Yahweh's Questioning of Man-Made Traditions; Critique of Irenaeus's Claims; Skepticism towards Apostolic Succession. It is placed in living-lessons.

Movements, Word first:

1. Modern Christianity and Gnosticism
2. The Importance of Investigating Origins
3. Lack of Evidence for Peter in Rome
4. Yahweh's Questioning of Man-Made Traditions
5. Critique of Irenaeus's Claims
6. Skepticism towards Apostolic Succession

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 60 of 60 verbatim.
- Pinned in `living-lessons-l622-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `0e80376f-1ac7-4b7c-b70c-3d82d435689f`.
- re-review: 2027-01-23
