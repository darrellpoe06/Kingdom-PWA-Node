# DR-2452: The app opens from what is on the phone

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell, at 12:09 CT
- **Extends:** DR-0125 (the site's own witness), DR-0781 (the live build's name), DR-1032 and DR-1053 (a read that could not be made is not a no), DR-2451 (the bus ministry)
- **Word:** Matthew 25:4; Proverbs 21:20

## Context

On a weak signal at church, Darrell asked why the app waits on the network. He wants to use whatever is physically on the phone, and use it quickly.

## What was measured

A signed-in phone was run against a stand-in database, then the server was switched off. Seconds until the screen's own words showed:

| Screen | No signal, before | No signal, after | Server never answers, after |
| --- | --- | --- | --- |
| Home | 1.1 | 1.0 | 3.8 |
| Bus Ministry | did not open in 40 | 2.9 | 6.4 |
| Classes | did not open in 40 | 2.4 | 4.8 |
| Scripture | 1.1 | 0.4 | 3.2 |
| Learn | 1.2 | 1.2 | 4.0 |

- A tab never opened before did not open at all. After: 1.6 seconds, and 4.6 for the bus page with an expired sign-in.
- The "server never answers" case was not measured before the change.
- An update cleared the app's saved copy before the new one was complete.
- The rest of the app is 228 files, 4.2 MB as sent.

## Impact

Everyone who opens any of the apps on a weak signal; first, the church on a Sunday.

## Decision

1. **The page gets three seconds from the network, then the phone's copy opens.** A good signal is always used first, so nobody is left on an old version.
2. **An update never leaves the phone empty.** The old version stays until the new one can start by itself. Files that did not change are carried over, not fetched again.
3. **The phone keeps the rest of the app** 20 seconds after it settles. On Wi-Fi, all of it. On cellular or with Data Saver, only the tabs this person has opened. Where the phone will not say which it is on, all of it once a day.
4. **Who you are and what you may open is kept** for 14 days, for the person signed in, and cleared at sign-out. A kept yes opens the page; a kept no never closes one. The database still decides every read and every change.
5. **The bus roster and the classes list are kept** and shown at once, with a line saying when they were last read. They refresh by themselves when the signal is back.
6. **What is kept is named, one thing at a time.** Counseling, the vault, bank and money records are not kept by this.
7. A server that could not be reached, or a sign-in that ran out, is no answer. It is not a refusal.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| A change made with no signal is refused, not held to send later | agent | open: hold it, show it as waiting, send it once; re-review: 2027-01-03 |
| Only the bus and the classes keep their lists; the other tabs open and then need the signal for their rows | agent | open: the calendar, prayer and people next; re-review: 2027-01-03 |
| The first screen loads about 16 MB as sent, most of it lessons | agent | open: load a lesson when it is opened; re-review: 2027-01-05 |
| Measured in a browser sized like a phone, not on his phone | Darrell | open: he opens Bus Ministry in airplane mode; re-review: 2026-12-29 |

## Verification

`the-app-works-with-no-signal.test.js` and `the-old-copy-stays-until-the-new-one-can-start.test.js`, which runs the real worker file through a good update, one cut off part way, and a signal that hangs.
