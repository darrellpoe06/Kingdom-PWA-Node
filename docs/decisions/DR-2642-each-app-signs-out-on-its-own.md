# DR-2642: Each app signs out on its own

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (the sign-in store every app reads)
- **Type:** feature
**Area:** `door-session.js` (`keepsPerDoor`, `deafWhenLeft`), `supabase.js` (`signOutHere`), the menus under the picture
**Asked for by:** Darrell, in the build channel, 2027-01-01, 3:45 AM Central: would signing out of one still sign him out of all.
**Pairs with:** DR-1779 (this device only), DR-2452 (a shared phone keeps nothing)

## Context

The five apps are at one address, so a phone keeps one sign-in for all of them. Signing out of one ended it for every app on that phone.

## What was measured

| app left | the others, before | the others, now |
| --- | --- | --- |
| PoeTech, The Love Corner, Moore Divahs, TLC, the Institute | signed out | still signed in |
| Poe Properties | still signed in | still signed in |

## Decision

1. **Log Out leaves the app you are in.** Its saved sign-in reads as absent there; the saved sign-in itself is not touched.
2. **“Log out of every app on this device”** is beside it, for a shared phone.
3. **Signing in again opens that app,** and only that app.
4. **An app that was left does not come back by itself** when another open app renews its sign-in.
5. **No copies of the sign-in are made.** Two copies would end each other at the next renewal.
6. **A phone that cannot remember** signs out of every app, as before. Signing out still clears what was kept for no signal.

## Impact

A person can hand over one app without losing the rest.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | All five apps and the Institute; phone, tablet, computer | done |
| Every person | Anybody signed in | done |
| Not in the app yet | Nothing left out | done |
| What was already there | Poe Properties had this already and keeps its own words | kept |
| What could be lost | No sign-in is lost; nobody is signed out by this change | done |
| Every road in | The menu under the picture, Log out beside it, Moore Divahs and Institute pages | done |
| When it fails | Every app is signed out, and nothing stays open | done |
| Who watches it | `each-app-signs-out-on-its-own.test.js`, with the real sign-in library | done |
| Signed in as them | Leaving each app on his phone, with two others open | open; re-review: 2027-01-02 |

## Verification

`each-app-signs-out-on-its-own.test.js`; `home-and-the-menu-go-where-they-say.test.jsx`; `moore-door-signed-in-has-a-way-out.test.jsx`.
