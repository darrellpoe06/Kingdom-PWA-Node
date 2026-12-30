# DR-2297 — Everyone can read it, each app keeps its own look, and the screen stays still

**Status:** Accepted
**Date:** 2026-12-24
**Declared by:** Darrell
**Extends:** DR-1170 (a door's own palette key), DR-0274 (the still screen), DR-0131, DR-0076 (contrast is measured)

## Context

"Default to this dark look... not the last one that it keeps Defaulting To." "Just leave our last state and also default to black." "We can't see some of the words on some of these backgrounds." "A lot of people are colorblind." "When I click to open a document, it opens at the bottom of the screen." "Moving a person's visual to another part of the screen real fast... they get dizzy. We already changed that. It's already in our DRs."

## What was measured

- Every app on a phone shared one saved look. The church app saved its maroon night look, and Poe Properties opened with it while only knowing how to wear Midnight: maroon boxes on a white page.
- Measured on the live app, 19 screens in 12 looks: gray words at 3.6 to 1, white on red buttons at 3.5, and Guest Ready numbers at 1.04 (invisible) in the dark looks. The standard is 4.5 (WCAG 2.1 AA).
- A document opened below the whole list. A home's picture did the same.

## Impact

People could not read words on their own screens, colorblind people least of all, and a paper that opened out of sight looked like a button that did nothing.

## Decision

1. Poe Properties opens black the first time, then exactly as it was last left. The church app keeps its own look too, and carries over what it shows today.
2. Every word color on every look reads at 4.5 to 1 against the page, the card and the tray, for ordinary sight and for red-blind, green-blind and blue-blind eyes. No property screen paints a fixed color that ignores the look.
3. Color is never the only sign. The page you are on is underlined, and a state is always a word.
4. What you open, opens right under what you tapped. The screen never moves by itself (DR-0274).

## Verification

`everyone-can-read-every-look.test.js`, `each-app-keeps-its-own-look.test.jsx`, `it-opens-where-you-tapped.test.jsx`. Each is shown to catch the fault.

**re-review:** 2027-01-24, the same measure on the PoeTech and church screens.
