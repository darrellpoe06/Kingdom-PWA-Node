# DR-2490: Every row opens, and what already works stays

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell, 12:32 PM CT, on the lesson shelves: people do not slide to the left over and over, they open it and look at all the options; it was changed from what it was; figure out how not to undermine what is already there and liked
- **Extends:** DR-1732 (a lesson row opens to show all of it), DR-2342 (what could be lost)
- **Word:** Proverbs 22:28

## Context

On December 1 he asked for the same thing, and "View all" was put on every row of the lesson page of that day.

## What was measured

- The newer lesson page's rows (Continue Learning, Closest to Finished, Your Hearts, Recently Added) could only slide. They also stopped at 12 lessons and did not say so.
- **Why it was lost:** DR-1732 was kept by a test of one page. The newer page was built beside it, was never held to it, and every test stayed green.
- The church home's cards, the office's flyers, and two rows of family pictures slid with no way to open. So did five rows of filter buttons.
- Nothing in our checks notices when a button people use is gone.

## Impact

Everyone who reads lessons, and every page with a row of cards.

## Decision

1. **Every row of cards that slides has "View all" with the true number** (`OpenRow`, `CardRow`). It lays every card out. "Slide" puts it back.
2. **One choice for every row on every page,** kept on the phone. It uses the choice his phone already holds.
3. View all is all: the limit of 12 is only for a row that is still sliding.
4. **Corrected 2026-12-28, 4:31 PM.** Rows of filter and question buttons were unrolled too. Nobody had asked, and they took over the page. Darrell: "Put it back and stop changing stuff unless I tell you explicitly to change it." All six places slide in one row again, and a test holds them there. **How something looks changes only when he asks for that thing.**
5. **A check looks at every page, not one:** a row of cards that slides and cannot be opened fails the build.
6. **What people can tap stays.** `controls-kept.mjs` compares each change with what is live. A named button or part that is gone from the app fails the build, unless `controls-removed.json` says why, and what does its work now.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| Every surface: lessons, church home, flyers, family pictures | slid only | closed: one part does it for all of them |
| Every person: by keyboard or a reader for the blind | slid only | closed: a real button that says how many |
| Not in the app yet: someone new | n/a | closed: rows slide until they choose, and the button is there from the first look |
| What was already there: his own choice from December 1 | on his phone, read by one page | closed: the same choice, read by all |
| What could be lost: sliding | there | closed: kept, one tap away |
| Every road in: a new page built beside an old one | held to nothing | closed: for rows, every page is read |
| His other standing asks | each kept by a test of one page | open: list them and test every page; re-review: 2026-12-30 |
| When it fails: a private window | n/a | closed: opens for that visit |
| Who watches it | a test of one page | closed: the build, every page and every change |
| A button that stays but stops working | tests of each page | open: the walk of every door already opens each page; have it tap too; re-review: 2027-01-04 |

## Verification

`every-row-opens.test.jsx` reads every style sheet and page. The guard caught a label renamed in this same change, on its first run.
