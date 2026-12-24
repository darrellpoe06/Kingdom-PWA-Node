# DR-2309 — One row of tabs, one thing under it

**Status:** Accepted
**Date:** 2026-12-24
**Declared by:** Darrell
**Extends:** DR-0908 (look by kind), DR-0274 (never move the screen), DR-2304 (every picture can be seen)

## Context

On Pictures: "Why not have archive just be another tab in one of these tabs? Why do we have to have it where you got to scroll down? Why is anything in a scroll down space? ... how humans like to work." And: "not a main tab, obviously, the tab underneath the Pictures tab."

## What was measured

Pictures stacked five cards on one page: add a picture, the NAS, this home's own, the shared ones, and the building. The add form alone filled a phone screen, and the listing pictures began below 24 archive pictures. The NAS was read every time the page opened, wanted or not.

## Impact

A person scrolled past what they did not come for, every time, to reach what they did.

## Decision

1. **Inside Pictures, one row of tabs:** Listing, the other kinds this home has, Every kind, Shared, Building, Add a picture, Archive. Each says how many it holds when that is known. The main row of tabs is unchanged.
2. **Only the chosen one is drawn.** Nothing is stacked beneath it, and the archive is read only when it is opened.
3. **It opens on Listing.** Pictures waiting to be saved are counted on the Add tab, so leaving it never hides them.
4. **The Way for every page of ours:** when a page holds more than one job, each job is a choice in one row at the top, not a card further down. A long list is still a list; a second job below it is the gap.
5. **The order, on every page, for whoever builds it, person or AI:** first what is finished and in use; then what can be used as it is, from close by; then adding something new; and last the raw store it all came from. Something empty, unread or without a picture never stands ahead of something that is there. His words: "The NAS should be the last section anyway, with its empty picture section. The rest of the building should be the second section. That's obvious. Make sure you have it in the DR."
6. **Before a page ships, look at it as he will:** on the home with the most, on the home with the least, and after switching from one to the other. All three were wrong here on 2026-12-24 and none needed him to find it.
7. **Every home has the same page.** Listing is there and open first on a home with none chosen, holding that home's pictures to tick and move. His words, on 1513 Holly Hill: "Where is listings? Where is us being able to pick what we want?" A change never does less for one home than it did for another; a tab with nothing in it is where a person starts, not a tab to hide.

## Verification

`the-nas-pictures-join-the-listing.test.jsx` (one section on screen; no NAS read until Archive is opened), and the older gallery tests, which now choose their tab as a person would.

**re-review:** 2026-12-31: the next pages that stack jobs down a scroll, starting with Doors, Documents and People.
