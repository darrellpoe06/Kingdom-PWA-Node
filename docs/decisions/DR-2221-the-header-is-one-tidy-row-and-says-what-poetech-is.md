# DR-2221: The header is one tidy row, and says what PoeTech is

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** B
**Type:** correction
**Area:** `app/src/components/TextSizeControl.jsx`, `poe-financial-mvp-v28.jsx` (header and the notice line), `modules/properties/PropertiesTab.jsx`, `components/PoePropertiesWelcome.jsx`
**Sent in by:** Darrell, 2026-12-22, two screenshots of his folding phone open and closed: "Family Operating System is still capable of fitting without looking crazy... also... we could condense more... and still look very nice..."
**Reserved:** `refs/heads/reserve/dr-2221` on origin.
**Pairs with:** DR-2209, DR-2178, DR-0524, DR-1769

## Context

DR-2209 put the logo and the name back. It kept the explaining phrase only in the full header at tablet width, so the tucked-away header he uses had none.

## What was measured

On his closed phone the notice line took two rows, and "Show header" took a row of its own above the name. At 360 px the logo stood at 61 px from the top, under the button.

## Impact

Two rows of every phone screen went to chrome, on every tab.

## Decision

1. **PoeTech is the name; "Family Operating System" follows it** in smaller type, in the full header at every width and in the tucked-away header. On a phone it takes the tagline's line there; Life, Soul, Money, Family stays in the full header and from 640 px up.
2. **One row on a phone.** The way back still reads in words ("Header"), on the left, as DR-1769's rule asks. The small letters beside the text-size menu give their room to the name.
3. **The notice line fits one row** on a phone, in sentence case.
4. **The phrase stands out on every theme**: red, and TLC's green on TLC's, at 4.5 to 1 or better (WCAG 2 AA): "it just needs to be a color that stands out with the color code of the color that they chose". Red marking Scripture keeps its own meaning (DR-0099); this is a name.
5. **The Properties tab** puts its sentence beside its two buttons and opens with less empty space.

## Verification

- In Chromium at 360, 728 and 1280 px: one row, the logo 30 px from the top, nothing off the side; at A++ on a phone the row holds and the notice line takes two. At 320 px the name still drops under the button.
- The phrase measured on all twelve themes at two widths, both headers: 5.6 to 1 at the lowest.
- `the-header-is-one-tidy-row.test.jsx`, and `header-layout.test.js` re-pinned to the phrase as he wrote it.
