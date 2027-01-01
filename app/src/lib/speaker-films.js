// A speaker's own videos and sound (DR-2660, 0501). The same way the wall keeps the church's: sent in pieces, kept whole, played here.
import { BIGGEST, PIECE, ask, isFilm, lookAt, words64 } from './wall-films.js';

export const isSound = (file) => /^audio\//.test(file?.type || '') || /\.(mp3|m4a|wav|ogg)$/i.test(file?.name || '');
export const plays = (file) => isFilm(file) || isSound(file);
const SOUNDS = { mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg' };
const kindOf = (file) => {
  if (!isSound(file)) return /webm/i.test(file.type) || /\.webm$/i.test(file.name) ? 'video/webm' : 'video/mp4';
  const by = SOUNDS[(/\.([a-z0-9]+)$/i.exec(file.name) || [])[1]?.toLowerCase()];
  return (
    by ||
    (/webm/.test(file.type)
      ? 'audio/webm'
      : /ogg/.test(file.type)
        ? 'audio/ogg'
        : /wav/.test(file.type)
          ? 'audio/wav'
          : /mp4|m4a|aac/.test(file.type)
            ? 'audio/mp4'
            : 'audio/mpeg')
  );
};
/** How long a sound is, or null when this browser cannot play it. */
function hear(file) {
  return new Promise((done) => {
    const a = document.createElement('audio');
    const src = URL.createObjectURL(file);
    const end = (x) => {
      clearTimeout(slow);
      URL.revokeObjectURL(src);
      done(x);
    };
    const slow = setTimeout(() => end(null), 20000);
    a.onloadedmetadata = () => end({ seconds: Number.isFinite(a.duration) ? Math.round(a.duration * 10) / 10 : 0, picture: '' });
    a.onerror = () => end(null);
    a.src = src;
  });
}

/** Send one to a lesson that is kept. { ok, film } or { ok: false, words } that say what to do. `tell` hears 0 to 1. */
export async function sendSpeakerFilm(plan, file, tell = () => {}, { look = lookAt, listen = hear, send = ask } = {}) {
  const sound = isSound(file);
  if (file.size > BIGGEST) return { ok: false, words: `${file.name} is bigger than 500 MB. Save a smaller copy and add it again.` };
  const seen = await (sound ? listen : look)(file);
  if (!seen)
    return {
      ok: false,
      words: `${file.name} is a kind of ${sound ? 'sound' : 'video'} a browser cannot play. Save it as an ${sound ? 'MP3' : 'MP4 (H.264)'} and add it again.`,
    };
  const name = file.name.replace(/\.[a-z0-9]+$/i, '').slice(0, 100) || (sound ? 'Sound' : 'Video');
  const parts = Math.ceil(file.size / PIECE);
  const begun = await send('speaker_film_begins', {
    p_plan: plan,
    p_name: name,
    p_kind: kindOf(file),
    p_bytes: file.size,
    p_parts: parts,
    p_seconds: seen.seconds,
    p_picture: seen.picture,
  });
  if (!begun.ok)
    return {
      ok: false,
      words: /no room/.test(begun.words)
        ? 'There is no more room: 20 files to a lesson, and 2 GB for one person. Take an old one out first.'
        : `${file.name} could not be added. Try again.`,
    };
  for (let n = 0; n < parts; n += 1) {
    const body = await words64(file.slice(n * PIECE, (n + 1) * PIECE));
    if (!(await send('speaker_film_part', { p_film: begun.data, p_n: n, p_body: body })).ok)
      return { ok: false, words: `${file.name} stopped part way. Check the signal and add it again.` };
    tell((n + 1) / parts);
  }
  const whole = await send('speaker_film_ends', { p_film: begun.data });
  if (!whole.ok || whole.data !== true) return { ok: false, words: `${file.name} did not arrive whole. Add it again.` };
  return { ok: true, film: { id: begun.data, name, sound, seconds: seen.seconds, src: URL.createObjectURL(file), picture: seen.picture } };
}

const open = new Map(); // one address for each while the page is open
/** An address this page can play, or '' when it could not be had. */
export function speakerFilm(id, { send = ask } = {}) {
  if (!open.has(id)) {
    const one = (async () => {
      const about = await send('speaker_film', { p_film: id });
      if (!about.data?.parts) return '';
      const all = [];
      for (let n = 0; n < about.data.parts; n += 1) {
        const got = await send('speaker_film', { p_film: id, p_n: n });
        if (!got.data?.body) return '';
        all.push(Uint8Array.from(atob(got.data.body), (c) => c.charCodeAt(0)));
      }
      const blob = new Blob(all, { type: about.data.kind });
      return blob.size === about.data.bytes ? URL.createObjectURL(blob) : '';
    })().catch(() => '');
    open.set(id, one);
    one.then((src) => src || open.delete(id));
  }
  return open.get(id);
}
