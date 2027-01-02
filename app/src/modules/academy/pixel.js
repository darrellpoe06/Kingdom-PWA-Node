// Ad measurement for Meta (Facebook and Instagram), DR-2709. A plain request to Meta, and NO Meta script: a
// script on this address could read the sign-in of every other PoeTech page. Silent until a pixel id is set.
import { LAUNCHED, META_PIXEL_ID } from './launch.js';

const CLICK = 'academy.fbc';
const digits = /^\d{5,20}$/;

/** The address of one event. Only the page's path goes, never what follows it. Pure. */
export function pixelUrl(id, event, { path = '/academy/', origin = 'https://poetech.us', value, eventId, name } = {}) {
  if (!digits.test(String(id || ''))) return null;
  const q = new URLSearchParams({ id, ev: event, noscript: '1', dl: `${origin}${path}` });
  if (value > 0) {
    q.set('cd[value]', String(value));
    q.set('cd[currency]', 'USD');
  }
  if (name) q.set('cd[content_name]', name);
  if (eventId) q.set('eid', eventId);
  return `https://www.facebook.com/tr?${q}`;
}

export function track(event, data = {}, { id = META_PIXEL_ID, live = LAUNCHED, fetchImpl } = {}) {
  if (!live) return false;
  const url = pixelUrl(id, event, { path: window.location.pathname, origin: window.location.origin, ...data });
  if (!url) return false;
  try {
    // keepalive: the request still goes when the browser moves on to Square.
    const sent = (fetchImpl || window.fetch)(url, { mode: 'no-cors', credentials: 'include', keepalive: true });
    sent?.catch?.(() => {});
  } catch {
    return false;
  }
  return true;
}

/** Remembers which advertisement a visitor arrived by, in the form Meta matches a sale on. */
export function keepAdClick(search = window.location.search, now = Date.now()) {
  const id = new URLSearchParams(search).get('fbclid');
  if (!id || !/^[\w-]{1,220}$/.test(id)) return;
  try {
    window.localStorage.setItem(CLICK, `fb.1.${now}.${id}`);
  } catch {
    /* no storage: the sale is still counted, only not tied to the click */
  }
}

export function adClick() {
  try {
    return window.localStorage.getItem(CLICK) || '';
  } catch {
    return '';
  }
}
