// =============================================================================
// learn-link-preview -- a shared lesson link previews as THAT lesson: its picture and its title (DR-1673)
// =============================================================================
// Darrell 2026-11-26, after texting his wife a lesson link that previewed as the
// church's generic card: "can we send the image and lesson title as a marketing
// strategy and structural data collection for interest and understanding our
// stakeholders?" and "I want the photos to be able to promote and provide
// understanding of the information inside... short and sweet... the lessons
// titles do this anyway."
//
// A text app builds its preview from the page's tags WITHOUT running the app, so
// the one app page could only ever preview as the app. The house already solves
// this for a door (/moore: its own tags, then a refresh into the app). This is
// the same, per lesson: /l/<door>/?course=..&lesson=..&s=.. answers a tiny page
// whose tags are the lesson's approved cover and display title, and refreshes
// straight into the lesson with the SAME query -- so the share token still
// arrives and the open is still recorded (DR-0698). The app's own pages are not
// touched. Pure: the build, the Function and the tests all use these.
// =============================================================================

/** The doors a lesson link can open, by the key that rides in the preview path. */
export const PREVIEW_DOORS = Object.freeze({
  lovecorner: Object.freeze({ path: '/lovecorner/app/', brand: 'The Love Corner', short: '/lovecorner/lesson/', mark: 'lovecorner-icon-512.png' }),
  poetech: Object.freeze({ path: '/poetech-app/', brand: 'Family Operating Systems', short: '/poetech/lesson/', mark: 'icon-512.png' }),
});

/**
 * The compact index the build emits: lessonId -> [display title, cover path].
 * EVERY lesson in the catalog has a row (DR-2033): a lesson with no cover record of its own previews as its own
 * title (cover path '' -> the door's mark), and a lesson built from one of Bishop Gwin's messages previews under
 * his name and his cover (DR-2032). `catalog` is the discovery index's lessons ({ i, t, im }); `his` is
 * { is(id), own(id), title(t), cover } or null.
 */
export function buildPreviewIndex(records, catalog = [], his = null) {
  const out = {};
  for (const r of Array.isArray(records) ? records : []) {
    const src = r && r.image && typeof r.image.src === 'string' ? r.image.src : '';
    const title = r && (r.displayTitle || r.originalTitleAtApproval);
    if (!r || !r.lessonId || !src || !title || r.needsReview) continue;
    out[r.lessonId] = [String(title), src.replace(/^\/+/, '')];
  }
  for (const L of Array.isArray(catalog) ? catalog : []) {
    if (!L || !L.i) continue;
    const cur = out[L.i];
    const title = cur ? cur[0] : String(L.t || '').trim();
    if (!title) continue;
    const mine = !!(his && his.is(L.i));
    const src = mine && !his.own(L.i) ? his.cover : cur ? cur[1] : String(L.im || '').replace(/^\/+/, '');
    out[L.i] = [mine ? his.title(title) : title, src];
  }
  return out;
}

// =============================================================================
// SHORT LESSON LINKS (DR-1751). Darrell 2026-12-01, holding
// /lovecorner/app/?view=church&sub=learn&course=living-lessons&lesson=ll351-even-as-thy-soul-prospereth-...:
// "The links are to long and say the same thing twice!!!!! Fix it!!!!! Short and sweet... maybe just the title
// and image", "You can say lesson 351!!!!!!!" and "We want to say LoveCorner!!!!!!!!" A lesson's link is now
// poetech.us/lovecorner/lesson/351 (a PoeTech lesson: poetech.us/poetech/lesson/fin1): the number for a
// Living Lesson, the lesson's own short code for any other (fin1, whohe14), its whole id only where a code would
// be ambiguous. The build maps each code to its lesson, course and door (learn-short.json); the /lesson/ Function
// (lovecorner/lesson, poetech/lesson) previews it as the picture and the name only, and opens the lesson.
// =============================================================================

/** Lesson-id prefixes shared by two lessons, so they keep their whole id. A test keeps this list honest. */
export const AMBIGUOUS_PREFIXES = Object.freeze(['hr1']);

/** "ll351-..." -> "351"; "fin1-..." -> "fin1"; an id with no short prefix, or an ambiguous one, stays whole. */
export function shortLessonCode(lessonId) {
  const id = String(lessonId || '');
  const m = /^([a-z]+)(\d+)-/.exec(id);
  if (!m || AMBIGUOUS_PREFIXES.includes(m[1] + m[2])) return id;
  return m[1] === 'll' ? String(Number(m[2])) : m[1] + m[2];
}

/** code -> [lessonId, courseKey, doorKey], from the discovery index (every lesson in the catalog). */
export function buildShortIndex(index, loveCornerDepartments = []) {
  const out = {};
  const courses = (index && index.courses) || [];
  for (const L of (index && index.lessons) || []) {
    const c = courses[L.c];
    if (!c || !L.i) continue;
    const door = loveCornerDepartments.includes(c.d) ? 'lovecorner' : 'poetech';
    out[shortLessonCode(L.i)] = [L.i, c.k, door];
  }
  return out;
}

const SHORT_PARAMS = new Set(['view', 'sub', 'course', 'lesson', 's']);

/** The share link a person sends. A plain lesson link becomes /<door>/lesson/<code> (with its share token, if any);
 *  any other door link goes through its door's preview page; anything else is unchanged. */
export function lessonPreviewUrl(url) {
  const u = String(url || '');
  for (const door of Object.values(PREVIEW_DOORS)) {
    const at = u.indexOf(`${door.path}?`);
    if (at < 0 || !/^(https?:\/\/[^/]+)?$/.test(u.slice(0, at))) continue;
    const q = new URLSearchParams(u.slice(at + door.path.length + 1).split('#')[0]);
    const lesson = q.get('lesson');
    if (lesson && q.get('view') === 'church' && q.get('sub') === 'learn' && [...q.keys()].every((k) => SHORT_PARAMS.has(k))) {
      const tok = q.get('s');
      return `${u.slice(0, at)}${door.short}${encodeURIComponent(shortLessonCode(lesson))}${tok ? `?s=${encodeURIComponent(tok)}` : ''}`;
    }
  }
  for (const [key, door] of Object.entries(PREVIEW_DOORS)) {
    const at = u.indexOf(`${door.path}?`);
    if (at >= 0 && /^(https?:\/\/[^/]+)?$/.test(u.slice(0, at))) return `${u.slice(0, at)}/l/${key}/${u.slice(at + door.path.length)}`;
  }
  return u;
}

const esc = (s) =>
  String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** "Lesson 10" from "ll10-...", or '' (never a guess). */
export function lessonNumberLabel(lessonId) {
  const m = /^ll(\d+)-/.exec(String(lessonId || ''));
  return m ? `Lesson ${Number(m[1])}` : '';
}

/**
 * The preview page for one request. `door` is a PREVIEW_DOORS key; `search` the query as sent;
 * `entry` the index row or null. Returns { status, html, location }. Unknown door -> null.
 */
export function previewPage({ origin, door, search, entry, shareUrl = '' }) {
  const d = PREVIEW_DOORS[door];
  if (!d) return null;
  const q = String(search || '');
  const target = `${d.path}${q.startsWith('?') ? q : q ? `?${q}` : ''}`;
  const title = entry ? entry[0] : d.brand;
  // Only the name on the picture (Darrell 2026-12-01: "Carry only the name on the image"): no brand line, no
  // description. A lesson this index does not know previews as its door's name, and still opens.
  // A preview always carries a picture and a name (DR-2033): the lesson's cover, else its door's own mark.
  const cover = entry && entry[1] ? entry[1] : '';
  const image = `${origin}/${cover || d.mark}`;
  const pic = cover
    ? `<meta property="og:image:type" content="image/webp" />\n<meta property="og:image:width" content="1280" />\n<meta property="og:image:height" content="720" />`
    : `<meta property="og:image:type" content="image/png" />\n<meta property="og:image:width" content="512" />\n<meta property="og:image:height" content="512" />`;
  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:url" content="${esc(shareUrl || origin + target)}" />
<meta property="og:image" content="${esc(image)}" />
${pic}
<meta property="og:image:alt" content="${esc(title)}" />
<meta name="twitter:card" content="${cover ? 'summary_large_image' : 'summary'}" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="robots" content="noindex" />
<meta http-equiv="refresh" content="0; url=${esc(target)}" />
<link rel="canonical" href="${esc(shareUrl || origin + target)}" />
</head><body style="background:#1A1815;color:#F5EFE4;font-family:Georgia,serif;padding:2rem">
<p><a style="color:#E7B23C" href="${esc(target)}">${esc(title)}</a></p>
</body></html>`;
  return { status: 200, html, location: target };
}

/** A short link's answer: its door key and lesson code, from a path like /lovecorner/lesson/351. Else null. */
export function parseShortPath(pathname) {
  for (const [key, door] of Object.entries(PREVIEW_DOORS)) {
    const p = String(pathname || '');
    if (p.startsWith(door.short)) {
      const code = decodeURIComponent(p.slice(door.short.length).replace(/\/+$/, ''));
      return code && !code.includes('/') ? { door: key, code } : null;
    }
  }
  return null;
}
