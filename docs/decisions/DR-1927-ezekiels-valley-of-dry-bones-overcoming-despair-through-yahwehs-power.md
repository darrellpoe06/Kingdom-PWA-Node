# DR-1927 — L408: Ezekiel's Valley of Dry Bones — Overcoming Despair Through Yahweh’s Power

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-15
- **Scope:** `app/src/lib/living-lessons/ll408-ezekiels-valley-of-dry-bones-overcoming-despair-through-yahwehs-power.js` (L408, new, one file to a lesson); `app/src/__tests__/living-lessons-l408-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `82b63cfc-3fcc-4469-8744-a2649b86abe3` (Darrell, typed, 2026-11-24 20:17:28). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `5f1e053f45e0db8ad358be889593825781bdd4790b2efc5f1f0669d36e73db98`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 77 / 77 | passed | 1450502 ms |

## Impact

The teaching reaches the reader as L408 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L408.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Ezekiel's Valley of Dry Bones — Overcoming Despair Through Yahweh’s Power in 6 movements: Yahweh Leads into Difficult Places for Growth; Trials as Opportunities for Spiritual Maturity; Engaging with Difficult Situations; Prophetic Call to Communicate Hope; The Church's Mandate to Preach the Gospel; Consistent Outreach Efforts Yield Long-Term Impact. It is placed in living-lessons.

Movements, Word first:

1. Yahweh Leads into Difficult Places for Growth
2. Trials as Opportunities for Spiritual Maturity
3. Engaging with Difficult Situations
4. Prophetic Call to Communicate Hope
5. The Church's Mandate to Preach the Gospel
6. Consistent Outreach Efforts Yield Long-Term Impact

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 77 of 77 verbatim.
- Pinned in `living-lessons-l408-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `82b63cfc-3fcc-4469-8744-a2649b86abe3`.
- re-review: 2027-01-14
