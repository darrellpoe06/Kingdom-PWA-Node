# DR-1947 — L414: Yahweh's Provision and Victory — Overcoming Adversaries Through Faith

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-16
- **Scope:** `app/src/lib/living-lessons/ll414-yahwehs-provision-and-victory-overcoming-adversaries-through-faith.js` (L414, new, one file to a lesson); `app/src/__tests__/living-lessons-l414-verses.test.js` (new).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `f3ea2eb5-78c2-4502-a59e-ca343a98de87` (Darrell, typed, 2026-11-24 20:32:20). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `57c080b2167af8e51b72ce3fbeecd73c724d89159d5d1084888f45556d749ce9`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| tower-left | ollama | 103 / 103 | passed | 1398743 ms |

## Impact

The teaching reaches the reader as L414 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L414.** Shipped version: **tower-left** (primary writer tower-left passed every gate). The house's own model wrote this lesson in parts from the teaching sent in. It teaches Yahweh's Provision and Victory — Overcoming Adversaries Through Faith in 6 movements: Pursuing Enemies with Yahweh’s Strength; Acknowledging Yahweh's Goodness; Supporting Military Families; Intentional Giving to Yahweh; Partnership with Yahweh; Standing Firm in Faith. It is placed in living-lessons.

Movements, Word first:

1. Pursuing Enemies with Yahweh’s Strength
2. Acknowledging Yahweh's Goodness
3. Supporting Military Families
4. Intentional Giving to Yahweh
5. Partnership with Yahweh
6. Standing Firm in Faith

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 103 of 103 verbatim.
- Pinned in `living-lessons-l414-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `f3ea2eb5-78c2-4502-a59e-ca343a98de87`.
- re-review: 2027-01-15
