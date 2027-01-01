# DR-2637: Every part of a service plays, and an empty link never does

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (the church home's player, The Word, the live bar and one relay)
- **Type:** bug fix
**Area:** `app/functions/api/church-recent.js`, `app/src/lib/youtube-feed.js`, `app/src/lib/channel-watch.js`, `ChurchHome.jsx`, `LiveWorshipBar.jsx`, `Pulpit.jsx`, `WordLatestMessage.jsx`, `the-word-channel-rows.js`, `arrivals.js`
**Asked for by:** Darrell, in the build channel, 2027-01-01 3:01 AM Central.
**Pairs with:** DR-1427, DR-1506, DR-1045, DR-0076. Corrects the same-title rule of 2026-12-07.

## Context

Hours after the New Year's Eve service, neither of its videos was in the church app. An empty livestream link stood at the top. He asked for both videos, for the end of a stream to be known to the second, and for people to watch in the Love Corner app.

## What was measured

The channel's own feed at 3:03 AM, and YouTube's word on each video:

| video | what it is |
| --- | --- |
| `Dk2lzZQHmrY` | streamed 10:25:14 to 10:49:01 PM, 24 minutes, 207 views |
| `he_MWyZE6A0` | a start of 5 seconds |
| `t5mr1YIVMHg` | streamed 11:02:11 PM to 12:18:46 AM, 1 hour 17 minutes, 175 views |
| `TsGnds6j8YU` | empty, waiting; made at 12:18:49 AM, three seconds after the end, with the same title, 0 views |

Our rule said that of two videos with one title, the later stands. So it kept the empty link and hid both real ones. The case that rule was written for had the same cause: `aRYQsQ7zyGY` had 0 views on December 7 and carried the December 13 service a week later.

## Decision

1. **What decides is whether there is anything to watch.** An empty link and a start under a minute are never shown, and an archive copy of one hides too.
2. **Two streams with one title are two parts**, shown as Part 1 and Part 2. An upload of the same message still replaces the earlier copy.
3. **The relay asks YouTube what each video of the last three days is:** live, ended or waiting, with the second it began and ended. No key, no cost. If YouTube does not say, views decide.
4. **The app keeps asking:** every 20 seconds while live, every minute for three hours after, every five minutes else, and at once when it comes to the front. One watch for all screens; it rests when the app is not on screen.
5. **The live bar follows YouTube's word.** It is up on any night the church is live, and gone when the stream ends. The published times decide only when YouTube could not be asked.
6. **A service belongs to the church's own day** (Champaign): both parts are December 31.
7. A newer video never takes the player from someone who is watching.

## Impact

People watch the service here the moment it ends, and the live link never leads to nothing.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Church home player and lists, The Word and its months, the live bar, the bell | done |
| Every person | Visitor, member, leader: the same videos | done |
| Not in the app yet | The choir’s part is in a local copy at the church and is joined with him | open; re-review: 2027-01-08 |
| What was already there | An upload of the same message still replaces the earlier copy | kept |
| What could be lost | Nothing: an empty link is hidden, never a video | done |
| Every road in | The channel’s feed, our own archive, the published times | done |
| When it fails | YouTube does not say what a video is: its views decide, and the last reading stays | done |
| Who watches it | `every-part-of-a-service-plays.test.jsx` | done |
| Signed in as them | A visitor and a member on the live app, after it lands | open; re-review: 2027-01-01 |

## Verification

`every-part-of-a-service-plays.test.jsx` runs that night's real feed through the relay, the reader, The Word, the bell and the live bar.
