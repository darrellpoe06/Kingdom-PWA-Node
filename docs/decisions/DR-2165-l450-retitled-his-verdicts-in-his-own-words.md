# DR-2165: L450 retitled — His Verdicts in His Own Words, so it no longer opens like L480

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** A (one lesson's title and title lines changed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll450-europes-challenges-and-yahwehs-judgment-a-biblical-perspective.js` (title, bigIdea, lesson and band openings)
**Sent in by:** the intake session's train 15 (a small fix with the train), under DR-2084; app lesson row `65316a01-87c9-4588-acc4-a123d6ba8a02`.
**Reserved:** `refs/heads/reserve/dr-2165` on origin.
**Pairs with:** DR-2156 (L450's rebuild, train 14), L480 (whose title opens Righteousness Exalteth a Nation)

## Context

Train 14 rebuilt L450 (DR-2156) under the title Righteousness Exalteth a Nation: Europe's Troubles as Reported, Babel Read as Written, and His Verdicts in His Own Words. L480's title already opens Righteousness Exalteth a Nation, so two lessons in the catalog began with the same clause.

## Decision

1. L450's opening clause becomes its own center: **His Verdicts in His Own Words: Europe's Troubles as Reported, Babel Read as Written, and the Righteousness That Exalts a Nation.**
2. The title is changed everywhere it is spoken (title, bigIdea, the adult lesson and all four bands), so every band still names its lesson in its first 200 characters.
3. Proverbs 14:34 stays in the text, quoted as before; the file name, id, ORDER and ADDED are unchanged.

## What was measured

| what | measured |
| --- | --- |
| title openings | L450 and L480 no longer share an opening clause |
| gates | L450's own gate, the title-in-narrative gate, the learn-discover files, repetition and lesson-title-answers: 141 tests green; `lesson-title-answers-audit` OK |

## Impact

A reader browsing the catalog sees two distinct lessons, and L450 leads with what it actually teaches: Yahweh's verdicts in His own words, beside the reports.

## Verification

As measured above; the learn-integrity baseline is re-measured in its own commit. `re-review: 2027-03-22`.
