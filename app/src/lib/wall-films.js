// The church's own video files on the wall (DR-2636, 0489). A file goes up a piece at a time from any device, and the wall keeps
// its own copy, so it plays with the internet away.
import { supabase } from './supabase.js';

export const PIECE = 1024 * 1024;
export const BIGGEST = 500 * PIECE;
const KEPT = 'poetech-keep-church-films'; // the app's own updates leave this one alone (sw.js KEEP_PREFIX)
const TRIES = 4;

export const ask = async (fn, args) => {
  for (let n = 1; ; n++) {
    try {
      const { data, error } = await supabase.rpc(fn, args);
      if (!error) return { ok: true, data };
      if (n >= TRIES || /^(42501|23514)$/.test(error.code || '')) return { ok: false, code: error.code || '', words: error.message || '' };
    } catch {
      if (n >= TRIES) return { ok: false, code: '', words: '' };
    }
    await new Promise((go) => setTimeout(go, 800 * n));
  }
};
export const isFilm = (file) => /^video\//.test(file?.type || '') || /\.(mp4|m4v|webm|mov)$/i.test(file?.name || '');

/** What this file is, read by playing it: { seconds, picture } or null when this browser cannot, which means the wall could not either. */
export function lookAt(file, doc = document) {
  return new Promise((done) => {
    const v = doc.createElement('video');
    const src = URL.createObjectURL(file);
    const end = (x) => {
      clearTimeout(slow);
      v.removeAttribute('src');
      URL.revokeObjectURL(src);
      done(x);
    };
    const slow = setTimeout(() => end(null), 20000);
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.onerror = () => end(null);
    v.onloadeddata = () => {
      if (!v.videoWidth) return end(null); // sound with no picture
      v.onseeked = () => {
        const c = doc.createElement('canvas');
        const wide = Math.min(960, v.videoWidth);
        c.width = wide;
        c.height = Math.round((wide * v.videoHeight) / v.videoWidth);
        c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
        return end({ seconds: Number.isFinite(v.duration) ? Math.round(v.duration * 10) / 10 : 0, picture: c.toDataURL('image/jpeg', 0.8) });
      };
      v.currentTime = Math.min(1, (v.duration || 0) / 3);
      return undefined;
    };
    v.src = src;
  });
}
export const words64 = (blob) =>
  new Promise((done, no) => {
    const f = new FileReader();
    f.onload = () => done(String(f.result).split(',')[1] || '');
    f.onerror = no;
    f.readAsDataURL(blob);
  });

/** Send one. `tell` hears 0 to 1. { ok, id, picture, seconds } or { ok: false, words } that say what to do. */
export async function sendFilm(instance, file, tell = () => {}, look = lookAt) {
  const name = file.name.replace(/\.[a-z0-9]+$/i, '').slice(0, 100) || 'Video';
  if (file.size > BIGGEST) return { ok: false, words: `${file.name} is bigger than 500 MB. Save a smaller copy, or put it on YouTube and use the link.` };
  const seen = await look(file);
  if (!seen) return { ok: false, words: `${file.name} is a kind of video a browser cannot play. Save it as an MP4 (H.264) and add it again.` };
  const parts = Math.ceil(file.size / PIECE);
  const kind = /webm/i.test(file.type) ? 'video/webm' : 'video/mp4';
  const begun = await ask('wall_film_begins', {
    p_instance: instance,
    p_name: name,
    p_kind: kind,
    p_bytes: file.size,
    p_parts: parts,
    p_picture: seen.picture,
  });
  if (!begun.ok)
    return {
      ok: false,
      words: /no room/.test(begun.words) ? 'The church’s videos are at 8 GB. Remove some old ones first.' : `${file.name} could not be added. Try again.`,
    };
  for (let n = 0; n < parts; n++) {
    const body = await words64(file.slice(n * PIECE, (n + 1) * PIECE));
    if (!(await ask('wall_film_part', { p_piece: begun.data, p_n: n, p_body: body })).ok)
      return { ok: false, words: `${file.name} stopped part way. Check the signal and add it again.` };
    tell((n + 1) / parts);
  }
  const whole = await ask('wall_film_ends', { p_piece: begun.data });
  if (!whole.ok || whole.data !== true) return { ok: false, words: `${file.name} did not arrive whole. Add it again.` };
  return { ok: true, id: begun.data, name, seconds: seen.seconds, picture: seen.picture };
}

const at = (piece) => `/church-wall-film/${piece}`;
const box = async () => (globalThis.caches ? globalThis.caches.open(KEPT) : null);
const open = new Map(); // one address for each, while the page is open
/** An address this page can play, from its own copy when it has one. `key` is the wall's; whoever runs it needs none. Null when it could not be had. */
export function filmFor(piece, key = null) {
  if (!open.has(piece)) {
    const one = (async () => {
      const mine = await box().catch(() => null);
      const had = await mine?.match(at(piece)).catch(() => null);
      if (had) return URL.createObjectURL(await had.blob());
      const about = await ask('wall_film', { p_key: key, p_piece: piece });
      if (!about.data?.parts) return null;
      const all = [];
      for (let n = 0; n < about.data.parts; n++) {
        const got = await ask('wall_film', { p_key: key, p_piece: piece, p_n: n });
        if (!got.data?.body) return null;
        all.push(Uint8Array.from(atob(got.data.body), (c) => c.charCodeAt(0)));
      }
      const blob = new Blob(all, { type: about.data.kind });
      if (blob.size !== about.data.bytes) return null;
      await mine?.put(at(piece), new Response(blob)).catch(() => {});
      return URL.createObjectURL(blob);
    })().catch(() => null);
    open.set(piece, one);
    one.then((src) => src || open.delete(piece));
  }
  return open.get(piece);
}
/** Videos of services that are over are let go from this computer. The church still has them. */
export async function letFilmsGo(keep) {
  try {
    const mine = await box();
    const stay = new Set(keep.map((p) => new URL(at(p), window.location.origin).href));
    for (const r of (await mine?.keys()) || []) if (!stay.has(r.url)) await mine.delete(r);
  } catch {
    /* next time */
  }
}
