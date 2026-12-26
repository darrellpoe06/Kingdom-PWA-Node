# DR-2411 — The church app opens at church

- **Status:** Accepted
- **Date:** 2026-12-26
- **Declared by:** Darrell (2026-12-25: the church app must not say PoeTech; 2026-12-26: "it should never switch to the other one")
- **Extends:** DR-0731 (the door is the path), DR-2405

## Context

Looking at the live church app after DR-2405, signed out, it opened on "Welcome to Your PoeTech Family OS".

## What was measured

- The installed church app opens at an address that names the church, and opens right.
- The bare address, poetech.us/lovecorner/app/ with nothing after it, fell to PoeTech's first page every time, with PoeTech's sample money on it. No family's real figures were shown.
- The shell and the Back button each had their own idea of the first page.

## Impact

Anyone who types, shortens or bookmarks the church app's address.

## Decision

1. In the church app the first page is the church, whatever the address leaves out.
2. One place answers which page opens first, for opening and for Back.
3. PoeTech's own first page is unchanged.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| The Moore Divahs and TLC doors were not measured at their bare addresses | agent | open: look at each live; re-review: 2026-12-28 |

## Verification

`the-church-app-opens-at-church.test.js`, and a look at the live address after it ships.
