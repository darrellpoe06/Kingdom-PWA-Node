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

// parseYoutubeFeed(xml, limit) -> [{ videoId, title, published, url, thumbnail, live?, views?, startedAt?, endedAt?, seconds?, part?, parts?, replaces? }]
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
      ...whatItIs(chunk),
    });
  }
  return foldTwins(out).slice(0, cap);
}

// What the relay says of one video (api/church-recent.js writes `<tlc:now .../>`
// into the entry) and the views the feed itself carries. A field nobody said is
// left off, never guessed.
function whatItIs(chunk) {
  const o = {};
  const views = (chunk.match(/<media:statistics[^>]*\bviews="(\d+)"/) || [])[1];
  if (views != null) o.views = Number(views);
  const now = (chunk.match(/<tlc:now\b([^>]*)\/>/) || [])[1];
  if (now == null) return o;
  const at = (k) => (now.match(new RegExp(`\\b${k}="([^"]*)"`)) || [])[1] || '';
  o.state = at('state');
  o.live = o.state === 'live';
  if (at('start')) o.startedAt = at('start');
  if (at('end')) o.endedAt = at('end');
  if (Number(at('seconds')) > 0) o.seconds = Number(at('seconds'));
  return o;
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
// CORRECTED 2027-01-01 (DR-2637). The one with 0 views that day was not an old
// copy. It was the EMPTY link YouTube makes for the next broadcast, three
// seconds after one ends, with the last title still on it. The rule written here
// ("the later posting stands") then kept the empty link of New Year's Eve and
// hid both real videos of the service. So:
//
// THE RULE. What decides is whether there is anything to watch.
//   1. A link that is only waiting is never an entry. The relay says so; when it
//      could not ask, a link nobody has watched beside a same-title video people
//      have watched is the waiting one.
//   2. A start under a minute is not a service.
//   3. Two that both streamed are two parts of one service. Both stay, in order.
//   4. Otherwise (an upload of the same message) the later posting stands.
// What is left out is carried in `replaces`, so an archive copy of it hides too.
export const TWIN_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;
/** Parts of one service begin within this of each other. */
export const PARTS_WINDOW_MS = 8 * 60 * 60 * 1000;
export const TOO_SHORT_SECONDS = 60;
const titleKey = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const timeOf = (v) => Date.parse(String((v && (v.startedAt || v.published)) || ''));
const sameMessage = (a, b) => {
  const key = titleKey(a.title);
  return !!key && key === titleKey(b.title) && Math.abs(timeOf(a) - timeOf(b)) <= TWIN_WINDOW_MS;
};

/** Is there nothing to watch at this link? `others` are the feed's entries. Pure. */
export function onlyWaiting(v, others = []) {
  if (!v || v.live) return false;
  if (v.state) return v.state === 'waiting' || (v.state === 'ended' && v.seconds > 0 && v.seconds < TOO_SHORT_SECONDS);
  return v.views === 0 && others.some((o) => o && o.videoId !== v.videoId && o.views > 0 && sameMessage(o, v));
}

// Both streamed, close together: two parts. When the relay could not ask, two
// that people have watched are kept: showing one twice is a smaller wrong than
// hiding half a service.
const twoParts = (a, b) => {
  const near = Math.abs(timeOf(a) - timeOf(b)) <= PARTS_WINDOW_MS;
  if (a.state && b.state) return near && !!a.startedAt && !!b.startedAt;
  return near && a.views > 0 && b.views > 0;
};

/** The feed with empty links left out, twice-posted messages folded, and the parts of one service numbered. Pure; order kept. */
export function foldTwins(items) {
  const all = (Array.isArray(items) ? items : []).filter((v) => v && v.videoId);
  const gone = [];
  const kept = [];
  for (const v of all) {
    if (onlyWaiting(v, all)) { gone.push(v.videoId); continue; }
    const twin = kept.find((k) => sameMessage(k, v) && !twoParts(k, v));
    if (twin) {
      // The feed is newest first, so `twin` is the later posting. If a feed ever
      // arrives out of order, the later one still stands.
      if (timeOf(v) > timeOf(twin)) {
        kept[kept.indexOf(twin)] = { ...v, replaces: [...(twin.replaces || []), twin.videoId] };
      } else {
        twin.replaces = [...(twin.replaces || []), v.videoId];
      }
      continue;
    }
    kept.push({ ...v });
  }
  for (const v of kept) {
    const parts = kept.filter((k) => k === v || (sameMessage(k, v) && twoParts(k, v))).sort((a, b) => timeOf(a) - timeOf(b));
    // A part is numbered only when YouTube has said what every one of them is: a wrong number is worse than none.
    if (parts.length > 1 && (parts.every((p) => p.state) || parts.every((p) => !p.state))) Object.assign(v, { part: parts.indexOf(v) + 1, parts: parts.length });
  }
  if (gone.length && kept.length) kept[0].replaces = [...(kept[0].replaces || []), ...gone];
  return kept;
}

/** The title a person reads: the same title twice says which part each one is. */
export function titleWithPart(v) {
  const t = String((v && v.title) || '').trim();
  return v && v.part ? `${t} · Part ${v.part}` : t;
}

/** "1 hr 17 min", "24 min", or '' when the length is not known. */
export function lengthWords(seconds) {
  const m = Math.round(Number(seconds) / 60);
  if (!(m > 0)) return '';
  const h = Math.floor(m / 60);
  return [h ? `${h} hr` : '', m % 60 ? `${m % 60} min` : ''].filter(Boolean).join(' ');
}

/** The church's own day (Champaign) a video belongs to: when it began, else when it was posted. */
export function churchDay(v) {
  const t = timeOf(v);
  return Number.isFinite(t) ? new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/Chicago' }) : null;
}

/** How long to wait before asking again: a stream's end is seen within half a minute. */
export function askAgainMs(feed, now = Date.now()) {
  const list = Array.isArray(feed) ? feed : [];
  if (list.some((v) => v && v.live)) return 20 * 1000;
  const newest = Math.max(0, ...list.map((v) => Date.parse(String((v && (v.endedAt || v.published)) || '')) || 0));
  return now - newest < 3 * 60 * 60 * 1000 ? 60 * 1000 : 5 * 60 * 1000;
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
