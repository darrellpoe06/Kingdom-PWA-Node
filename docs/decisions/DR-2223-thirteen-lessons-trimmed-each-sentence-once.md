# DR-2223: thirteen older lessons trimmed, each sentence said once

**Date:** 2026-12-23
**Status:** Accepted
**Tier:** A (thirteen sentences reworded or cut across thirteen lessons; thirteen baseline entries removed; content only)
**Type:** fix
**Area:** `app/src/lib/living-lessons-class.js` (L131, L138, L142, L172, L173, L174, L175, L177, L192, L193, L209, L245, L248), `lesson-repetition-baseline.json`, `a-lesson-does-not-repeat-itself.test.js`
**Sent in by:** the intake session's train 19 (TEACHING 1, thirteen trims in place), under DR-2084 and DR-2085.
**Reserved:** `refs/heads/reserve/dr-2223` on origin.
**Pairs with:** DR-0331 (Darrell's words rendered for meaning), DR-2084, DR-2185, DR-2195, DR-2207

## Context

Thirteen lessons built before DR-2084 sat in the repetition baseline with one sentence said twice in one field (measured on main a845452, 2026-12-23, per field): L131 youth (you do not have to wait for things to get good to have it), L138 adult (is it because He does not trust us after our tests), L142 child (Yahweh is not afraid of the whole page), L172 and L173 teen (each band's title sentence, told again as a heading before THE DIRECTIVE), L174 child (feelings do not get to beat the truth), L175 child (if the feeling comes first, you are playing yourself), L177 adult (you assume you know the truth before you act on the thought), L192 child (give the next job to a faithful person), L193 child (your soul is worth more than the whole world), L209 child (Yahweh is the One who lifts people up), L245 adult (you cannot think His thoughts without His Word and His Way) and L248 adult (it is never what I thought it was; it is always what it is).

## Decision

1. Each repeated sentence is said once; the second telling is reworded in plain words (L131, L138, L142, L174, L177, L192, L193, L209).
2. **Title sentences (L172, L173 teen):** the first telling stays inside the band's first 200 characters; the repeated heading before THE DIRECTIVE is cut.
3. **Darrell's refrains (DR-0331):** L245's and L248's first tellings stay in his words as he gave them, and the later body line is said in other plain words; L175's heading keeps his phrase, so the summary line above it is reworded. His point stands and is said once.
4. No WEIGHED BY THE WORD or why-He-allows section is added; those wait for each lesson's own rebuild. The fifteen left in the baseline are the church's lessons and are not touched from here.

## What was measured

| what | measured |
| --- | --- |
| repetition baseline | 28 to 15, the train's target, confirmed by `lesson-repetition-baseline-write.mjs` |
| tests | learn files (23 files, 1,154 green). |

## Impact

Each of the thirteen lessons now says each sentence once in every field, and every taught point, each lesson's order and Darrell's frame remain.

## Verification

`a-lesson-does-not-repeat-itself.test.js`, `title-in-narrative-gate.test.js` (L172 and L173 teen keep their title sentence first), the plain-meaning and citation gates, and the thirteen lessons' own tests.
