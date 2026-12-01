# DR-1734: The church channel stays in the church app, and a story can fill the screen

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** A (Kids and Teens zones; one in-app route in place of an outside link, one layout option; no schema, no storage)
**Type:** fix + feature
**Area:** `app/src/components/kids/Theater.jsx`, `KidsZone.jsx`, `TeensZone.jsx`, `Storybook.jsx`, `kids-zone.css`, `app/src/__tests__/kids-channel-stays-and-story-fills-the-screen.test.jsx` (new)
**Sent in by:** Darrell, 2026-12-01, on the Kids Zone theater in the Love Corner door: "The church channel should stay inside the church app!!!!!!!!! Obviously!!!!!", "The link leaves", and "the story needs an option to be full-screen so all of the lesson can be watched and so can the words on one screen..... make sense?"
**Pairs with:** DR-0065 (the app is the primary artifact), DR-1484 (the door's bottom bar: Watch), DR-1499 (the church home opens on a section), DR-0076

## Context

**SHOULD.** A child who taps WATCH on "The church channel" stays in the church app. A story can be watched and read on one screen.

**ARE.** The channel row in the Kids theater and "Open the church channel" in the Teens zone were links to YouTube in a new tab. The storybook is a page in the page: the picture, then the words, then the guide, then four rows of buttons, so on a phone the picture and its words do not share a screen.

## What was measured

- `Theater.jsx` and `TeensZone.jsx`: `<a href={c.media.youtube} target="_blank">`.
- The door already has its own Watch: the bottom bar's Watch is the church home at its `worship` section (`church-tabs.jsx`, `requestChurchHomeSection`). The zones already receive `setChurchView`.
- `Storybook.jsx`: no layout but the in-page one. His screenshot shows the page turns with the picture scrolled off above them.

## Impact

A child was sent out of the church's app to a video site from the Kids Zone. A story's picture and words could not be seen together on a phone.

## Decision

1. **WATCH opens the door's own Watch.** In the Kids theater and the Teens zone the channel control asks the church home for its worship section and opens it. A zone mounted with no way there keeps the outside link, so the row is never dead.
2. **A story has a Full screen button.** It lays the same page over the screen: picture, words, guide, Read to me, and the page turns. Side by side in landscape. The button and Escape leave it; the page and narration carry on where they were.

## Verification

- `kids-channel-stays-and-story-fills-the-screen.test.jsx`, 6 cases: WATCH is a button, not a link, and pressing it opens `home` at `worship` (proven to catch); the Teens control does the same; with no route the outside link remains; Full screen puts the same page over the screen with its picture, words, Read to me and page turns and locks the page behind it (proven to catch); a page turn keeps it full; the button and Escape both leave it.
- `kids-zone-render` and `youth-zone-render` (19 cases) pass unchanged.
- **Honest limits.** The full-screen layout is tested for structure, not measured in a browser at a phone's size. `re-review: 2026-12-03`, open Jonah on a phone in both orientations and confirm picture and words fit with no scroll. A published episode whose source is an outside video link still opens outside (none is published today).
