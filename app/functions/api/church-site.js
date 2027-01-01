// =============================================================================
// Cloudflare Pages Function — /api/church-site (the church's own website, read
// into the app; DR-1550)
// =============================================================================
// Darrell 2026-11-18: "The Love Corner App should be able to get the latest
// data from the website... announcements... upcoming events... Without needing
// to go to the site!!!! Pull in the new information for those using the app."
//
// The church office publishes on its Weebly site (read by church-site-probe.yml
// from a runner on 2026-11-18): the month's calendar as one picture on
// /calendar.html, the Letters from BG as a picture, the current events as
// flyers in a slideshow, the service times as text on the home page. No feed,
// no API. A browser cannot read the site cross-origin, so this same-origin
// relay does, the proven shape of /api/church-recent: fetch, trim, return.
//
//   ?page=<a name in PAGES>[&older=2]  (older: an earlier page of the trivia or the Bible reading)
//       → JSON { page, url, fetchedAt, html, images }: the page's content
//         region (from the Weebly content div to its footer) and every
//         picture the page names under its own /uploads/, in the order found.
//         The CLIENT parses (lib/church-site.js); this stays string slicing.
//   ?asset=/uploads/6/0/6/7/6067835/<name>.jpg
//       → the picture itself, so the app only ever talks to poetech.us.
//
// SSRF guard: ONE fixed host; a page only from the list; an asset only under
// that site's /uploads/ path with a picture extension. Every upstream call is
// bounded by a timeout. The Cache API holds a page ten minutes and a picture
// a day, so what the office changes is here within ten minutes (Darrell 2026-12-31, DR-2587). When the site turns a
// reader away, the last page read stands in for up to a day and says when it was read. Nothing is written anywhere.
// =============================================================================

export const SITE_HOST = 'www.thechurchofthelivinggod.com';
export const PAGES = Object.freeze({
  home: '/',
  calendar: '/calendar.html',
  'current-events': '/current-events.html',
  'previous-events': '/previous-events.html',
  'letters-from-bg': '/letters-from-bg.html',
  // What the office keeps putting up that the app never read (DR-2587).
  'class-points': '/bible-study-class-points1.html',
  trivia: '/trivia',
  'bible-reading': '/bible-reading-challenge-2026',
  broadcasts: '/broadcast.html',
  serve: '/ministry-opportunities.html',
  openings: '/employment-opportunities.html',
  creed: '/givers-creed.html',
});
/** The pages that are kept as posts, newest first, with older ones on pages of their own. */
export const POST_PAGES = Object.freeze({ trivia: '/trivia', 'bible-reading': '/bible-reading-challenge-2026' });
export const PAGE_TTL_S = 600;
export const LAST_GOOD_S = 86400;
export const ASSET_TTL_S = 86400;
export const TIMEOUT_MS = 8000;
export const MAX_ASSET_BYTES = 12 * 1024 * 1024;
const UA = 'PoeTech-LoveCorner/1.0 (+https://poetech.us)';
const UPLOADS_RE = /\/uploads\/[0-9]\/[0-9]\/[0-9]\/[0-9]\/[0-9]+\/[A-Za-z0-9._\-/]+\.(?:jpe?g|png|gif|webp)(?:\?[0-9]*)?/gi;

const err = (obj, status) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json' } });

/** The upstream URL for a listed page, or null for anything else. */
export function pageUrl(page, older = null) {
  const name = String(page || '');
  const back = older === null ? 0 : /^\d{1,3}$/.test(String(older)) ? Number(older) : -1;
  if (back) return back > 1 && Object.hasOwn(POST_PAGES, name) ? `https://${SITE_HOST}${POST_PAGES[name]}/previous/${back}` : null;
  const path = Object.hasOwn(PAGES, name) ? PAGES[name] : null;
  return path ? `https://${SITE_HOST}${path}` : null;
}

/** The upstream URL for a picture under the site's own uploads, or null. */
export function assetUrl(asset) {
  const s = String(asset || '');
  if (s.length > 300 || !/^\/uploads\/[0-9]\/[0-9]\/[0-9]\/[0-9]\/[0-9]+\/[A-Za-z0-9._\-/]+\.(?:jpe?g|png|gif|webp)$/i.test(s)) return null;
  if (s.includes('..') || s.includes('//')) return null;
  return `https://${SITE_HOST}${s}`;
}

/**
 * The content region of a Weebly page: from its content div to its footer,
 * scripts and styles dropped. A page without the div is returned whole (a
 * redesign still reaches the client, which then finds what it can).
 */
export function contentRegion(html) {
  const s = String(html || '');
  const start = s.search(/<div[^>]+id="wsite-content"/i);
  let region = start >= 0 ? s.slice(start) : s;
  const end = region.search(/<div[^>]+(id="footer"|class="[^"]*(wsite-footer|footer-wrap)[^"]*")/i);
  if (end > 0) region = region.slice(0, end);
  return region
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .slice(0, 200000);
}

/** Every picture a page names under the site's own uploads, unique, in order; icons and the editor's logo left out. */
export function uploadPictures(html) {
  const out = [];
  const seen = new Set();
  for (const m of String(html || '').matchAll(UPLOADS_RE)) {
    const path = m[0].replace(/\?.*$/, '');
    if (/\/published\/icons8|\/editor\/|\/background-images\/|na-logo/i.test(path) || seen.has(path)) continue;
    seen.add(path);
    out.push(path);
  }
  return out;
}

/**
 * Every flyer in the page's slideshow, in the office's own order, newest first
 * (DR-2267). The slideshow names its pictures inside a script, without the
 * /uploads/ in front, so only the first of 26 was ever read.
 */
export function slideshowPictures(html) {
  const s = String(html || '');
  const out = [];
  for (const at of s.matchAll(/wSlideshow\.render\(/g)) {
    const show = s.slice(at.index, at.index + 60000).split('</script>')[0];
    for (const m of show.matchAll(/"url":"([0-9/]+\/[A-Za-z0-9._\-/]+\.(?:jpe?g|png|gif|webp))"/gi)) {
      const path = `/uploads/${m[1]}`;
      if (assetUrl(path) && !out.includes(path)) out.push(path);
    }
  }
  return out.slice(0, 60);
}

async function cached(context, key, make, ttl, keepLast = 0) {
  const cache = caches.default;
  const req = new Request(key, { method: 'GET' });
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await make();
  if (res.status === 200) {
    const copy = new Response(res.clone().body, res);
    copy.headers.set('Cache-Control', `public, max-age=${Math.min(60, ttl)}, s-maxage=${ttl}`);
    context.waitUntil(cache.put(req, copy.clone()));
    if (keepLast) {
      const last = new Response(copy.clone().body, copy);
      last.headers.set('Cache-Control', `public, s-maxage=${keepLast}`);
      context.waitUntil(cache.put(new Request(`${key}&last=1`, { method: 'GET' }), last));
    }
    return copy;
  }
  const last = keepLast ? await cache.match(new Request(`${key}&last=1`, { method: 'GET' })) : null;
  if (!last) return res;
  const stood = new Response(last.body, last);
  stood.headers.set('Cache-Control', 'public, max-age=60');
  return stood;
}

/**
 * The flyers the church deleted from its calendar or took off an event (DR-2641). Its website still has
 * them, so they are left out of what the app reads from there. Asked for at most once a minute; if the
 * house does not answer, the last list stands, and a page is never held up for it.
 */
const REFUSED = { at: 0, list: [] };
export async function refusedPictures(env, go = fetch, now = Date.now()) {
  const base = String((env && env.SUPABASE_URL) || '').trim().replace(/\/+$/, '');
  const key = String((env && env.SUPABASE_SERVICE_KEY) || '').trim();
  if (!base || !key || now - REFUSED.at < 60000) return REFUSED.list;
  REFUSED.at = now;
  try {
    const r = await go(`${base}/rest/v1/rpc/calendar_refused_pictures`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ p_slug: 'colg' }),
      signal: AbortSignal.timeout(3000),
    });
    const list = r.ok ? await r.json() : null;
    if (Array.isArray(list)) REFUSED.list = list.filter((x) => typeof x === 'string');
  } catch {
    /* the last list stands */
  }
  return REFUSED.list;
}
// The site keeps one picture in two sizes: name.jpg and name_orig.jpg.
const oneName = (p) => String(p || '').toLowerCase().replace(/_orig(\.[a-z]+)$/, '$1');
/** A page with the refused pictures taken out of its lists and its words. Pure. */
export function withoutRefused(body, refused) {
  const no = new Set((refused || []).map(oneName));
  if (!no.size || !body) return body;
  const keep = (p) => !no.has(oneName(p));
  const html = String(body.html || '').replace(/<img\b[^>]*>/gi, (tag) => {
    const src = (tag.match(UPLOADS_RE) || [])[0];
    return src && !keep(src.replace(/\?.*$/, '')) ? '' : tag;
  });
  return { ...body, html, images: (body.images || []).filter(keep), slides: (body.slides || []).filter(keep) };
}

async function upstream(url, accept) {
  return fetch(url, { headers: { 'User-Agent': UA, accept }, signal: AbortSignal.timeout(TIMEOUT_MS) });
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const page = url.searchParams.get('page');
  const asset = url.searchParams.get('asset');
  if (asset != null) {
    const target = assetUrl(asset);
    if (!target) return err({ error: 'bad-asset' }, 400);
    return cached(
      context,
      `${url.origin}/api/church-site?asset=${encodeURIComponent(asset)}`,
      async () => {
        let up;
        try {
          up = await upstream(target, 'image/*');
          // The site keeps a picture in more than one size, and lets one of them go: the other is asked for (DR-2630).
          const other = /_orig(\.[a-z]+)$/i.test(target) ? target.replace(/_orig(\.[a-z]+)$/i, '$1') : target.replace(/(\.[a-z]+)$/i, '_orig$1');
          if (up.status === 404) up = await upstream(other, 'image/*');
        } catch {
          return err({ error: 'site-unreachable' }, 502);
        }
        if (!up.ok) return err({ error: `site-${up.status}` }, 502);
        const type = up.headers.get('content-type') || '';
        const len = Number(up.headers.get('content-length') || 0);
        if (!/^image\//i.test(type) || len > MAX_ASSET_BYTES) return err({ error: 'not-a-picture' }, 502);
        return new Response(up.body, { status: 200, headers: { 'Content-Type': type, 'Cache-Control': `public, max-age=${ASSET_TTL_S}` } });
      },
      ASSET_TTL_S
    );
  }
  const older = url.searchParams.get('older');
  const target = pageUrl(page, older);
  if (!target) return err({ error: 'bad-page' }, 400);
  const read = await cached(
    context,
    `${url.origin}/api/church-site?page=${encodeURIComponent(page)}&older=${older || ''}&shape=2`,
    async () => {
      let up;
      try {
        up = await upstream(target, 'text/html');
      } catch {
        return err({ error: 'site-unreachable' }, 502);
      }
      if (!up.ok) return err({ error: `site-${up.status}` }, 502);
      const html = await up.text();
      const body = { page, url: target, fetchedAt: new Date().toISOString(), html: contentRegion(html), images: uploadPictures(html), slides: slideshowPictures(html) };
      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': `public, max-age=${PAGE_TTL_S}` },
      });
    },
    PAGE_TTL_S,
    LAST_GOOD_S
  );
  const refused = read.status === 200 ? await refusedPictures(context.env) : [];
  if (!refused.length) return read;
  return new Response(JSON.stringify(withoutRefused(await read.json(), refused)), { status: 200, headers: read.headers });
}
