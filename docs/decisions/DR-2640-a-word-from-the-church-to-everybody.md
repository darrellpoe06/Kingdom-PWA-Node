# DR-2640: A word from Bishop Gwin or the office goes to everybody with each new flyer

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (migration 0491, the church calendar, the bell, the phones)
- **Type:** feature
**Area:** `0491-a-word-from-the-church-to-everybody.sql`, `app/src/lib/church-word.js`, `SendToEverybody.jsx`, `ChurchWords.jsx`, `rental-alert.js`, `arrivals.js`
**Asked for by:** Darrell, in the build channel, 2027-01-01 3:13 AM Central.
**Pairs with:** DR-2638 (the flyer’s link), DR-2634, DR-2400, DR-2387

## Context

He wants every person in the app to get a short message with each new flyer, from Bishop Gwin or the church office: don’t forget, don’t miss.

## What was measured

The church’s own emails to him since April 2026: most begin "PTL! Join Us", "PTL! Don’t Miss" or "PTL! Don’t Forget", give the day and the time, and go out a few days ahead and again the day before. Its texts carry one link to one flyer.

## Decision

1. **The words start the church’s own way,** and the office changes them before sending.
2. **Where:** the church calendar, "Send a flyer to everybody". It lists each flyer to come, and whether and when it went out.
3. **Who gets it:** everybody in the church’s app. It is on the church’s home and in Messages, signed in or not, and in the bell. The phones of those who said yes to notifications ring with the words themselves. The flyer is one tap away.
4. **From the office, or from Bishop Gwin.** In his name only when whoever sends it marks that he said yes to those words.
5. **By itself, if the office turns it on:** each new flyer once, and again the day before, between 9 AM and 8 PM, always from the office. It starts off. The app never speaks for the Bishop on its own.
6. **Each person may turn it off** under what rings.
7. It is never shown in Poe Properties, Moore Divahs or TLC.

## Impact

The office reaches the whole church from the app, for no cost.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The church’s home, Messages, the bell, the phone, the calendar | done |
| Every person | Visitor, member, office, Bishop Gwin | done |
| Not in the app yet | The same word as a text to people with no app: a text costs money, so it is his to decide | open; re-review: 2027-01-15 |
| Not in the app yet | A flyer that is not on the website: a picture from the phone | open; re-review: 2027-01-02 |
| What was already there | The bell, the calendar and every other ring | kept |
| What could be lost | Nothing | done |
| Every road in | The phone, the bell, the home, Messages | done |
| When it fails | Nothing is sent, and it says so | done |
| Who watches it | The 0491 smoke and `a-word-from-the-church.test.jsx` | done |
| Signed in as them | The office sends the first one and sees it arrive | open; re-review: 2027-01-02 |

## Verification

`0491-a-word-from-the-church-smoke.sql`, run at night and at noon; `a-word-from-the-church.test.jsx`, with 150 phones.
