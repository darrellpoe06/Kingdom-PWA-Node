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
- Looked at the same morning: the plain addresses of Moore Divahs and TLC opened PoeTech's front page. Poe Properties opened right (DR-0958).
- The shell and the Back button each had their own idea of the first page.

## Impact

Anyone who types, shortens or bookmarks the church app's address.

## Decision

1. In the church app the first page is the church, whatever the address leaves out.
2. One place answers which page opens first, for opening and for Back.
3. Moore Divahs and TLC open as themselves at their plain address: the path is the door, as DR-0958 settled for Poe Properties. An address that names a page, which is how a notification lands on its message, goes where it did.
4. PoeTech's own first page is unchanged.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| The three plain addresses seen live after this ships | agent | closed 2026-12-26, 11:27 CT: all three opened as themselves, and PoeTech as itself |

## Verification

`the-church-app-opens-at-church.test.js`, and a look at the live address after it ships.
