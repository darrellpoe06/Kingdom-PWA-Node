# DR-2528: A phone never sends by itself

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** A (a fix: only the Send button sends on a phone)
**Type:** fix
**Area:** `app/src/lib/enter-sends.js`, `app/src/components/DirectMessages.jsx`, `app/src/components/Choir.jsx`, `app/src/components/ChoirSongWorkshop.jsx`, `app/src/components/TVTime.jsx`, `app/src/components/EventManagement.jsx`, `app/src/components/CommercialRateCard.jsx`, `app/src/components/Engagement.jsx`, `app/src/components/ChatPane.jsx`, `app/src/components/MooreDivahs.jsx`
**Sent in by:** Darrell, 2026-12-29, 8:01 PM CT, with a picture of his messages: "It's automatically sending stuff... Fix it."
**Pairs with:** DR-0685, DR-0737, DR-0748
**Amends:** the August 22 rule that Enter sends: on a computer only.

## Context

His words went out one at a time, some of them more than once, while he was still making the sentence.

## What was measured

- Nothing in the message box sends except the Send button and an Enter. The keyboard gave the Enters. Which part of his keyboard gave them was not seen from here.
- The box took every Enter as Send, a word still being made included, and did not hold a second send while the first was on its way.
- The box was emptied only after the message had gone, so words typed in between were lost.

## Decision

1. On a phone or a tablet, only the Send button sends. Enter is a new line.
2. On a computer Enter sends and Shift+Enter is a new line, as before. An Enter that belongs to a word still being made never sends anywhere.
3. One message at a time. The box is empty the moment it goes, and what is typed meanwhile stays for the next one. A message that did not go is put back in the box.
4. The same rule holds in the choir's messages, comments, the family thread, the event and rate notes, the model chat, and Moore's replies.

## Impact

It costs nothing. Messages already sent stay as they are.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: each box that sends to somebody | nine boxes; group messages already had only the button | closed |
| Every person: phone, tablet, computer | tested | closed |
| Not in the app yet: taking back a message already sent | it stays | open: re-review: 2027-01-05 |
| What was already there: Enter on a computer, Speak | kept | closed |
| What could be lost: words typed while one is going | kept in the box | closed |
| Every road in: typing, the keyboard's own voice, the Speak button | the button only | closed |
| When it fails: a message does not go | the words come back | closed |
| Who watches it: every release | the test | closed |
| Signed in as them: a member on a phone | the test, with a phone that gives Enters by itself | closed |

## Verification

`a-phone-never-sends-by-itself.test.jsx`.
