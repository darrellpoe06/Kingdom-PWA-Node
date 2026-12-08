// @vitest-environment node
//
// youtube-feed — parse the channel's no-key public RSS into recent videos so the
// Church tab shows the last livestreams straight from the channel (Darrell
// 2026-07-19). Proven-to-catch: real feed shape yields id+title+thumb, newest-first,
// capped; entity-encoded titles decode; garbage yields [] (render nothing, never throw).
import { describe, it, expect } from 'vitest';
import { parseYoutubeFeed, youtubeThumb } from '../lib/youtube-feed.js';

const FEED = `<?xml version="1.0"?>
<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015" xmlns="http://www.w3.org/2005/Atom">
  <title>The Love Corner</title>
  <entry>
    <id>yt:video:AAAAAAAAAAA</id>
    <yt:videoId>AAAAAAAAAAA</yt:videoId>
    <title>Sunday Worship &amp; The Word 7/19</title>
    <published>2026-07-19T15:00:00+00:00</published>
  </entry>
  <entry>
    <id>yt:video:BBBBBBBBBBB</id>
    <yt:videoId>BBBBBBBBBBB</yt:videoId>
    <title>Wednesday Bible Study</title>
    <published>2026-07-16T18:00:00+00:00</published>
  </entry>
  <entry>
    <yt:videoId>CCCCCCCCCCC</yt:videoId>
    <title>Prev Sunday</title>
    <published>2026-07-12T15:00:00+00:00</published>
  </entry>
</feed>`;

describe('parseYoutubeFeed', () => {
  it('pulls id, title, published, url, thumbnail — newest-first', () => {
    const vids = parseYoutubeFeed(FEED, 5);
    expect(vids).toHaveLength(3);
    expect(vids[0].videoId).toBe('AAAAAAAAAAA');
    expect(vids[0].title).toBe('Sunday Worship & The Word 7/19'); // &amp; decoded
    expect(vids[0].url).toBe('https://www.youtube.com/watch?v=AAAAAAAAAAA');
    expect(vids[0].thumbnail).toBe('https://i.ytimg.com/vi/AAAAAAAAAAA/mqdefault.jpg');
    expect(vids.map((v) => v.videoId)).toEqual(['AAAAAAAAAAA', 'BBBBBBBBBBB', 'CCCCCCCCCCC']);
  });
  it('caps at the requested limit (last 5 below the current)', () => {
    expect(parseYoutubeFeed(FEED, 2).map((v) => v.videoId)).toEqual(['AAAAAAAAAAA', 'BBBBBBBBBBB']);
  });
  it('returns [] for empty/garbage — the strip renders nothing, never throws', () => {
    expect(parseYoutubeFeed('', 5)).toEqual([]);
    expect(parseYoutubeFeed('<html>not a feed</html>', 5)).toEqual([]);
    expect(parseYoutubeFeed(null, 5)).toEqual([]);
  });
  it('youtubeThumb is null for a missing id (no broken image)', () => {
    expect(youtubeThumb('')).toBeNull();
    expect(youtubeThumb('XYZ')).toBe('https://i.ytimg.com/vi/XYZ/mqdefault.jpg');
  });
});

// One message, one entry (Darrell 2026-12-07). The two ids, titles and stamps
// below are the channel's own feed as read that day.
import { foldTwins, replacedIds } from '../lib/youtube-feed.js';
import { withChannelRows } from '../lib/the-word-channel-rows.js';
import { wordLatest } from '../lib/word-latest.js';

describe('a message the church posted twice is one entry', () => {
  const T = '"Different Season - Same God!" - Bishop Lloyd E. Gwin';
  const upload = { videoId: 'xjzBSUYEYzc', title: T, published: '2026-12-07T06:41:00+00:00' };
  const stream = { videoId: 'aRYQsQ7zyGY', title: T, published: '2026-12-06T20:22:00+00:00' };
  const earlier = { videoId: '51M_XIVz6cU', title: '12- 2 -26 BISHOP LLOYD E. GWIN "A SECOND TOUCH OR ANOTHER TOUCH"', published: '2026-12-02T22:42:00+00:00' };

  it('keeps the later posting and names the one it replaces', () => {
    const out = foldTwins([upload, stream, earlier]);
    expect(out.map((v) => v.videoId)).toEqual(['xjzBSUYEYzc', '51M_XIVz6cU']);
    expect(out[0].replaces).toEqual(['aRYQsQ7zyGY']);
    expect([...replacedIds(out)]).toEqual(['aRYQsQ7zyGY']);
  });
  it('keeps the later posting even when the feed arrives out of order', () => {
    const out = foldTwins([stream, upload]);
    expect(out.map((v) => v.videoId)).toEqual(['xjzBSUYEYzc']);
    expect(out[0].replaces).toEqual(['aRYQsQ7zyGY']);
  });
  it('proven to catch: the same title weeks apart is two services, and a different title is never folded', () => {
    const again = { ...stream, videoId: 'ZZZZZZZZZZZ', published: '2026-11-01T20:00:00+00:00' };
    expect(foldTwins([upload, again]).length).toBe(2);
    expect(foldTwins([upload, earlier]).length).toBe(2);
    expect(
      foldTwins([
        { videoId: 'a1a1a1a', title: '', published: upload.published },
        { videoId: 'b2b2b2b', title: '', published: upload.published },
      ]).length
    ).toBe(2);
  });
  it('the parser folds before it caps, so the twin never takes a slot', () => {
    const entry = (v) =>
      `<entry><yt:videoId>${v.videoId}</yt:videoId><title>${v.title.replace(/"/g, '&quot;')}</title><published>${v.published}</published></entry>`;
    const xml = `<feed>${[upload, stream, earlier].map(entry).join('')}</feed>`;
    expect(parseYoutubeFeed(xml, 2).map((v) => v.videoId)).toEqual(['xjzBSUYEYzc', '51M_XIVz6cU']);
  });
  it('The Word leads with the kept posting, and the library lists the message once even when the archive holds the stream', () => {
    const feed = foldTwins([upload, stream, earlier]);
    expect(wordLatest(feed).video.videoId).toBe('xjzBSUYEYzc');
    const archive = [{ id: 'row-1', videoId: 'aRYQsQ7zyGY', title: 'Different Season - Same God!', serviceDate: '2026-12-06' }];
    const rows = withChannelRows(archive, feed);
    expect(rows.filter((r) => /different season/i.test(r.title)).map((r) => r.videoId)).toEqual(['xjzBSUYEYzc']);
  });
});
