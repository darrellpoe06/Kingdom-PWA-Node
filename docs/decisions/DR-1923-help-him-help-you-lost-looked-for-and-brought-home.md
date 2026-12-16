# DR-1923 — L409: Help Him Help You — Lost, Looked For, and Brought Home

- **Status:** accepted
- **Tier:** B
- **Type:** word
- **Date:** 2026-12-15
- **Scope:** `app/src/lib/living-lessons-class.js` (L409, `ll409-help-him-help-you-lost-looked-for-and-brought-home`); `app/src/lib/living-lessons-dates.js`; `app/src/__tests__/living-lessons-l409-verses.test.js` (new); the counts a new lesson moves (`learn-crosslist.test.js` and the six baselines).
- **Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, SPOKEN-TEACHINGS-ARE-BUILD-INPUT, DECISION-RECORDS
- **Grounds:** DR-0669 (the NAS lesson builder), DR-0610 (one teaching, one lesson), DR-0611 (spoken lessons), DR-0076 (every verse verbatim, proven-to-catch).

## Context

On the day it was sent, the teaching reached the NAS lesson builder the moment its words were written. Row `81889981-29ae-42ab-b807-90693a94bc38` (Darrell, typed, 2026-11-24 21:02:23). The rows are one teaching (DR-0610).

## What was measured

The same prompt (sha256 `bdef1b8297115de54019cf63c0b6700e7c0463908bf83e4a9b627fd4fb2a4c56`) went to 1 writer(s). Every version was gated the same way; the verse gate is a hard stop.

| Writer | Family | Verse spans verbatim | Gates | Elapsed |
| --- | --- | --- | --- | --- |
| gemini | gemini | 254 / 254 | passed | 45782 ms |

## Impact

The teaching reaches the reader as L409 without waiting for the hourly check; the other versions stay stored in `lesson_versions` for comparison.

## Decision

**Placement: Living Lessons, L409.** Shipped version: **gemini** (primary writer gemini passed every gate). Source: the Sunday message preached by Bishop Lloyd E. Gwin on 2026-09-20 in Champaign, Illinois, taken from the captions of the church’s posted recording. The lesson teaches Luke 15 in his six points: lost but valuable, worth the search, the glitter that is not gold, the bottom that shows the top, the Father looking while the son walks, and restoration. It closes with his call to help Him help you today, quotes the KJV throughout, and is placed in living-lessons.

Movements, Word first:

1. Three lost things, and the One who seeks them
2. Lost, but still valuable
3. Worth the search
4. Everything that glitters is not gold
5. The bottom is the easiest place to see the top
6. The Father was looking while the son was walking
7. He does not only receive us; He restores us
8. Help Him help you, today

## Verification

- Every quoted span re-verified against `app/public/bible/kjv` before the push: 254 of 254 verbatim.
- Pinned in `living-lessons-l409-verses.test.js`, with a proven-to-catch one-word change.
- Rows: `81889981-29ae-42ab-b807-90693a94bc38`.
- re-review: 2027-01-14
