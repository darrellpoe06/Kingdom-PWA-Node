# DR-1930: The adult lesson is held to what the child's telling can carry

- **Status:** accepted
- **Date:** 2026-12-15
- **Decided by:** Darrell (standing direction: the tower writes lessons first, with no Claude call)

## Context

The repo's `fullLevels` gate wants the child's telling to hold at least half the adult lesson's own words. The
app keeps the child's telling under 2,000 words. DR-1924 held the outline to six movements for this reason.

## What was measured

Five tower builds on 2026-12-16, each written whole by `tower-left`:

| Build | Calls | Seconds | Child share | Result |
|---|---|---|---|---|
| `de4fb321` | 98 | 1,849 | 0.33 | refused |
| `ad75e522` | 95 | 1,639 | 0.47 | refused |
| `13d56e83` | 80 | 1,451 | 0.76 | published (L408) |
| `2f0d35d4` | 76 | 1,383 | 0.62 | published (L409, merged) |
| `77cfbd34` | 78 | 1,511 | 0.49 | refused |

`77cfbd34` had six movements. Its adult lesson ran to about 3,400 own words against a child's telling of 1,669.
Six movements is not enough when the tower writes each one long.

## Impact

Three of five builds, 83 minutes of the one tower seat, were refused on a ratio the join could have set.

## Decision

1. At the join, after the child's telling is cut to its ceiling, the adult movements are trimmed until the
   child's own words are at least 0.54 of the adult lesson's. The floor is 0.5.
2. The trim takes whole sentences from the end of the longest movement, never a sentence carrying a verse tag,
   and never takes a movement under its 200 word floor.
3. The count is reported as `adult_sentences_cut_for_the_childs_share`.

## Verification

- `TheAdultLessonIsHeldToTheChildsShare` forces a lesson too long for its child and reads the share after.
- 308 builder and staged tests pass.
- Not yet proven: the refusal rate on a week of live builds. re-review: 2026-12-22.
