# DR-1732: A lesson row opens to show all of it, and a topic hands over every lesson it holds

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** A (additive; one control on the Learning Zone's lesson rows; no schema, no new storage beyond one device preference)
**Type:** fix
**Area:** `app/src/components/learn-discover/Rail.jsx` (new), `LearnDiscover.jsx`, `learn-discover.css`, `app/src/__tests__/learn-discover-rail-opens.test.jsx` (new)
**Sent in by:** Darrell, 2026-12-01, two screenshots of Explore by Topic with Faith & Spiritual Growth open: "How can we see all options slinding to the right?!!!!! It should be open to view all when we want!!!!!!!!!!!!!!!!!!" and "60 of 258?!!!!!!"
**Pairs with:** DR-0075 (perpetual improvement), DR-0381 (a surface says what it holds), P68 (a control lives where its scope lives), DR-0076

## Context

**SHOULD.** A person looking at a topic's lessons can see all of them when they want to.

**ARE.** Every lesson row on the Learning Zone page (`.ld-rail`) was a strip that scrolls sideways, with no other way to see it. A topic drew twelve lessons at a time: "Show 12 more" had to be pressed twenty-one times to reach 258.

## What was measured

- `learn-discover.css:188`: `.ld-rail { display: flex; overflow-x: auto; }`, used by seven rows in `LearnDiscover.jsx` (topic lessons, series lessons, Featured, Relationships, Newest) and no alternative layout.
- `LearnDiscover.jsx`: the topic shelf slices `catRows` to `catMore * 12`; the only way forward was `setCatMore(catMore + 1)`.
- His screenshot: "60 of 258", four cards visible, the fourth cut off at the right edge.

## Impact

The lessons were all there and most could not be seen without dragging a strip or pressing a button twenty-one times. A count that reads "60 of 258" beside four visible cards tells a person the page is holding lessons back.

## Decision

1. **Every lesson row carries "View all N".** `Rail.jsx` wraps each row. Pressing it lays the same cards in a grid that wraps; "Slide" puts the strip back. A row of one or two cards carries no control. The control sits on the row it governs.
2. **A topic hands over everything.** On the topic shelf N is the topic's real total, and View all brings every lesson in one press. "Show all 258" sits beside "Show 12 more" for the person who wants them all in the sliding strip.
3. **The choice is remembered on the device** (`poe-learn-rails-open`), for every row, so the open view is still open next visit.
4. **Explore by Topic's own tiles already open** ("View All Topics", `ld-all-topics`); unchanged.

## Verification

- `learn-discover-rail-opens.test.jsx`, 7 cases: a row slides by default and names its count; pressing View all puts every card in the grid and Slide restores the strip (proven to catch); the open view is remembered; two cards carry no control; on the real curriculum's largest topic, View all names the topic's total, one press draws every lesson, the count reads "N of N" and "Show all" is gone; Show all draws every lesson without changing the sliding view.
- The page's 21 existing tests (`learn-discover-render`, `-series-list`, `-entry`) pass unchanged.
- **Honest limits.** Not yet looked at on the live build on a tablet. `re-review: 2026-12-03`, read it at his text size with a 258-lesson topic open and measure the scroll.
