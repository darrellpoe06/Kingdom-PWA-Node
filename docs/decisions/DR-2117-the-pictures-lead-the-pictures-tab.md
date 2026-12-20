# DR-2117: The pictures lead the Pictures tab; the form that adds one follows them

**Date:** 2026-12-20
**Status:** Accepted
**Tier:** A (the order of sections on one tab of the manager's and worker's own app; no schema, no data, no public copy)
**Type:** fix
**Area:** `app/src/modules/properties/DoorTabs.jsx` (`GalleryTab`)
**Sent in by:** Darrell, 2026-12-20, with two screenshots of the Pictures tab for 709 Commercial St: "The picture listings information is below the images in the database... hiding it from workers...", then "Fix it so its at the top!!!!!!!!"
**Reserved:** `refs/heads/reserve/dr-2117` on origin.
**Pairs with:** DR-0908 (look by kind), DR-1022 (what is this door's and what is shared), DR-1162 (what kind of none), DR-0076

## Context

He opened Pictures on a door with 56 of them. The first screen was the whole "Add a picture" form: take a photo, caption, kind, date, room. The pictures, with their kinds and counts, began a screen and more further down. A worker who opens the tab to look at a door sees a form and no pictures.

## What was measured

- **The order in the code.** `GalleryTab` returned, in order: `Add a picture` (about 250 lines of form), `From the NAS` (the archive, for a family key), then `Pictures (N)` with its kind filters, then the shared cards.
- **Who gets the form.** It is drawn for `canAdd`, which is on for a worker who may add but not manage. So the seat with the least reason to file pictures all day had the form in front of every look.
- **No record asks for the form first.** DR-0908, DR-0947, DR-1022 and DR-1162 govern what the pictures card says; none places the form above it, and no test pinned the order.

## Impact

The tab's own subject was under its tooling. On a phone that is a full screen of scrolling before the first picture, every time, for every worker.

## Decision

- **The pictures come first.** `Pictures (N)`, its kind filters and the grid open the tab; the cards shared with the apartment and the building follow.
- **The form and the NAS archive follow them**, unchanged.
- **One button at the top, `Add a picture ↓`,** goes to the form, so adding is one tap from the top and not a scroll past 56 pictures. It is drawn only for a seat that may add.
- **Not decided:** whether the form should be folded shut until asked for. The button costs less and loses nothing.

## Verification

`the-pictures-lead-the-pictures-tab.test.jsx`, 4 cases on the page as drawn: for a manager the pictures heading comes before the form's; for a worker who may add but not manage, the same, and a picture comes before the form; the top button sits above the pictures and calls the form's anchor into view once; a reader who cannot add gets neither button nor form. Proven to catch: against the old order, 3 of the 4 fail.

## Not done, and why

- **This is one reading of his words.** "Below the images in the database" was read as the door's pictures sitting below the add form and the NAS archive. If he meant each picture's caption and kind sitting under its image, that is a different, smaller change. `re-review: 2026-12-21`, on his word.
- **Not seen on his phone.** Proven in jsdom; the sandbox has no route to the live site. `re-review: 2026-12-22`.
