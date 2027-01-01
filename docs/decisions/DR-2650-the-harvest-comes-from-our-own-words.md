# DR-2650: The harvest comes from our own words, read by our own house

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (migration 0495, one rider on the house’s clock, the Harvest page, The Word)
- **Type:** feature
**Area:** `0495`, `service-moments.js`, `infra/nas-harvest/`, `ServiceFinds.jsx`, `HarvestLedger.jsx`, `SermonPoints.jsx`, `load-transcripts.py`
**Asked for by:** Darrell, in the build channel, 2027-01-01, 11:15 to 11:17 AM Central, with a picture of the Harvest page.
**Pairs with:** DR-0134, DR-0135, DR-0168, DR-0723, DR-1045, DR-1057, DR-1065, DR-1712, DR-1765, DR-2425, DR-2545, DR-2643

## Context

“We already have information directly in our app... create some workflow that has nothing to do with anybody else... inside of our own space.” The page said 903 partly mined and 0 finished.

## What was measured

On the live records, 11:30 AM:

- 781 of 903 service videos already have their words in our database, 418 with the second each line was said. 122 had none when last asked.
- New words arrive 47 to 66 hours after a service, in whole sentences with their punctuation. This is the measure asked for: YouTube’s captions are good, and two days is how long they take (DR-1045 found the same: “always there, a day or a few later”).
- The harvest table was empty. The page pulled every transcript, about 34 million letters, to the phone each time and counted there. Its rules could never call a service finished, and never showed what was found.
- 120 services held on other days were called “Sunday service”. The channel count shown as today’s was from August 3.

## Decision

1. **Our own house reads each service once,** from our own database, by plain rules, on the clock it already has. No AI, nothing outside. Better rules, or new words, and it is read again.
2. **Everything found keeps its second:** points, scriptures, things worth teaching, stories, questions, subjects, music, the call to give. A tap plays it there, in the app.
3. **What a service did not have is settled as not there.** Songs stay partly found until each has a name.
4. **Find what was said** looks through every service at once.
5. **The Word page** shows each point with where to hear it.
6. Who may read the words is who may read what came from them. What a steward marks by hand stays.
7. A video with no words is asked again every month, for good.
8. DR-1765 stands: a lesson quotes only what two hearings agree on.

## Impact

Every service we have can be searched, studied and built from, in our own app, minutes after its words arrive.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Harvest, The Word | done |
| Every person | Whoever may read the words of our services | done |
| Not in the app yet | Names for the songs, from each order of service | open; re-review: 2027-01-04 |
| Not in the app yet | The 122 with no words, heard by our own machine at hours with no service | open; re-review: 2027-01-08 |
| Not in the app yet | A lesson, trivia and a clip started from a moment with one tap | open; re-review: 2027-01-06 |
| What was already there | Marking by hand, the months, the search, pipeline controls | kept |
| What could be lost | Nothing | done |
| Every road in | A new service, an old one whose words arrive late, better rules | done |
| When it fails | The page says the house could not be read, and lists the services | done |
| Who watches it | `test_harvest.py`, the 0495 smoke, loops-health, and the count on the page | done |
| Signed in as them | He taps a scripture and hears it read | open; re-review: 2027-01-02 |

## Verification

`the-harvest-comes-from-our-own-words.test.jsx`; the 0495 smoke; three of our own services read and looked at by eye.
