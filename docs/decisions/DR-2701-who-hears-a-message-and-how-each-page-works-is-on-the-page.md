# DR-2701: Who hears a message, and how each page works, is on the page

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** B (migrations 0516 and 0517, the bell, Messages and History in Poe Properties)
- **Type:** feature
**Area:** `0516-who-hears-what-is-written-at-a-home.sql`, `0517-what-we-write-about-a-lease-is-ours.sql`, `rental-alert.js`, `WhoHears.jsx`, `HomeHistory.jsx`, `HowItWorks.jsx`, `how-it-works.js`, `model.js`
**Asked for by:** Darrell, 2027-01-02, 11:56 AM to 12:07 PM Central.
**Changes:** DR-2402 point 5 (the clock also rings for a person's message that never rang), DR-2400, DR-1627 (its map now says why), DR-1167

## Context

A tenant wrote, and management was not told: "Look at the workflow and make sure it works." Christina asked where a message under a house goes: "type it inside of the space... if it changes, it should change it." He asked what a tenant can see. Then, on History: "it's buried beneath other things on that tab... things that we need to do often in the places at the top... and also a map of the system and how it works and why."

## What was measured

Live, 2027-01-02. The message rang 17 saved addresses: 12 failed and were kept, with no reason written down. One owner's only address was a computer from October. One manager had none. The tenant had none. As the tenant, every table was asked: her own home's rows, and nobody else's. One row could carry our own words about a lease; on hers it was empty, on one other signed-in tenant's it was not. Opens by management, most first: Doors, Pictures, Messages, History, Overview, Applications, Door history, Calendar, Rent.

## Decision

1. **One answer to who hears.** The bell and the page ask the same function, so they cannot disagree. The office reads each name and whether a phone will ring, never why not. A tenant reads only that it goes to us and is private.
2. **A failed ring is not lost.** A dead address is let go, a refused one keeps the number it was refused with, and a message nobody heard is tried again by the house clock for three hours, never twice to a phone that rang.
3. **Management is asked to turn on their own phone,** in Messages, as a tenant is.
4. **A manager kept out of the inbox is not rung** for what they cannot open.
5. **What we write about a lease is ours.** It moves to our notes, word for word.
6. **History opens on what is going on:** a tenant waiting for an answer, the box to write in, then what happened, one kind at a time if wanted. Who applied and who lived there is under it.
7. **The tabs used most come first.** None is removed.
8. **The map.** "How it works" says what you want to do, where, what happens next and why, only for the places you have. Each page has its own line. A tab or a bell with no line fails the build.

## Impact

Nobody has to ask where a message went. Nothing was taken away.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Poe Properties, inside PoeTech too | done |
| Every surface | The Love Corner, PoeTech, Moore Divahs and TLC get the same map, and Ari answers from it | open: agent; re-review: 2027-01-04 |
| Every person | Owner, manager, worker, tenant, household: each their own map | done |
| Every road in | One home, all homes, the PoeTech side, and the clock | done |
| Not in the app yet | A phone that is off and no one sees the app for three hours: no text is sent, because a text costs money | open: Darrell; re-review: 2027-01-09 |
| What was already there | Every tab, the menu, Who sees what, every ring | kept |
| What could be lost | Nothing; notes move and are counted | done |
| When it fails | The page says it could not read, never "nobody" | done |
| Who watches it | `0516` and `0517` smokes, `how-it-works-is-on-the-page.test.jsx` | done |
| Signed in as them | Christina and Earlene turn on their own phones and hear the next tenant | open: re-review: 2027-01-03 |

## Verification

The two smokes run as owner, manager, worker, tenant, another tenant and household. Twelve cases on the page and the bell. 150 Poe Properties test files run together.
