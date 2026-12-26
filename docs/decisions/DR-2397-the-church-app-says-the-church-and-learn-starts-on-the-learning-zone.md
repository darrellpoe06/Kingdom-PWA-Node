# DR-2397 — The church app says the church, and Learn starts on the Learning Zone

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell
- **Extends:** DR-1606 (Learn opens on Latest), DR-1699 (the Learning Zone), DR-0432 (Eternal Algorithms inside Learn), DR-0174 (the church's own app)

## Context

Darrell, with two pictures of Learn: "it starts at eternal algorithms, which would be kind of confusing to people... I got defaults for the reasons I have them." The Learning Zone, with All Lessons, Newest First, "is really the default". Then, in the church app: "This should not be saying PoeTech... We want it to be the church."

## What was measured

- The retired Eternal Algorithms address still opened, straight past the Learning Zone. A browser tab left on it reopened there.
- Every app's PIN screen, sign-in sheet and fingerprint offer said PoeTech, the church's too. The church's PIN screen read "PoeTech · Secure sign-in" on the live site.
- The page he pictured says The Love Corner throughout. The poetech.us in it is the browser's own address bar, which a page cannot change.
- "Poe Tech", with a space, in four lines of the TLC office list.

## Impact

A newcomer met a study page before a lesson, and a church member was asked for a PIN by a name they may not know.

## Decision

1. A visit never starts on the retired page. It starts on Learn, which opens on the Learning Zone. A button inside the app that names Eternal Algorithms still opens it.
2. Those screens say the app the person is in: The Love Corner, Poe Properties, Moore Divahs, TLC Therapy Solutions or PoeTech.
3. The name is PoeTech, one word, and a test holds it.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| The address bar shows poetech.us in the church app | Darrell | open: the church owns thechurchofthelivinggod.com; opening the app there is the church's word to give (DR-0133, DR-0174), then one line at the company that holds the address; re-review: 2027-01-03 |
| The installed church app shows no address | agent | closed: it opens without a browser bar |

## Verification

`the-church-app-says-the-church.test.jsx`. In Chromium, the left-over address opened the Learning Zone.
