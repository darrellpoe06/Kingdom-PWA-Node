# DR-2185: L348 and L322 trimmed — each point said once

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** A (one sentence reworded in each of two lessons; two baseline entries removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons/ll348-both-to-will-and-to-do-his-will-our-way-and-the-brightness.js` (adult lesson), `app/src/lib/living-lessons/ll322-why-should-he-take-away-thy-bed.js` (youth band), `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 16 (two small trims with the train), under DR-2084.
**Reserved:** `refs/heads/reserve/dr-2185` on origin.
**Pairs with:** DR-1701 (L348, Darrell's own spoken question), DR-1547 (L322), DR-0331, DR-2084

## Context

Two lessons built before DR-2084 each said one sentence twice in one field (measured 2026-12-22): L348's adult lesson asked Darrell's question, can anybody change what the future is going to be, twice; L322's youth band said a lower payment is not a lower cost twice (once in its title line, once after the worked example).

## Decision

1. **L348:** the second asking becomes a pointer back to his question (To his question, then: the Word shows...). His frame and order of points stand unchanged (DR-0331).
2. **L322:** the second saying in the youth band is cut; the worked example's own two sentences (the payment is smaller, the total is much bigger) carry the point, and the title line still states it.
3. Both are removed from the repetition baseline. Their WEIGHED BY THE WORD and why-He-allows sections wait for their own rebuild, as the train instructs; none is added now.

## What was measured

| what | measured |
| --- | --- |
| repetition baseline | 41 to 39, the train's target, confirmed by `lesson-repetition-baseline-write.mjs` |
| tests | the two lessons' own tests, the repetition and title gates, and 25 targeted files (351 green) |

## Impact

Each lesson now says its point once in each field; nothing else in either changes.

## Verification

`a-lesson-does-not-repeat-itself.test.js`, `title-in-narrative-gate.test.js`, `a-citation-is-not-doubled.test.js`, both lessons' tests, and the targeted run for L348.
