# DR-1747: The banner family comes from the library

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** A (one picture slot on the Learning Zone banner; no schema, no layout change)
**Type:** fix
**Area:** `app/public/learn-discover/photos/welcome-banner.webp` + `-w640`, `app/public/learn-discover/photos/README.md`, `app/src/lib/learn-discover-photos.js`, `app/src/__tests__/learn-discover-photos.test.js`, `app/src/components/learn-discover/learn-discover.css` (the box's aspect and comment)
**Sent in by:** Darrell, 2026-12-01, looking at the live banner on his phone and tablet: "I don't like our family pics up on the header... it doesn't look right anyway... get a African American family with clarity like the other backgrounds and images."
**Pairs with:** DR-1711 (every Learn picture measured for blur; the banner was his family's photo by his pick the day before), DR-1699 (the Learning Zone), DR-0076

## Context

DR-1711 put Darrell's own family photo in the banner at his choice. Seen live, it did not sit with the rest of the page: a phone snapshot among the house's lit, sharp lesson pictures. He asked for an African American family with the same clarity as the other images.

## What was measured

- The house library holds 982 approved lesson covers at 1280 x 720. Its family pictures were read by eye. The three-generation family outdoors with an open Bible (`who-he-is/whohe14-for-ever`) is the clearest and was the page's first approved hero (`HERO_LESSON`).
- The banner box keeps the photo's own shape on a phone and a tablet (DR-1711), so the picture is cut once, by hand: a 908 x 720 crop (x 260 to 1168) that holds all three faces with room on both sides. It is not resampled up.
- `photo-sharpness-probe.mjs` on the built dist: banner 0.69x on a phone, 0.68x on a tablet, 0.59x on a laptop. The whole width is drawn at every width, and the photo ends before the title. Every Learn picture is within 1.25x; exit 0.

## Impact

- Members see a sharp, warm family in the banner that matches the page's other pictures. Darrell's family photo leaves the banner; it stays in the Heritage story where it was.
- The banner's box shape changes from 1080 / 856 to 908 / 720 (1.262 to 1.261), so the layout is the same.

## Decision

The banner is a crop of the approved cover `whohe14-for-ever` again. `STAND_INS` names it, `CROPPED` marks it and Today's Word as crops (the byte check skips them), and `ORIGINALS` is empty. `SLOT_FULL_WIDTH` for the banner is 908, its real width. His future original still drops in by name; the README says to cut it to about 1.26 : 1 with everyone inside.

## Verification

- `learn-discover-photos.test.js` 5 of 5; eslint clean.
- The probe passes at 390 @3x, 750 @2.6x and 1280 @1x, including the whole-banner check. Screenshots at the three widths: all three faces whole and sharp.

## Found on the way: decision rows placed side by side

This record's INDEX row made the live table 745 rows long, and at that length `placementIndex` (FNV-1a modulo the slot count) put 29 of the next 200 consecutive DR numbers on neighbouring lines, where two sibling PRs conflict; `two-decisions-merge-without-a-conflict` caught it (limit 2). Main passed only because it was one row shorter, and 5 more lengths in the next 150 failed (up to 128). A `DR-<n>` id is now placed by Fibonacci hashing on its number; consecutive numbers land about 0.38 or 0.62 of the table apart. Other ledger ids keep FNV-1a plus the MurmurHash3 finalizer. Measured: 0 neighbouring pairs at every length from 60 to 5,745. Pinned at every length from 60 to 3,000, and proven to catch: plain FNV-1a gives 29 at 745. Rows already placed do not move.

`re-review: 2026-12-15` (on Darrell's phone and tablet: the banner reads as one of the house's pictures).
