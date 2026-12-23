# DR-2207: L126, L128, L139, L151, L206, L247 and L258 trimmed — each sentence said once

**Date:** 2026-12-23
**Status:** Accepted
**Tier:** A (eleven sentences reworded across seven lessons; seven baseline entries removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons-class.js` (L126, L128, L139, L151, L206, L247, L258), `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 18 (TEACHING 1, seven trims in place), under DR-2084.
**Reserved:** `refs/heads/reserve/dr-2207` on origin.
**Pairs with:** DR-0331 (Darrell's words rendered for meaning), DR-2084, DR-2185, DR-2195

## Context

Seven lessons built before DR-2084 sat in the repetition baseline with a sentence said twice in one field (measured on main 010a1ed, 2026-12-22): L126's senior band twice named the strainer and the performer; L128's child band twice said He hides it because He wants you to come looking; L139's adult lesson twice said the Lawgiver is one; L151's senior band twice prayed Psalm 139:23 and twice said first cast out the beam; L206's child band twice said the joy of the LORD is your strength and the path gets brighter; L247's adult lesson twice said Darrell's two refrains (relationship and self-knowledge; your ways show your god), and its youth band the second refrain twice; L258 said Darrell's refrain, till we get Him right we do not get right, twice in four fields, and its youth and teen bands twice named the Holy Spirit, His Son and Himself.

## Decision

1. Each repeated sentence is said once; the second telling is reworded in plain words or points back to the first (L151's second prayer and beam, L206's second path, L126's second watch-fors).
2. **Darrell's refrains (DR-0331):** in L247 the first telling stays in his frame and the second is said in other plain words. In L258 his ten section headings stay exactly as his order (the lesson's test pins them), so the earlier summary line in each field is reworded instead; the refrain stands once, as his heading.
3. No WEIGHED BY THE WORD or why-He-allows section is added; those wait for each lesson's own rebuild.

## What was measured

| what | measured |
| --- | --- |
| repetition baseline | 35 to 28, the train's target, confirmed by `lesson-repetition-baseline-write.mjs` |
| tests | the seven lessons' own tests, repetition, plain-meaning, citation, title, verbatim and process-language gates (37 files, 2,144 green) |

## Impact

Each of the seven lessons now says each sentence once in every field, and every taught point and Darrell's frame remain.

## Verification

`a-lesson-does-not-repeat-itself.test.js`, `living-lessons-ll258-he-gave-us-everything-we-need.test.js` (his ten headings in his order), and the seven lessons' tests.
