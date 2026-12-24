// =============================================================================
// nas-photos — live photo reads from the family NAS (sovereign photo server)
// =============================================================================
// 2026-06-12, Darrell: "the images are already there for each rental and my
// home... why should I [file them] when you can start it — I'll adjust after."
// The galleries POPULATE THEMSELVES from the NAS bridge; the human's job is
// adjusting (file a photo to a room, keep one on the Big Picture), never
// seeding. Photos are displayed LIVE — Synology-generated thumbnails fetched
// per visit, never copied into device storage — so the NAS stays the one
// sovereign home for the bytes and the localStorage quota is untouched.
// Promotion to a room gallery or the Life Gallery is the deliberate,
// per-photo exception (the existing flows).
//
// Bridge contract (wf-property-photos, live on the NAS):
//   GET the retired n8n property-photos webhook (channel,limit,offset)
//   Authorization: Bearer <poetech-chat-bridge-token>   (per-device token)
//   -> { photos: [{ id, thumb, date, text }] }
//
// 2026-06-13 — R15 sovereign photo WRITE path (DR-0055 brief next-best).
// Darrell: "photos stop living on one device." A new bearer-gated, path-
// sanitized upload workflow (wf-photo-upload) writes a photo to the family's
// own NAS, so every family device's gallery loads the same shared, backed-up
// pictures live-from-NAS instead of one phone's localStorage.
//   POST /nas-photos/upload
//   Authorization: Bearer <token>
//   { dest: 'family'|<property-channel>, filename, dataUrl } -> { ok, id }
//   GET /nas-photos/family-photos?limit=N -> { photos: [...] }   (read back)
//
// 2026-07-21 (DR-0218 zero-n8n): the family + album reads joined the property
// reads on the SOVEREIGN Python image server (`/nas-photos`, photo_server.py) —
// no n8n webhook anywhere in the photo path. family-photos lists the sovereign
// upload folder; album-photos is served honestly-empty until the Synology Photos
// service-account lane ships.
// =============================================================================

export const CHAT_BRIDGE_TOKEN_KEY = 'poetech-chat-bridge-token';

// Property photos are served by the SOVEREIGN PYTHON IMAGE SERVER on the NAS
// (infra/nas-property-photos/photo_server.py) via the same-origin `/nas-photos`
// Vercel rewrite -> Tailscale-fronted NAS. This REPLACED the old n8n bridge
// (the retired n8n property-photos webhook) after the 2026-07-01 regression: the count
// (psql, live) kept working while every thumbnail came back null, because the
// old n8n->SSH->resolver chain's thumbnail-path assumption drifted. One
// deterministic Python process now owns the whole path -- no n8n hop. The
// wire contract is unchanged: { count, total, photos:[{id,date,name,text,thumb}] }.
// (The family/album galleries ride this same /nas-photos base too — no n8n
// anywhere on the photo path; DR-0617.)
export const NAS_PHOTO_BASE = '/nas-photos';

// THE DIRECT ROAD (DR-0999). While every Cloudflare Pages Function is dark
// (#2057, since 2026-10-09) the same-origin /nas-photos answers with the app's
// own HTML page, so every read above came back as "not JSON" and both doors
// showed no archive. /sb and /cams already carry a build-time Funnel base for
// this outage; this is the same shape for the photos: unset in every normal
// build (the default below is what ships), set by the deploy's unlock step.
// nasFetch tries the same-origin road first and, only when that answer is not
// the server's (HTML, or no answer at all), asks the NAS straight over the
// Funnel. Which road answered last is kept, so a surface can SAY it.
export const NAS_PHOTO_DIRECT = String(import.meta.env?.VITE_NAS_PHOTOS_BASE || '').replace(/\/+$/, '');
let lastRoad = 'none'; // 'same-origin' | 'direct' | 'none'
export function nasRoad() { return lastRoad; }

const isJson = (resp) => /\bjson\b/i.test(resp?.headers?.get?.('content-type') || '');

/**
 * fetch() for the photo server, by road. `url` is the same-origin path the app
 * calls (`${NAS_PHOTO_BASE}/channels?x=y`), spelled whole at every call site so
 * the client-path parity scan sees the real route; the direct road swaps the
 * base for the Funnel's. Resolves to the Response that is the SERVER'S, or null
 * when neither road answered as the server (a 4xx/5xx JSON answer is the
 * server's and is returned as-is for the caller to read).
 */
export async function nasFetch(url, init = {}, { fetchImpl = (typeof fetch === 'function' ? fetch : null), direct = NAS_PHOTO_DIRECT, timeoutMs = 20000 } = {}) {
  if (!fetchImpl) return null;
  const same = String(url || '');
  const path = same.startsWith(NAS_PHOTO_BASE) ? same.slice(NAS_PHOTO_BASE.length) : same;
  const roads = [['same-origin', same]];
  if (direct) roads.push(['direct', `${direct}${path}`]);
  for (const [road, url] of roads) {
    try {
      const resp = await fetchImpl(url, { ...init, signal: init.signal || AbortSignal.timeout(timeoutMs) });
      if (resp && isJson(resp)) { lastRoad = road; return resp; }
    } catch (_) { /* the next road, if any */ }
  }
  lastRoad = 'none';
  return null;
}

export function propertyPhotosUrl(channel, { limit = 24, offset = 0, month = '', word = '' } = {}) {
  const find = `${month ? `&month=${encodeURIComponent(month)}` : ''}${word ? `&word=${encodeURIComponent(word)}` : ''}`;
  return `${NAS_PHOTO_BASE}/property-photos?channel=${encodeURIComponent(channel)}&limit=${limit}&offset=${offset}${find}`;
}

// Family gallery + curated-album reads join the SAME sovereign `/nas-photos`
// server (DR-0218 zero-n8n): /family-photos lists the photos the sovereign upload
// path wrote back; /album-photos is served honestly-empty until the Synology
// Photos service-account lane ships. Both are relative same-origin paths, never
// an n8n webhook — matching propertyPhotosUrl, so a stray edit can't route them
// back through /n8n (the 2026-07-01 regression class).
export function familyPhotosUrl({ limit = 12 } = {}) {
  return `${NAS_PHOTO_BASE}/family-photos?limit=${limit}`;
}
export function albumPhotosUrl(album, { limit = 60 } = {}) {
  return `${NAS_PHOTO_BASE}/album-photos?album=${encodeURIComponent(album)}&limit=${limit}`;
}

export function bridgeToken() {
  try { return (localStorage.getItem(CHAT_BRIDGE_TOKEN_KEY) || '').trim(); } catch (_) { return ''; }
}

export function hasBridgeToken() {
  return !!bridgeToken();
}

// Set (or clear) the NAS photo-bridge token on THIS device (Darrell 2026-07-18:
// "the bridge needs wiring"). Once set, uploadPhoto() authenticates and new
// photos flow to the NAS instead of piling up in localStorage. Per-device by
// design (the token is a device credential, never synced). A blank/whitespace
// value clears it. Returns the trimmed token that is now in effect ('' if
// cleared). Trims + length-caps so a stray paste can't store garbage.
export function setBridgeToken(token) {
  const clean = String(token || '').trim().slice(0, 512);
  try {
    if (clean) localStorage.setItem(CHAT_BRIDGE_TOKEN_KEY, clean);
    else localStorage.removeItem(CHAT_BRIDGE_TOKEN_KEY);
  } catch (_) { /* private mode / quota — non-fatal, the field just won't persist */ }
  return clean;
}

// Map a property to its Synology Chat channel name (the project-base channels
// Darrell used for years). His display names ("805 N Prospect (multi-unit)")
// don't match the channel names ("805NProspect"), and the photo/history bridge
// keys on the EXACT channel name — so this lookup, by stable property slug,
// routes each property to its real photo archive. Falls back to the property
// name for anything not in the map. This is the migration bridge for the Poe
// chat archive; new users instead get auto-sort from EXIF on upload (Layer 2).
export const PROPERTY_CHANNELS = {
  'r-805nprospect': '805NProspect',
  'r-440ss': '440SS',
  'r-709commercial': '709CommercialSt',
  'r-1513hh': '1513HH',
  'r-1508hh': '1508HH',
  'r-1213koehn': '1213KoehnDr',
  'r-2111talans': '2111TalansDr',
  'r-1003koehn': '1003Koehn',
  'r-1508williamsburg': '1508Williamsburg',
};

// A channel name the server will accept (photo_server.py SAFE_CHANNEL).
export const CHANNEL_RE = /^[A-Za-z0-9._-]{1,64}$/;

export function chatChannelFor(r) {
  if (!r) return '';
  // THE RECORD FIRST (DR-0999): the archive named on the door itself
  // (rentals.photo_channel, picked from the NAS's own list) wins; the
  // hardcoded nine stay as the fallback until every record carries its own.
  const own = String(r.photoChannel || r.photo_channel || '').trim();
  if (CHANNEL_RE.test(own)) return own;
  const mapped = PROPERTY_CHANNELS[r.id] || '';
  if (mapped) return mapped;
  const name = String(r.name || '').trim();
  return CHANNEL_RE.test(name) ? name : '';
}

/**
 * Every archive the NAS holds, with its picture count: [{name, total}], or
 * null when the NAS could not be reached (DR-0999). The door's archive is
 * PICKED from this, never typed.
 */
export async function fetchChannels() {
  const token = bridgeToken();
  if (!token) return null;
  const resp = await nasFetch(`${NAS_PHOTO_BASE}/channels`, { headers: { authorization: `Bearer ${token}` } });
  if (!resp || !resp.ok) return null;
  try {
    const json = await resp.json();
    return Array.isArray(json?.channels) ? json.channels.filter((c) => c && CHANNEL_RE.test(String(c.name || ''))) : null;
  } catch (_) { return null; }
}

/**
 * ONE picture from an archive at listing size (DR-0999): {ok, id, name, date,
 * text, width, height, image: data URL} or {ok:false, reason}. Never throws.
 */
export async function fetchListingPhoto(channel, id, { max = 1920 } = {}) {
  const token = bridgeToken();
  if (!token) return { ok: false, reason: 'no-key' };
  if (!CHANNEL_RE.test(String(channel || '')) || !String(id || '').trim()) return { ok: false, reason: 'bad-request' };
  const q = new URLSearchParams({ channel, id: String(id), max: String(max) });
  const resp = await nasFetch(`${NAS_PHOTO_BASE}/property-photo?${q}`, { headers: { authorization: `Bearer ${token}` } }, { timeoutMs: 45000 });
  if (!resp) return { ok: false, reason: 'unreachable' };
  let json;
  try { json = await resp.json(); } catch (_) { return { ok: false, reason: 'bad-answer' }; }
  if (!resp.ok || !json || json.ok !== true || typeof json.image !== 'string' || !json.image.startsWith('data:image/jpeg;base64,')) {
    return { ok: false, reason: (json && json.error) || `HTTP ${resp.status}` };
  }
  return json;
}

// ---------------------------------------------------------------------------
// THE WHOLE LIBRARY, BY MONTH, AND A PICTURE'S SOURCE (DR-1002)
// ---------------------------------------------------------------------------
// Darrell, 2026-10-13: "The nas has all pictures period!!! All my photos are
// uploaded in the Synology photos app... why not just pull from there?
// However I'm locked out while being logged in". The server reads the
// library as folders (the dated roots and the phone backup), so no Synology
// Photos sign-in is needed; a picture filed from it carries its SOURCE so
// one door never files it twice (0285).
export const LIBRARY_NAME_RE = /^[^/\\.][^/\\]{0,254}$/;
export const SOURCE_RE = /^nas:[A-Za-z0-9._-]{1,64}:[A-Za-z0-9._ -]{1,160}$/;

/** 'nas:<archive>:<post id>' for a picture in a chat archive. */
export function nasSource(channel, id) {
  const s = `nas:${String(channel || '').trim()}:${String(id || '').trim()}`;
  return SOURCE_RE.test(s) ? s : '';
}
/** 'nas:library:<file name>' for a picture in the phone backup by month. */
export function nasLibrarySource(name) {
  const s = `nas:library:${String(name || '').trim()}`;
  return SOURCE_RE.test(s) ? s : '';
}
/** This month as the library's default page, 'YYYY-MM' in the phone's own time. */
export function thisMonth(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * One month of the library: {photos:[{id,name,date,text,thumb}], total, month}
 * or null when the NAS could not be reached (the caller says so, never "none").
 */
export async function fetchLibrary({ month, limit = 24, offset = 0 } = {}) {
  const token = bridgeToken();
  if (!token || !/^20\d{2}-(0[1-9]|1[0-2])$/.test(String(month || ''))) return null;
  const q = new URLSearchParams({ month, limit: String(limit), offset: String(offset) });
  const resp = await nasFetch(`${NAS_PHOTO_BASE}/library?${q}`, { headers: { authorization: `Bearer ${token}` } }, { timeoutMs: 45000 });
  if (!resp || !resp.ok) return null;
  try {
    const json = await resp.json();
    return { photos: Array.isArray(json?.photos) ? json.photos : [], total: typeof json?.total === 'number' ? json.total : 0, month: json?.month || month };
  } catch (_) { return null; }
}

/**
 * The library's YEARS (DR-1153): which years and months hold pictures and how
 * many — the chapters of the family's story. Returns {years:[{year,count,
 * months:[{month,count}]}]} newest year first; {years:null, legacy:true} when
 * the server predates the route (404), so the caller can probe months the old
 * way; null with no key or when the NAS cannot be reached. Never throws.
 */
export async function fetchLibraryYears() {
  const token = bridgeToken();
  if (!token) return null;
  const resp = await nasFetch(`${NAS_PHOTO_BASE}/library/years`, { headers: { authorization: `Bearer ${token}` } }, { timeoutMs: 45000 });
  if (!resp) return null;
  if (resp.status === 404) return { years: null, legacy: true };
  if (!resp.ok) return null;
  try {
    const json = await resp.json();
    const years = Array.isArray(json?.years) ? json.years : null;
    return years ? { years } : null;
  } catch (_) { return null; }
}

/**
 * ONE library picture at listing size by its file name (DR-1002): the same
 * shape fetchListingPhoto returns. Never throws.
 */
export async function fetchLibraryPhoto(name, { max = 1920 } = {}) {
  const token = bridgeToken();
  if (!token) return { ok: false, reason: 'no-key' };
  if (!LIBRARY_NAME_RE.test(String(name || ''))) return { ok: false, reason: 'bad-request' };
  const q = new URLSearchParams({ name: String(name), max: String(max) });
  const resp = await nasFetch(`${NAS_PHOTO_BASE}/library-photo?${q}`, { headers: { authorization: `Bearer ${token}` } }, { timeoutMs: 45000 });
  if (!resp) return { ok: false, reason: 'unreachable' };
  let json;
  try { json = await resp.json(); } catch (_) { return { ok: false, reason: 'bad-answer' }; }
  if (!resp.ok || !json || json.ok !== true || typeof json.image !== 'string' || !json.image.startsWith('data:image/jpeg;base64,')) {
    return { ok: false, reason: (json && json.error) || `HTTP ${resp.status}` };
  }
  return json;
}

// Fetch one page of a property channel's photos. Returns { photos } on
// success, null on any failure (no token, offline, 401) — callers render
// nothing rather than an error wall; the NAS being unreachable must never
// degrade the rest of the page.
export async function fetchChannelPhotos(channel, { limit = 12, offset = 0, month = '', word = '' } = {}) {
  const token = bridgeToken();
  if (!token || !channel) return null;
  try {
    const resp = await nasFetch(propertyPhotosUrl(channel, { limit, offset, month, word }), {
      headers: { authorization: `Bearer ${token}` },
    }, { timeoutMs: 45000 });
    if (!resp || !resp.ok) return null;
    const json = await resp.json();
    const payload = Array.isArray(json) ? (json[0] || {}) : json;
    // An older server ignores a month or a word; its answer would be the wrong
    // pictures under the right heading, so it is refused (DR-2304).
    if ((month && payload.month !== month) || (word && payload.word !== word)) return null;
    return { photos: payload.photos || [], total: typeof payload.total === 'number' ? payload.total : (payload.photos || []).length };
  } catch (_) {
    return null;
  }
}

/**
 * Which months hold this archive's pictures (DR-2304): [{month, count}] newest
 * first, or null when the server cannot say (older code, no key, no road).
 */
export async function fetchChannelMonths(channel) {
  const token = bridgeToken();
  if (!token || !channel) return null;
  try {
    const resp = await nasFetch(`${NAS_PHOTO_BASE}/property-photos/months?channel=${encodeURIComponent(channel)}`, { headers: { authorization: `Bearer ${token}` } }, { timeoutMs: 45000 });
    if (!resp || !resp.ok) return null;
    const json = await resp.json();
    return Array.isArray(json?.months) && json.months.length ? json.months : null;
  } catch (_) { return null; }
}

// The family-photo root (R15). 'family' is the shared family gallery; a
// property channel name routes to that property. Validated client-side too
// so a bad value never even leaves the device; the workflow re-validates
// (defense in depth — the client check is convenience, not the gate).
const DEST_RE = /^[A-Za-z0-9._-]{1,64}$/;
export function isValidDest(dest) {
  return typeof dest === 'string' && DEST_RE.test(dest) && !dest.includes('..');
}

// Fetch the shared family gallery from the NAS. Same fail-quiet contract as
// fetchChannelPhotos: null on any problem, never an error wall.
export async function fetchFamilyPhotos({ limit = 12 } = {}) {
  const token = bridgeToken();
  if (!token) return null;
  try {
    const resp = await nasFetch(familyPhotosUrl({ limit }), {
      headers: { authorization: `Bearer ${token}` },
    });
    if (!resp || !resp.ok) return null;
    const json = await resp.json();
    const payload = Array.isArray(json) ? (json[0] || {}) : json;
    return { photos: payload.photos || [], total: typeof payload.total === 'number' ? payload.total : (payload.photos || []).length };
  } catch (_) {
    return null;
  }
}

// =============================================================================
// Curated album source for the Big Picture page (2026-06-24, Darrell:
// "can we use the Photos or Files app to populate the Big Picture page?").
// YES — sovereignly, from the family's own NAS, NOT an external cloud. His
// phone photos already back up to the NAS (DS file: /home/Photos/MobileBackup),
// but the raw camera-roll dump is private. So the OWNER designates ONE curated
// Synology Photos album (or NAS folder) to feed the Big Picture page; only that
// album is served. Default: nothing — the personal camera roll is never exposed.
// Served-not-surveilled: thumbnails fetched live per visit, never copied to the
// device. Same bearer-token + fail-quiet contract as the family/property reads.
//
// Bridge contract (album read, NAS-side — the Synology Photos service-account
// integration is pending; the sovereign server answers honestly-empty until it
// ships, DR-0218 zero-n8n):
//   GET /nas-photos/album-photos?album=<name>&limit=N
//   Authorization: Bearer <poetech-chat-bridge-token>
//   -> { photos: [{ id, thumb, date, text }] }
//
// TWO trust boundaries — do not conflate them (2026-06-24 design, Darrell):
//   1. The Authorization bearer above (poetech-chat-bridge-token) is the
//      CLIENT gate to the webhook. It is per-device, stored in localStorage,
//      and is the ONLY secret this client touches.
//   2. The NAS workflow then reads Synology Photos as a DEDICATED, read-only
//      SERVICE ACCOUNT (poetech-photos) scoped to ONLY the one shared album —
//      NOT the main dpoe account. That credential lives server-side in the
//      NAS secret store (n8n encrypted credentials), NEVER in this client,
//      NEVER in the repo, NEVER logged. The client below never sees it.
//   Full spec + DSM setup:
//   docs/99-session-notes/2026-06-24-big-picture-nas-photos-service-account-spec.md
// =============================================================================

// The owner's chosen album/folder name that feeds the Big Picture page. Stored
// per-device alongside the bridge token (same sovereign config pattern); empty
// by default so NOTHING from the camera roll is ever exposed without a
// deliberate choice. (Promoting this to a family-shared NAS setting is a
// follow-up; per-device matches the token's proven pattern for v1.)
export const BIG_PICTURE_ALBUM_KEY = 'poetech-bigpicture-album';

export function bigPictureAlbum() {
  try { return (localStorage.getItem(BIG_PICTURE_ALBUM_KEY) || '').trim(); } catch (_) { return ''; }
}

// Album names are HUMAN-named in Synology Photos and routinely contain spaces
// ("Big Picture", "Family Favorites") and apostrophes — so isValidDest (a slug
// validator for upload dests) is too strict here. Allow letters, digits,
// spaces, and . _ - ' & while still blocking path traversal and slashes so the
// value can never escape the album lookup. The workflow re-validates server-side.
const ALBUM_RE = /^[A-Za-z0-9 ._\-'&]{1,80}$/;
export function isValidAlbum(name) {
  return typeof name === 'string' && ALBUM_RE.test(name) && !name.includes('..') && !name.includes('/') && !name.includes('\\');
}

// Set (or clear, with '') the curated album. Validated to safe chars so a bad
// value never leaves the device; the workflow re-validates (defense in depth).
export function setBigPictureAlbum(name) {
  const clean = (name || '').trim();
  try {
    if (!clean) localStorage.removeItem(BIG_PICTURE_ALBUM_KEY);
    else if (isValidAlbum(clean)) localStorage.setItem(BIG_PICTURE_ALBUM_KEY, clean);
  } catch (_) { /* storage unavailable — no-op */ }
}

// Fetch the owner's curated Big Picture album from the NAS. Same fail-quiet
// contract: null on any problem (no token, no album chosen, offline, 401),
// never an error wall — until wf-album-photos ships, this simply renders
// nothing, which is the correct honest default.
export async function fetchAlbumPhotos(album, { limit = 60 } = {}) {
  const token = bridgeToken();
  if (!token || !album || !isValidAlbum(album)) return null;
  try {
    const resp = await nasFetch(albumPhotosUrl(album, { limit }), {
      headers: { authorization: `Bearer ${token}` },
    });
    if (!resp || !resp.ok) return null;
    const json = await resp.json();
    const payload = Array.isArray(json) ? (json[0] || {}) : json;
    return { photos: payload.photos || [], total: typeof payload.total === 'number' ? payload.total : (payload.photos || []).length };
  } catch (_) {
    return null;
  }
}

// THE ORIGINAL GOES TO THE NAS WHEN IT FITS (Darrell 2026-09-23: "There's no
// path to upload photos from my cellphone to the nas!!!!! ... I should be able
// to back up my phone"). There was a path — Big Picture › Life Gallery — but it
// sent a 1600px/0.75 JPEG re-encode of every photo, which is a preview, not a
// backup. The sovereign photo server takes up to MAX_UPLOAD_BYTES of decoded
// image (photo_server.py:129, 8 MiB) and decides the type from the bytes'
// magic number (jpg / png / webp only). So the plan is pure and honest: the
// original bytes when they fit and are a type the server keeps; the reduced
// copy otherwise, with the reason named so the note can say it.
export const NAS_UPLOAD_MAX_BYTES = 8 * 1024 * 1024;
const NAS_KEPT_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export function uploadPlan(file, { maxBytes = NAS_UPLOAD_MAX_BYTES } = {}) {
  const size = file && Number.isFinite(file.size) ? file.size : 0;
  const type = String((file && file.type) || '').toLowerCase();
  if (!size) return { mode: 'reduced', reason: 'unknown-size' };
  if (!NAS_KEPT_TYPES.includes(type)) return { mode: 'reduced', reason: 'type-not-kept' };
  if (size > maxBytes) return { mode: 'reduced', reason: 'too-large' };
  return { mode: 'original', reason: 'fits' };
}

// Upload one photo (a data URL — the original when it fits, see uploadPlan)
// to the NAS. Returns { ok } | null.
// dest defaults to the shared family gallery. The caller falls back to
// device-local storage when this returns null (no token, offline, rejected) —
// the NAS is the better home, but a photo is never lost for lack of it.
export async function uploadPhoto(dataUrl, { dest = 'family', filename = '' } = {}) {
  const token = bridgeToken();
  if (!token || !dataUrl || !isValidDest(dest)) return null;
  // Keep the name to image chars only; the workflow re-sanitizes.
  const safeName = (filename || `photo-${Date.now()}.jpg`).replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 80);
  try {
    // Sovereign Python photo server (same-origin /nas-photos rewrite), NOT n8n —
    // the write path now matches the read path (Ways: Python-first, off n8n).
    const resp = await nasFetch(`${NAS_PHOTO_BASE}/upload`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ dest, filename: safeName, dataUrl }),
    }, { timeoutMs: 60000 });
    if (!resp || !resp.ok) return null;
    const json = await resp.json();
    const payload = Array.isArray(json) ? (json[0] || {}) : json;
    return payload && payload.ok ? payload : null;
  } catch (_) {
    return null;
  }
}
