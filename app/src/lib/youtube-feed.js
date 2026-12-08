// =============================================================================
// youtube-feed — parse a channel's public RSS/Atom feed into recent videos
// =============================================================================
// The Church tab shows the last few livestreams DIRECTLY from the channel, so they
// are ALWAYS current even when the curated sermon library hasn't imported them yet
// (Darrell 2026-07-19: "sometimes that other tab will not have the last or previous
// 5 livestreams... I always see the livestreams... I want them so whenever the
// other tab pulls it in it'll be there too"). The source is YouTube's NO-API-KEY
// public feed https://www.youtube.com/feeds/videos.xml?channel_id=UC… — fetched by
// the same-origin /api/church-recent proxy (a browser can't read it cross-site), so
// no vendor key and no quota. This is the pure parser for the client; deterministic.
// =============================================================================

// Thumbnail for a video id — YouTube's always-present medium still, no API key and
// no third-party tracker (same host the sermon library already uses).
export function youtubeThumb(videoId) {
  const id = String(videoId || '').trim();
  return id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : null;
}

// parseYoutubeFeed(xml, limit) -> [{ videoId, title, published, url, thumbnail, replaces? }]
// newest-first (the feed's own order), at most `limit` entries. Returns [] on
// empty/garbage input — the caller renders nothing rather than throwing. Pure.
export function parseYoutubeFeed(xml, limit = 5) {
  const text = String(xml || '');
  if (!text.includes('<entry')) return [];
  const cap = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : 5;
  const out = [];
  // Split on entry boundaries; each <entry>…</entry> is one video.
  const entries = text.split(/<entry\b/).slice(1);
  for (const chunk of entries) {
    const videoId = (chunk.match(/<yt:videoId>\s*([\w-]{6,})\s*<\/yt:videoId>/) || [])[1]
      || (chunk.match(/<id>\s*yt:video:([\w-]{6,})\s*<\/id>/) || [])[1]
      || null;
    if (!videoId) continue;
    const rawTitle = (chunk.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1] || '';
    const title = decodeEntities(rawTitle).trim();
    const published = (chunk.match(/<published>\s*([^<]+?)\s*<\/published>/) || [])[1] || '';
    out.push({
      videoId,
      title,
      published,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      thumbnail: youtubeThumb(videoId),
    });
  }
  return foldTwins(out).slice(0, cap);
}

// ONE MESSAGE, ONE ENTRY (Darrell 2026-12-07: "We also have the livestream link
// in as a latest word from the church and the actual one we want to see
// there... why and how are there two?"). MEASURED on the channel's own feed
// that day: "Different Season - Same God!" - Bishop Lloyd E. Gwin stood in it
// TWICE, aRYQsQ7zyGY (published 2026-12-06 20:22Z, the Sunday livestream, 0
// views) and xjzBSUYEYzc (published 2026-12-07 06:41Z, the message as the
// church posts it every week, 270 views). The feed lists every video, and
// every surface showed each one.
//
// THE RULE. Two entries with the same title, published within three days of
// each other, are one message posted twice. The LATER posting is the one the
// church means to stand (it is the weekly upload; the earlier is the stream it
// was cut from), so the newer entry is kept and carries the older one's id in
// `replaces`, and the older is left out. A title used again weeks later is a
// different day's service and is kept.
export const TWIN_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;
const titleKey = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** The feed with each twice-posted message folded into its newest entry. Pure; order kept. */
export function foldTwins(items) {
  const kept = [];
  for (const v of Array.isArray(items) ? items : []) {
    if (!v || !v.videoId) continue;
    const key = titleKey(v.title);
    const at = Date.parse(String(v.published || ''));
    const twin = key
      ? kept.find((k) => {
          const kAt = Date.parse(String(k.published || ''));
          return titleKey(k.title) === key && Number.isFinite(at) && Number.isFinite(kAt) && Math.abs(kAt - at) <= TWIN_WINDOW_MS;
        })
      : null;
    if (twin) {
      // The feed is newest first, so `twin` is the later posting. If a feed ever
      // arrives out of order, the later one still stands.
      const twinAt = Date.parse(String(twin.published || ''));
      if (at > twinAt) {
        const i = kept.indexOf(twin);
        kept[i] = { ...v, replaces: [...(twin.replaces || []), twin.videoId] };
      } else {
        twin.replaces = [...(twin.replaces || []), v.videoId];
      }
      continue;
    }
    kept.push({ ...v });
  }
  return kept;
}

/** Every video id a folded feed left out, as a Set. */
export function replacedIds(feed) {
  const out = new Set();
  for (const v of Array.isArray(feed) ? feed : []) for (const id of (v && v.replaces) || []) out.add(id);
  return out;
}

// Minimal XML/HTML entity decode for feed titles (they carry &amp; &#39; etc.).
function decodeEntities(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#3[49];/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
}
