# DR-1988 — A builder lesson numbers its own points

**Status:** accepted · **Date:** 2026-12-16 · **Tier:** A (render-only; not one word of any lesson changes, only which number is drawn beside a heading the author already wrote) · **re-review:** 2027-01-16

## Context

The NAS lesson builder (DR-0669) writes every point as `1. TITLE.` and opens the lesson with an all-caps title of its own. The formatter's sentence splitter cut the bare `1.` off as a sentence by itself. That had three effects:

- The author's numbers were never seen, so the lesson counted as having no explicit markers.
- The caps pass (DR-0520) numbered the lesson's own title as point 1, so every real point read one too high.
- A stray `1.`, `2.`, `3.` hung at the end of the line before each point.

The share text lost the author's numbers the same way. L437 (#3209) failed the share-text check for that reason, because it was the newest lesson in the catalog.

## What was measured

| | |
| --- | --- |
| main fd5138ac3a2, every band of every lesson | **19 bands in 18 lessons** read the builder's way: ll408–ll410, ll413–ll415, ll417, ll419–ll423, ll425, ll427, ll433, ll434, ll436, plus ll383 |
| lines ending in a bare number, all bands | **227 → 107** after the fix. The 107 left are prose ("AD 94 to 96.", "Part 1 of 6.", "Romans 8."), checked by hand |
| first attempt: any `N. Capital` as a marker | ll383 fell from **13 headings to 3**, and ll407 numbered "1. School bus driver." Rejected |
| this change | ll383 keeps all **13** headings with nothing dangling; ll407 is byte-identical; every builder lesson numbers 1..k from the author's own digits |

## Impact

Readers and speakers of the 18 builder lessons see the author's own point numbers, starting at 1 on the first real point. The lesson title is no longer counted as a point, and no stray number hangs at the end of a line. The shared and copied text keeps the author's numbers too, so L437's share check passes. ll383 and ll407 render as before. Nothing in any other lesson moves.

## The decision

1. **`1.` stays with its title.** `sentences()` no longer cuts a fragment that is only a one- or two-digit number with its period. This matches the rule for spelled numbers (DR-0712) and roman numerals.
2. **A digit marker needs an all-caps title.** `DIGIT_MARKER` matches only `N. TITLE IN CAPITALS.`, so an ordinary numbered list ("1. School bus driver.") is never taken for the lesson's points.
3. **Digits win only when they are the structure.** In `lessonSectionPlan`, the author's digits switch off the caps pass when there are at least three of them and they make up at least half of all caps-form headings. Otherwise the caps pass runs as before and looks past the digit prefix. ll383's numbered pair therefore keeps its place among its 13 headings.
4. **The heading keeps the author's words, digit included.** The badge shows the number and the text shows `1. JUSTICE AND LOVE.` This is the same as the spelled (`SEVEN. STAY IN THE WORD.`) and roman (`I. THE PROLOGUE`) markers already render, because the reconstruction gate allows no character to be dropped.

## Proven to catch

`app/src/__tests__/a-builder-lesson-numbers-its-own-points.test.js`, six checks:

- **Against main's formatter:** 4 of 6 fail. The title is point 1, a number dangles, ll383's shape loses its headings, and the corpus sweep names ll408, ll409, ll410 and others.
- **With this change:** 6 of 6 pass.
- **The corpus sweep:** it flags only a line ending in a sentence that is nothing but `N.`, followed by an item that opens with an all-caps title. It was first written too wide and flagged "Romans 8." / "Part 1 of 6." prose in 11 lessons. It was narrowed before shipping.
