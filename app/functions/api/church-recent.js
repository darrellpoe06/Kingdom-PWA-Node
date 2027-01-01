// =============================================================================
// Cloudflare Pages Function — /api/church-recent (channel RSS relay for Live Worship)
// =============================================================================
// The Church tab shows the last few livestreams DIRECTLY from the channel, so they
// are always current even when the curated sermon library hasn't imported them yet
// (Darrell 2026-07-19). The source is YouTube's NO-API-KEY public feed
// https://www.youtube.com/feeds/videos.xml?channel_id=UC… — but a browser cannot
// read it cross-site (no CORS), so this same-origin proxy fetches it server-side
// and returns the raw XML. The CLIENT parses it (lib/youtube-feed.js) — this stays a
// THIN proxy (fetch + return), the same proven shape as /api/market-quote, so it
// carries no parsing that could affect the Pages build.
//
// WHAT EACH NEW VIDEO IS (DR-2637, Darrell 2027-01-01: "down to a specific second
// when it's done"). The feed names a video and never says whether it is live,
// over, or an empty link waiting for the next broadcast. So for the videos of the
// last days this asks YouTube's own public player (no key) and writes the answer
// into the entry: <tlc:now state="live|ended|waiting" start end seconds/>. A video
// it could not ask about carries nothing, and the app falls back to the feed.
//
// COST/RATE DISCIPLINE (CF edition, per market-quote): Pages Functions don't honor
// s-maxage automatically, so the Cache API holds each channel's feed: 15 seconds
// while a service is live or has just ended, else 5 minutes, for everyone.

const err = (obj, status) =>
  new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json' } });

// Standard YouTube channel id: `UC` + 22 url-safe base64 chars. We ONLY proxy a
// well-formed channel id — never an arbitrary attacker-supplied URL (SSRF guard).
const CHANNEL_ID_RE = /^UC[A-Za-z0-9_-]{22}$/;

const ASK_DAYS = 3;
const ASK_MOST = 6;
const JUST_ENDED_MS = 3 * 60 * 60 * 1000;

/** What YouTube's player says of one video, or null when it does not say. Pure. */
export function stateOf(player) {
  const vd = (player && player.videoDetails) || {};
  const when = (player && player.microformat && player.microformat.playerMicroformatRenderer
    && player.microformat.playerMicroformatRenderer.liveBroadcastDetails) || {};
  const status = player && player.playabilityStatus && player.playabilityStatus.status;
  const seconds = Number(vd.lengthSeconds) || 0;
  const start = when.startTimestamp || '';
  const end = when.endTimestamp || '';
  if (when.isLiveNow === true) return { state: 'live', start, end: '', seconds: 0 };
  if (end) return { state: 'ended', start, end, seconds };
  if (vd.isUpcoming === true || status === 'LIVE_STREAM_OFFLINE') return { state: 'waiting', start: '', end: '', seconds: 0 };
  if (seconds > 0) return { state: 'ended', start, end, seconds };
  return null;
}

async function askOnce(id) {
  try {
    const r = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ videoId: id, context: { client: { clientName: 'WEB', clientVersion: '2.20261201.00.00', hl: 'en', gl: 'US' } } }),
      signal: AbortSignal.timeout(4000),
    });
    return r.ok ? stateOf(await r.json()) : null;
  } catch {
    return null;
  }
}

// What is over does not change, so once YouTube has said it, it is remembered
// and not asked again (DR-2646). New Year's Day at 11:00 AM YouTube did not
// answer for a moment, and a five-second start became "Part 2" of a service.
const MEMORY = 'https://poetech.us/_video-facts/';
/** Ask once, and once more when nothing came; an ended video's answer is kept a month. */
export async function askOne(id, { memory = caches.default, ask = askOnce } = {}) {
  const key = new Request(`${MEMORY}${id}`);
  const had = await memory.match(key).catch(() => null);
  if (had) return had.json();
  const s = (await ask(id)) || (await ask(id));
  if (s && s.state === 'ended' && s.seconds > 0)
    await memory.put(key, new Response(JSON.stringify(s), { headers: { 'Cache-Control': 'public, max-age=2592000' } })).catch(() => null);
  return s;
}

const safe = (v) => String(v).replace(/[^\w:+.-]/g, '');

/** The feed with what each recent video is written into its entry, and how long that may be held. */
export async function withStates(xml, { now = Date.now(), ask = askOne } = {}) {
  const parts = String(xml || '').split(/(?=<entry\b)/);
  let asked = 0;
  let fresh = false;
  const out = await Promise.all(parts.map(async (e) => {
    const id = (e.match(/<yt:videoId>\s*([\w-]{6,20})\s*</) || [])[1];
    const at = Date.parse((e.match(/<published>\s*([^<]+?)\s*</) || [])[1] || '');
    if (!id || !(now - at < ASK_DAYS * 86400000) || asked >= ASK_MOST) return e;
    asked += 1;
    const s = await ask(id);
    if (!s) {
      fresh = true; // not answered: nobody is left with this guess for five minutes
      return e;
    }
    if (s.state === 'live' || now - Date.parse(s.end || '') < JUST_ENDED_MS) fresh = true;
    return e.replace('</entry>', `<tlc:now state="${safe(s.state)}" start="${safe(s.start)}" end="${safe(s.end)}" seconds="${Number(s.seconds) || 0}"/></entry>`);
  }));
  return { xml: out.join('').replace('<feed ', '<feed xmlns:tlc="https://poetech.us/ns/church" '), hold: fresh ? 15 : 300 };
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const channel = String(url.searchParams.get('channel') || '').trim();
  if (!CHANNEL_ID_RE.test(channel)) return err({ error: 'bad-channel' }, 400);

  const cache = caches.default;
  const cacheKey = new Request(url.toString(), { method: 'GET' });
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channel)}`;
  let upstream;
  try {
    upstream = await fetch(feedUrl, {
      headers: { 'User-Agent': 'PoeTech-FamilyOS/1.0 (+https://poetech.us)' },
    });
  } catch {
    return err({ error: 'youtube-unreachable' }, 502);
  }
  if (!upstream.ok) return err({ error: `youtube-${upstream.status}` }, 502);

  const { xml, hold } = await withStates(await upstream.text());
  const resp = new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/atom+xml; charset=utf-8',
      'Cache-Control': `public, max-age=0, s-maxage=${hold}`,
    },
  });
  context.waitUntil(cache.put(cacheKey, resp.clone()));
  return resp;
}
