// The words of a message, with its links and videos found (DR-2484). Pure.
//
// Darrell, 2026-12-28: when somebody puts a link in, everyone plays the video inside the app. The video stays where it is;
// nothing is copied or kept. Only http and https become links, and what is shown is the address itself.
import { extractYoutubeId } from './youtube-title-parse.js';

const LINK = /https?:\/\/[^\s<>"']+/gi;
const FILE = /\.(mp4|m4v|webm|mov)$/i;

/** Where in this app a link plays, or null when it can only be opened. */
export function playsHere(url) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (/(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be)$/i.test(u.hostname)) {
    const id = extractYoutubeId(url);
    if (!id) return null;
    const from = Math.max(0, parseInt(u.searchParams.get('t') || u.searchParams.get('start') || '0', 10) || 0);
    return { kind: 'youtube', src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0${from ? `&start=${from}` : ''}` };
  }
  return u.protocol === 'https:' && FILE.test(u.pathname) ? { kind: 'file', src: u.href } : null;
}

/** The message in order: { words } or { url, video }. A full stop or bracket after a link belongs to the sentence. */
export function partsOf(text) {
  const s = String(text ?? '');
  const out = [];
  let at = 0;
  for (const m of s.matchAll(LINK)) {
    let url = m[0].replace(/[.,;:!?]+$/, '');
    if (url.endsWith(')') && !url.includes('(')) url = url.slice(0, -1).replace(/[.,;:!?]+$/, '');
    if (m.index > at) out.push({ words: s.slice(at, m.index) });
    out.push({ url, video: playsHere(url) });
    at = m.index + url.length;
  }
  if (at < s.length) out.push({ words: s.slice(at) });
  return out;
}
