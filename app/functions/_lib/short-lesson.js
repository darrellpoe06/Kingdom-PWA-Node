// =============================================================================
// short-lesson -- /lovecorner/lesson/351 and /poetech/lesson/fin1 answer as the lesson (DR-1751)
// =============================================================================
// The link a person shares. It previews as the lesson's picture with its name only, then
// opens the lesson in its own app with the same share token, so the open is still counted
// (DR-0698). The code -> [lessonId, courseKey, door] map (learn-short.json) and the
// lessonId -> [name, picture] map (learn-preview.json) are emitted by the build and read
// from this deploy's own assets.
// FAIL-SAFE: an unknown code, a missing index or any error goes straight on into the
// door's Learn, a link never fails.
// =============================================================================
import { previewPage, parseShortPath, PREVIEW_DOORS } from '../../src/lib/learn-link-preview.js';

const cache = {};
async function asset(context, origin, name) {
  if (cache[name]) return cache[name];
  const res = await context.env.ASSETS.fetch(new URL(`/${name}`, origin));
  if (!res.ok) return null;
  cache[name] = await res.json();
  return cache[name];
}

export async function shortLesson(context) {
  const url = new URL(context.request.url);
  const hit = parseShortPath(url.pathname);
  const home = `${PREVIEW_DOORS[(hit && hit.door) || 'lovecorner'].path}?view=church&sub=learn`;
  try {
    if (!hit) return Response.redirect(new URL(home, url.origin).toString(), 302);
    const short = await asset(context, url.origin, 'learn-short.json');
    const row = short && Object.prototype.hasOwnProperty.call(short, hit.code) ? short[hit.code] : null;
    if (!row) {
      // A lesson this build does not hold yet still previews under its own number, with the door's mark (DR-2033);
      // it opens the door's Learn. Never the app's general card.
      const n = /^\d+$/.test(hit.code) ? `Lesson ${Number(hit.code)}` : '';
      const page = previewPage({ origin: url.origin, door: hit.door, search: '?view=church&sub=learn', entry: n ? [n, ''] : null, shareUrl: `${url.origin}${url.pathname}${url.search}` });
      return new Response(page.html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-content-type-options': 'nosniff' } });
    }
    const [lessonId, courseKey, door] = row;
    const tok = url.searchParams.get('s');
    const q = new URLSearchParams({ view: 'church', sub: 'learn', course: courseKey, lesson: lessonId });
    if (tok) q.set('s', tok);
    let entry = null;
    try {
      const preview = await asset(context, url.origin, 'learn-preview.json');
      entry = preview && Object.prototype.hasOwnProperty.call(preview, lessonId) ? preview[lessonId] : null;
    } catch {
      entry = null; // the name and picture are missing: the link still opens the lesson
    }
    const page = previewPage({
      origin: url.origin,
      door: PREVIEW_DOORS[door] ? door : hit.door,
      search: `?${q}`,
      entry,
      shareUrl: `${url.origin}${url.pathname}${url.search}`,
    });
    return new Response(page.html, {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-content-type-options': 'nosniff' },
    });
  } catch {
    return Response.redirect(new URL(home, url.origin).toString(), 302);
  }
}
