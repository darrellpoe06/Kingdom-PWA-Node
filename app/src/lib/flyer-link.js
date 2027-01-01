// =============================================================================
// flyer-link — a link that opens one flyer in the Love Corner app (DR-2638)
// =============================================================================
// Darrell 2027-01-01, sending one of the links the church texts to people: "we
// want to be able to do that from the Church of the Living God app... bring them
// directly into the Love Corner app, so they can interact with the Love Corner
// app and still see those flyers."
//
// /lovecorner/flyer/270103-ab12cd  = the day it is on, and the start of its id.
// The day is in the link so it opens the right day even when the house cannot be
// asked, and so an old link still finds its flyer. Only what is for the whole
// community has a link (0488): a link never shows more than the open calendar.
// Pure; the server page (functions/lovecorner/flyer) and the app both read it.
// =============================================================================
export const FLYER_ROAD = '/lovecorner/flyer/';
const CODE = /^(\d{2})(\d{2})(\d{2})-([0-9a-f]{6})$/i;
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-/i;

/** The code for one thing on one day, or '' when it has no link. `o` is an occurrence from the calendar. */
export function flyerCode(o) {
  const on = String((o && (o.on || o.day)) || '');
  if (!o || o.community !== true || o.off || !ID.test(String(o.id || '')) || !/^20\d{2}-\d{2}-\d{2}$/.test(on)) return '';
  return `${on.slice(2).replace(/-/g, '')}-${String(o.id).slice(0, 6).toLowerCase()}`;
}

/** { day, id6 } from a code, or null. */
export function readFlyerCode(code) {
  const m = String(code || '').match(CODE);
  if (!m) return null;
  const day = `20${m[1]}-${m[2]}-${m[3]}`;
  const t = new Date(`${day}T00:00:00Z`);
  return Number.isNaN(t.getTime()) || t.toISOString().slice(0, 10) !== day ? null : { day, id6: m[4].toLowerCase() };
}

/** Is this the thing the code names? */
export const isFlyer = (o, want) =>
  !!o &&
  !!want &&
  String(o.id || '')
    .toLowerCase()
    .startsWith(want.id6);

/** The whole link a person sends, or ''. */
export function flyerUrl(o, origin) {
  const code = flyerCode(o);
  return code ? `${origin}${FLYER_ROAD}${code}` : '';
}

/** Where the link lands in the app. */
export const flyerLanding = (code) => `/lovecorner/app/?view=church&sub=calendar${readFlyerCode(code) ? `&flyer=${String(code).toLowerCase()}` : ''}`;

/** What goes in the text: the name, the day and time, then the link. */
export function flyerWords(o, { when = '', url = '' } = {}) {
  return [o.title, when, url].filter(Boolean).join('\n');
}
