# DR-2643: Every video plays in the app

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** A
- **Type:** feature
**Area:** `video-links.js`, `FloatingPlayer.jsx`, `floating-player.js`
**Asked for by:** Darrell, in the build channel, 2027-01-01, 3:43 AM Central, with the list of services by month open.
**Pairs with:** DR-2484 (a link in a message plays here), DR-2587 (From the Office)

## Context

The services by month, and the links under our players, sent people out to YouTube while the same videos play in the app.

## What was measured

The months on the church’s page are lists of videos, and one is a single service. YouTube’s own player takes a list as it takes a video, and our pages already allow it.

## Decision

1. **A tap on a video link opens our player, large,** with the link’s name, Smaller and Close.
2. **A video, a whole month, or all of our channel** play the same way.
3. **One listener, where the player is,** so links written later are covered too.
4. **All five apps have the player now.**
5. **“All our videos”** stands where “Watch on YouTube” was.
6. Another channel’s page known only by its name still opens there: there is no video to play. A new tab asked for on purpose still opens.

## Impact

People stay in the app, with the Word and the rest of it beside the video.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The church home, the live bar, From the Office, Choir, lessons, Moore Divahs, the banners | done |
| Every person | Everybody, signed in or not | done |
| Not in the app yet | The Institute and the small pages that open alone have no player; a link there still leaves | open; re-review: 2027-01-08 |
| What was already there | The player that stays open from page to page | kept |
| What could be lost | A link still goes where it did if there is no player | done |
| Every road in | A tap, the keyboard, a remote | done |
| When it fails | A video its owner will not let play elsewhere says so in the player, with its own way out | done |
| Who watches it | `every-video-plays-here.test.jsx` | done |
| Signed in as them | A month played on a phone, signed out | open; re-review: 2027-01-02 |

## Verification

`every-video-plays-here.test.jsx`.
