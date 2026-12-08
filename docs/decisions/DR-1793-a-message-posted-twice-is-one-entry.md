# DR-1793: A message the church posted twice is one entry

**Date:** 2026-12-07
**Status:** Accepted
**Tier:** A (one pure fold in the channel-feed parser and its use in the library list; display only, no data changed)
**Type:** fix
**Area:** `app/src/lib/youtube-feed.js` (`foldTwins`, `replacedIds`, `parseYoutubeFeed`), `app/src/lib/the-word-channel-rows.js` (`withChannelRows`), `app/src/__tests__/youtube-feed.test.js`
**Sent in by:** Darrell, 2026-12-07: "We also have the livestream link in as a latest word from the church and the actual one we want to see there... why and how are there two?"

## Context

The newest message from the church stood in the app twice.

## What was measured

The channel's own feed, read 2026-12-07, holds "Different Season - Same God!" - Bishop Lloyd E. Gwin twice:

- `aRYQsQ7zyGY`, published 2026-12-06 20:22Z, 0 views: the Sunday livestream.
- `xjzBSUYEYzc`, published 2026-12-07 06:41Z, 270 views: the message as the church posts it each week. The 2026-11-30 and 2026-11-16 Sunday messages were posted at the same hour.

Why there were two: the church put the same message on its channel twice, and the feed lists every video. How both reached the screen: `parseYoutubeFeed` returned every entry, and `withChannelRows` made a row of each.

## Decision

1. **Two feed entries with the same title, published within three days of each other, are one message.** The later posting is kept and carries the earlier one's id in `replaces`. The earlier is left out. The fold runs before the feed is capped, so the twin never takes a slot.
2. **The library follows the feed.** An archive row for a video the feed has replaced is left out of the list, so the message shows once even when the archive holds the livestream.
3. **A title used again weeks later is a different service** and is kept. An untitled entry is never folded.

## Impact

The Word, the Church tab and the arrivals watch all read `parseYoutubeFeed`, so each shows the message once, on the church's own posting.

## Not done here

The archive table still holds both rows. Once the pair leaves the feed's newest fifteen, the library list has only the archive to go by and would show both again. The lasting fix is the same fold on the NAS when it carries channel videos into the archive. `re-review: 2026-12-14`.

## Verification

- `youtube-feed.test.js`, 9 tests, 5 new, on the two real ids and stamps: the later posting is kept in feed order and out of order; The Word leads with it; the library lists the message once when the archive holds the stream. Proven to catch: the same title weeks apart stays two, and a different title is never folded.
- After merge: open The Word; the latest message is the 270-view posting and the list under it shows the title once.
