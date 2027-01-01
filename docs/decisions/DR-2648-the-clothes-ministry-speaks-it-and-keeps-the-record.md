# DR-2648: The clothes ministry speaks it, and keeps the whole record

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (migration 0494, the Clothes screens)
- **Type:** feature
**Area:** `0494`, `clothes-say.js`, `SayIt.jsx`, `Notes.jsx`, `Record.jsx`, `ColorTaps.jsx`, `WhereItGoes.jsx`, `PersonForm.jsx`
**Asked for by:** Darrell, in the build channel, 2027-01-01, 11:10 to 11:13 AM Central, for Deacon Clarence Smith.
**Pairs with:** DR-2586, DR-2608, DR-2610, DR-2617 (giving, the store, the plan), DR-2639 (the list), DR-2644 (nothing erased), DR-2545 (hearing)

## Context

Deacon Smith is not comfortable typing. The form made people type the color, began with an empty day, and took only six pictures. Nobody could say “we gave out thirty jackets this week.”

## What was measured

| asked for | before | now |
| --- | --- | --- |
| pictures | six, a number of our own | as many as there are (100 in one, so a mistake cannot fill the shelf) |
| the day | empty | today, the next hour and the church, all to change |
| several things | one at a time, each with its day | kept here, then sent together with one day |
| the color | typed in the note | seventeen to tap, more added and kept, and shown one at a time |
| a person | a first name was needed | any one name; phone, email and address when they give them |
| store pickups | left out of “given out” | counted |

## Decision

1. **Say it or type it.** “Three black winter coats, size large, for men, and two hats” fills the boxes for one, then the other. Plain rules over the ministry’s own list; what is not understood stays in the words. No outside AI reads it.
2. **Notes** are spoken, typed or a picture of the paper, about a person or the work. A changed note keeps how it was.
3. **To give it now it needs a day.** “Keep it here” does not; only the giver sees it until it is sent.
4. **The church decides** where a thing goes: our church first, everybody, or not in the store. What the giver asked for is still shown.
5. **One name is enough.** Somebody already on the list is offered first, so one person is kept once.
6. **What we gave out** counts each thing today, this week, this month, this year or any days, to the community and in our church.
7. Somebody who asks not to be kept is gone, their notes too.

## Impact

Deacon Smith can do the whole work by speaking and tapping, and the church can answer for what it did.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The clothes ministry and the giver’s own page | done |
| Every person | Whoever gives, whoever runs it, and the office; notes and people only for those who run it | done |
| Not in the app yet | Listening uses the browser’s own free speech service, as Messages does, and on many phones that is the phone maker’s computer. Next: hearing that stays on the phone, wherever a phone has it | open; re-review: 2027-01-02 |
| What was already there | Every button, box, count and record | kept |
| What could be lost | A note of a person who asks to be taken off is gone for good | done |
| Every road in | Give something, What came in, Notes, the store | done |
| When it fails | A phone that cannot listen says so, and the box is there | done |
| Who watches it | The 0494 smoke and `deacon-smith-speaks.test.jsx` | done |
| Signed in as them | Deacon Smith speaks a coat in, and a note | open; re-review: 2027-01-03 |

## Verification

`0494-the-clothes-ministry-speaks-smoke.sql` with the eight older clothes smokes; `deacon-smith-speaks.test.jsx`; looked at on a phone’s width.
