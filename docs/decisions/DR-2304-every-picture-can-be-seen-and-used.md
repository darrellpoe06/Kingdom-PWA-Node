# DR-2304 — Every picture on the NAS can be seen, found and used

**Status:** Accepted
**Date:** 2026-12-24
**Declared by:** Darrell
**Extends:** DR-1002 (from the NAS), DR-1162 (some or all), DR-1290 (one building pool), DR-0274 (never move the screen)

## Context

On an apartment at 805: "Can't find the front door view of 805... we have a nas full of images... why can't I get them? This red button does not help or bring in the pictures or even let me see what is available? Fix it!" Then, on the building's pictures: "Show more shows over 500 images at 24 new ones each time... maybe these are the only ones that work?"

## What was measured

- The shelf held 1,571 pictures and drew the newest 24. There was no second page, no month and no word. 1,547 could not be seen at all.
- The one solid button filed all of them. It read the whole archive before saving anything, so one unanswered page of 24 lost the whole run ("Not filed: the NAS could not be reached by either road"), and it stopped at 1,200.
- The building's pool of 586 took 24 taps of "Show more" to reach the end.

## Impact

He could not choose a front picture for a building he owns, with the picture sitting on his own server.

## Decision

1. **Looking comes before filing.** Small pictures, 48 to a page, any page in one choice, on both shelves.
2. **Find by month and by a word** sent with the picture. The picture server answers both (`/property-photos/months`, and `month` and `word` on `/property-photos`) and echoes what it applied; an older server is never believed to have filtered.
3. **A tap opens it large, right under where it was tapped,** with Previous and Next at one height. Nothing scrolls.
4. **"Make this the front picture"** is one tap: filed as a listing picture and placed first. One already on the home is moved, not copied. From the building's pool it is offered while the door has no listing picture of its own.
5. **Copying everything is folded away** and says it is not needed for looking. It saves each page as it reads it, asks a slow page up to three times, keeps what landed, and goes on from there when pressed again.

6. **What he is working with comes first on the page:** this home's own pictures, then the shared ones, then the NAS and the building. Pictures opens on Listing; the other kinds are one tap away, and a home with no listing picture opens on every kind. The add form waits until a picture is chosen.
7. **One archive for a building, each apartment its own look.** Every apartment at 805 reads the 805 archive, and uses the building's name when its own record names none. The front picture is chosen door by door; nothing sets another door's.
8. **A picture the phone renamed as it sent it is found by its exact length in bytes** and the month it was sent (74 of the 121 at 709 Commercial). Two of the same length is no answer. What is still not found is one line, not a wall of file names.
9. **A new home starts on its own first page.** Page 3 of one home was carried to a home with two, and showed nothing under a count of 66.

## Verification

`the-nas-pictures-join-the-listing.test.jsx` (the 1,571st is reachable; a lost page keeps the 96 that landed), `the-building-shares-one-picture-pool.test.jsx` (586), and the picture server's own self-check over real HTTP, including a word that is not a word being refused.

**re-review:** 2027-01-07: which homes still have no front picture, and whether anyone finds one by word or by month.
