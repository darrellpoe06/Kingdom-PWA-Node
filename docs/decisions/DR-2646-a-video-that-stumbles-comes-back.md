# DR-2646: A video that does not load comes back by itself

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** A
- **Type:** bug
**Area:** `VideoSkip.jsx`, `church-recent.js`, `youtube-feed.js`, `youtube-embed-control.js`
**Asked for by:** Darrell, in the build channel, 2027-01-01, 11:00 AM Central, with a picture of The Word.
**Pairs with:** DR-2637 (every part of a service plays)

## Context

The Word opened on a gray box under “Part 3”. There are two parts. A few minutes later the same page played and said Part 2.

## What was measured

Two things failed together for a moment, both at YouTube: it did not say what each video was, and it did not send the player. Our relay then held its guess for five minutes, and a start of five seconds was counted as a part. Nothing on the page tried again.

## Decision

1. **What is over is remembered.** Once YouTube has said how long an ended video is, it is not asked again for a month.
2. **No answer is asked for again at once,** and the guess is held 15 seconds, not five minutes.
3. **No part is numbered** while one of them is not known.
4. **A player that does not answer is loaded again by itself once.** After that it says so, with “Try again”.
5. **The skip buttons now work for the months too:** they were speaking to the wrong one of YouTube’s two addresses.

## Impact

Sunday’s service does not depend on one answer from YouTube.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The church home, The Word, the large player in all five apps | done |
| Every person | Everybody | done |
| Not in the app yet | The choir’s and lessons’ own players have no retry yet | open; re-review: 2027-01-08 |
| What was already there | The skip buttons; the same feed and the same rules for what is left out | kept |
| What could be lost | A video that is playing is never reloaded | done |
| Every road in | A slow phone, a weak signal, a refusal by YouTube | done |
| When it fails | It says YouTube did not send the video, with Try again | done |
| Who watches it | `a-video-that-stumbles-comes-back.test.jsx` | done |
| Signed in as them | The Word opened on a phone | open; re-review: 2027-01-02 |

## Verification

`a-video-that-stumbles-comes-back.test.jsx`.
