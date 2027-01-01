// =============================================================================
// flyer-page -- /lovecorner/flyer/<code> answers as the flyer, then opens it in
// the Love Corner app (DR-2638)
// =============================================================================
// The text shows the flyer's picture and name; the tap opens the app on its day
// with the flyer up, no sign-in. It asks the house for what the open calendar
// already shows anybody (community_calendar, 0488) for that one day.
// FAIL-SAFE: whatever goes wrong, the link still opens the church calendar.
// =============================================================================
import { FLYER_ROAD, flyerLanding, isFlyer, readFlyerCode } from '../../src/lib/flyer-link.js';
import { assetUrl } from '../api/church-site.js';

const MARK = '/lovecorner-icon-512.png';
const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const str = (v) => (typeof v === 'string' ? v.trim() : '');

/** "Sunday, January 3, 2027" */
export function dayWords(day) {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

async function findIt(env, want, go) {
  const base = str(env && env.SUPABASE_URL).replace(/\/+$/, '');
  const key = str(env && env.SUPABASE_ANON_KEY) || str(env && env.VITE_SUPABASE_ANON_KEY);
  if (!base || !key) return null;
  try {
    const r = await go(`${base}/rest/v1/rpc/community_calendar`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ p_slug: 'colg', p_from: want.day, p_to: want.day }),
      signal: AbortSignal.timeout(5000),
    });
    const list = r.ok ? await r.json() : [];
    return (Array.isArray(list) ? list : []).find((o) => isFlyer(o, want)) || null;
  } catch {
    return null; // a plain card, never a failed link
  }
}

export async function flyerPage(context, go = fetch) {
  const url = new URL(context.request.url);
  const code = decodeURIComponent(url.pathname.slice(FLYER_ROAD.length)).replace(/\/+$/, '');
  const want = readFlyerCode(code);
  const land = flyerLanding(code);
  if (!want) return Response.redirect(new URL(land, url.origin).toString(), 302);
  const it = await findIt(context.env, want, go);
  const title = (it && str(it.title)) || 'The Love Corner';
  const pic = it && assetUrl(it.picture) ? `${url.origin}/api/church-site?asset=${encodeURIComponent(it.picture)}` : '';
  const when = dayWords(want.day);
  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta property="og:type" content="article" />
<meta property="og:site_name" content="The Church of the Living God" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(when)}" />
<meta property="og:url" content="${esc(url.origin + url.pathname)}" />
<meta property="og:image" content="${esc(pic || url.origin + MARK)}" />
<meta property="og:image:alt" content="${esc(pic ? `Flyer for ${title}` : 'The Love Corner')}" />
<meta name="twitter:card" content="${pic ? 'summary_large_image' : 'summary'}" />
<meta name="robots" content="noindex" />
<meta http-equiv="refresh" content="0; url=${esc(land)}" />
</head><body style="background:#1A1815;color:#F5EFE4;font-family:Georgia,serif;padding:1.5rem;text-align:center">
<p><a style="color:#E7B23C;font-size:1.25rem" href="${esc(land)}">${esc(title)}<br />${esc(when)}<br />Open it in The Love Corner app</a></p>
</body></html>`;
  return new Response(html, {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': `public, max-age=${it ? 300 : 30}`, 'x-content-type-options': 'nosniff' },
  });
}
