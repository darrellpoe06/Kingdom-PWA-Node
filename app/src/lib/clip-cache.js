// =============================================================================
// clip-cache — the NAS voice's clips kept ON THE DEVICE (DR-0659)
// =============================================================================
// Darrell 2026-09-24: "So we need a direct connection to the nas for a good
// reading?!!! Can't we give everything it needs for quality without needing to
// reconnect with the nas?"
//
// Every piece of a reading the NAS voice makes is kept here, keyed by what it
// is — the voice, the model and the exact words — so a replay, a resume, a jump
// to a paragraph, or the rest of a reading after the connection drops plays
// from the device and never asks the NAS again.
//
// WHY IndexedDB AND NOT Cache Storage: the service worker (public/sw.js)
// deletes every cache but its own each time a new build activates, and this
// app deploys many times a day — a clip saved in Cache Storage would be gone
// by the evening. IndexedDB is the device's, not the worker's.
//
// Size: least-recently-played clips go first once the total passes the cap
// (300 MB unless the listener picks another). Everything is injectable (a
// Map-backed store for tests); every storage call is wrapped, and a store that
// cannot open means "not cached", never a broken reading.
// =============================================================================

import { sayNames } from './say-names.js';

/** The models behind the NAS voices (infra/nas-voice-lite/install.sh). */
export const LITE_MODELS = Object.freeze({ male: 'en_US-ryan-medium', female: 'en_US-amy-medium' });
export const CAP_KEY = 'poe-voice-cache-cap-mb';
export const DEFAULT_CAP_MB = 300;
// 2 to 50 GB were added for downloaded lessons (DR-0722): a course with its
// reading voice runs to gigabytes (every lesson, adult only: about 33 GB), and
// the limit is the person's to raise. The device's free space still decides.
export const CAP_CHOICES_MB = [100, 300, 600, 1000, 2000, 5000, 10000, 20000, 50000];

// THE READER MUST NOT SLOW DOWN OVER TIME (2026-10-07, DR-0786). Darrell, on
// the Firestick: "The reader begins to slow down on firestick... longer
// pauses... etc... over time... why?!" Measured against this file as it was:
//   • every put() AWAITED a full eviction — store.list() of EVERY clip on the
//     device, sorted — so with the fetch-ahead saving a sentence a second,
//     the device re-read its whole clip catalogue once a second, and the
//     scan grew with every lesson ever listened to (the cap is 300 MB; a
//     sentence is ~100 KB; that is thousands of rows per scan);
//   • every get() AWAITED a write (touch: read the row, write the row) BEFORE
//     handing the clip to the player — so the next sentence waited behind
//     the fetch-ahead's writes and scans in the same IndexedDB.
// A phone with a fast flash hid it. A Firestick's did not: the pause between
// sentences is exactly the time the next clip waits for the store, and that
// time grew. Now: a put only SCHEDULES an eviction, and only when the running
// total has passed the cap (one count at the start, then arithmetic); a get
// hands the clip over at once and the touch is batched into one write a
// little later. Pure timing is injectable so the suite proves both.
export const EVICT_DEBOUNCE_MS = 1500;
export const TOUCH_DEBOUNCE_MS = 2000;
/**
 * How many pieces the fetch-ahead asks the NAS for at once: EXACTLY the NAS
 * voice's own cap (VOICE_LITE_MAX_INFLIGHT, infra/nas-voice-lite, default 2).
 * It was 3: the third request was answered 503 busy and waited 600 ms+ to ask
 * again, and when that piece was the player's next sentence, so did the
 * listener. A CI test pins the two numbers together.
 */
export const AHEAD_CONCURRENCY = 2;
const MB = 1024 * 1024;

// cyrb53 — a fast 53-bit string hash; used twice with different seeds for a
// 106-bit key. Synchronous, so a key never waits on crypto.subtle (which a TV
// browser on plain http does not offer).
function cyrb53(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed; let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/**
 * The key for one clip: voice + model + the exact words sent — and, for a clip
 * the voice SPOKE at a pace other than 1 (2026-10-07), that pace. The 1x key
 * is unchanged, so every clip already saved on a device still answers.
 */
export function clipKey({ voice = 'male', model, text, speed = 1 }) {
  const m = model || LITE_MODELS[voice] || voice;
  const sp = Number(speed);
  const pace = Number.isFinite(sp) && sp > 0 && sp !== 1 ? `|@${sp}` : '';
  const keyOf = (t) => {
    const s = `${voice}|${m}${pace}|${t.replace(/\s+/g, ' ').trim()}`;
    return `v1-${cyrb53(s, 1)}${cyrb53(s, 2)}`;
  };
  // A sentence whose names are now said right is a new sentence (DR-2621). The one kept before is remembered
  // beside it: it still plays where the voice cannot be reached, so nobody's saved lesson goes quiet.
  const written = String(text || '');
  const said = sayNames(written, voice);
  const key = keyOf(said);
  if (said !== written) OLDER.set(key, keyOf(written));
  return key;
}
const OLDER = new Map();
/** The key this sentence was kept under before its names were said right, or ''. */
export const olderKey = (key) => OLDER.get(key) || '';
const offline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

export function loadCapMb(storage) {
  try {
    const s = storage || (typeof window !== 'undefined' ? window.localStorage : null);
    const n = Number(s && s.getItem(CAP_KEY));
    return CAP_CHOICES_MB.includes(n) ? n : DEFAULT_CAP_MB;
  } catch { return DEFAULT_CAP_MB; }
}
export function saveCapMb(mb, storage) {
  const n = CAP_CHOICES_MB.includes(Number(mb)) ? Number(mb) : DEFAULT_CAP_MB;
  try { const s = storage || (typeof window !== 'undefined' ? window.localStorage : null); if (s) s.setItem(CAP_KEY, String(n)); } catch { /* best-effort */ }
  return n;
}

/** A store held in memory — tests, and the fallback when IndexedDB is absent. */
export function memoryBackend() {
  const blobs = new Map(); const meta = new Map();
  return {
    async get(k) { return blobs.has(k) ? blobs.get(k) : null; },
    async put(k, blob, m) { blobs.set(k, blob); meta.set(k, { key: k, ...m }); },
    async del(k) { blobs.delete(k); meta.delete(k); },
    async list() { return [...meta.values()]; },
    async touch(k, at) { const m = meta.get(k); if (m) meta.set(k, { ...m, at }); },
    async touchMany(entries) { for (const [k, at] of entries) { const m = meta.get(k); if (m) meta.set(k, { ...m, at }); } },
    async getMeta(k) { return meta.has(k) ? meta.get(k) : null; },
    async setMeta(k, m) { if (blobs.has(k)) meta.set(k, { ...m, key: k }); },
    get size() { return blobs.size; },
  };
}

/** The device store: IndexedDB `poe-voice-clips` (blob + meta stores). */
export function indexedDbBackend(name = 'poe-voice-clips') {
  const idb = typeof indexedDB !== 'undefined' ? indexedDB : null;
  if (!idb) return null;
  let dbp = null;
  const db = () => {
    if (!dbp) {
      dbp = new Promise((resolve, reject) => {
        const req = idb.open(name, 1);
        req.onupgradeneeded = () => {
          const d = req.result;
          if (!d.objectStoreNames.contains('blob')) d.createObjectStore('blob');
          if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta');
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }).catch((e) => { dbp = null; throw e; });
    }
    return dbp;
  };
  const run = async (stores, mode, fn) => {
    const d = await db();
    return new Promise((resolve, reject) => {
      const tx = d.transaction(stores, mode);
      let out;
      Promise.resolve(fn(tx, (v) => { out = v; })).catch(reject);
      tx.oncomplete = () => resolve(out);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  };
  const req2p = (req) => new Promise((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); });
  return {
    get: (k) => run(['blob'], 'readonly', async (tx, set) => { set((await req2p(tx.objectStore('blob').get(k))) || null); }),
    put: (k, blob, m) => run(['blob', 'meta'], 'readwrite', (tx) => { tx.objectStore('blob').put(blob, k); tx.objectStore('meta').put({ key: k, ...m }, k); }),
    del: (k) => run(['blob', 'meta'], 'readwrite', (tx) => { tx.objectStore('blob').delete(k); tx.objectStore('meta').delete(k); }),
    list: () => run(['meta'], 'readonly', async (tx, set) => { set((await req2p(tx.objectStore('meta').getAll())) || []); }),
    touch: (k, at) => run(['meta'], 'readwrite', async (tx) => {
      const store = tx.objectStore('meta');
      const m = await req2p(store.get(k));
      if (m) store.put({ ...m, at }, k);
    }),
    // Several touches in ONE transaction (the batched path): each row is read
    // and re-put inside the same tx, so the store is opened once, not per clip.
    touchMany: (entries) => run(['meta'], 'readwrite', (tx) => {
      const store = tx.objectStore('meta');
      for (const [k, at] of entries) {
        const req = store.get(k);
        req.onsuccess = () => { if (req.result) store.put({ ...req.result, at }, k); };
      }
    }),
    getMeta: (k) => run(['meta'], 'readonly', async (tx, set) => { set((await req2p(tx.objectStore('meta').get(k))) || null); }),
    setMeta: (k, m) => run(['meta'], 'readwrite', (tx) => { tx.objectStore('meta').put({ ...m, key: k }, k); }),
  };
}

/**
 * @param {object} [o]
 * @param {object} [o.backend]  memoryBackend()/indexedDbBackend() shape
 * @param {() => number} [o.capBytes]  read at every eviction, so a new pick holds at once
 * @param {() => number} [o.now]
 */
export function createClipCache({ backend, capBytes, now = () => Date.now(), schedule } = {}) {
  const store = backend || indexedDbBackend() || memoryBackend();
  const cap = typeof capBytes === 'function' ? capBytes : () => loadCapMb() * MB;
  const later = typeof schedule === 'function' ? schedule : (typeof setTimeout === 'function' ? (fn, ms) => setTimeout(fn, ms) : (fn) => { fn(); return null; });
  let evicting = null;
  // Bytes on the device, counted ONCE from the store and then kept by
  // arithmetic; an eviction recounts authoritatively. null = not counted yet.
  let knownTotal = null;
  let evictTimer = null;
  let evictDue = false;
  const touches = new Map(); // key -> at, written in one batch
  let touchTimer = null;
  let touching = null;
  const countOnce = async () => {
    if (knownTotal == null) knownTotal = (await store.list()).reduce((n, m) => n + (m.bytes || 0), 0);
    return knownTotal;
  };
  const flushTouches = async () => {
    if (touchTimer != null) { try { clearTimeout(touchTimer); } catch { /* a scheduler without clear */ } touchTimer = null; }
    if (!touches.size) return touching || undefined;
    const entries = [...touches.entries()];
    touches.clear();
    touching = (async () => {
      try {
        if (typeof store.touchMany === 'function') await store.touchMany(entries);
        else for (const [k, at] of entries) { try { await store.touch(k, at); } catch { /* next */ } }
      } catch { /* the clips still play */ } finally { touching = null; }
    })();
    return touching;
  };
  const queueTouch = (key) => {
    touches.set(key, now());
    if (touchTimer == null) touchTimer = later(() => { touchTimer = null; return flushTouches(); }, TOUCH_DEBOUNCE_MS);
  };
  const scheduleEvict = () => {
    evictDue = true;
    if (evictTimer != null) return;
    evictTimer = later(() => { evictTimer = null; return evictDue ? api.evict() : undefined; }, EVICT_DEBOUNCE_MS);
  };
  const metaOf = async (k) => (typeof store.getMeta === 'function'
    ? store.getMeta(k)
    : ((await store.list()).find((m) => m.key === k) || null));
  const setMetaOf = async (k, m) => {
    if (typeof store.setMeta === 'function') return store.setMeta(k, m);
    const blob = await store.get(k);
    if (blob) await store.put(k, blob, m);
    return undefined;
  };
  const api = {
    async get(key) {
      try {
        let blob = await store.get(key);
        if (!blob && olderKey(key) && offline()) { key = olderKey(key); blob = await store.get(key); }
        // The clip goes to the player NOW; "last played" is written in a batch.
        if (blob) queueTouch(key);
        return blob || null;
      } catch { return null; }
    },
    async has(key) { try { return !!(await store.get(key)); } catch { return false; } },
    /** Forget one clip (DR-1251): a piece the player could not play is never served again. */
    async del(key) {
      let bytes = 0;
      try { const m = await metaOf(key); bytes = Number(m && m.bytes) || 0; } catch { /* unknown size */ }
      try { await store.del(key); } catch { return false; }
      if (knownTotal != null && bytes) knownTotal = Math.max(0, knownTotal - bytes);
      return true;
    },
    /** `pin` names a download that holds this clip (DR-0722): never evicted while held. */
    async put(key, blob, { pin = null } = {}) {
      if (!blob || !blob.size) return false;
      // A hold already on this clip is kept: a replay never un-keeps a download.
      let pins = pin ? [pin] : [];
      try { const old = await metaOf(key); if (old && Array.isArray(old.pins)) pins = [...new Set([...old.pins, ...pins])]; } catch { /* a fresh clip */ }
      let fresh;
      try { fresh = !(await metaOf(key)); } catch { fresh = true; }
      try { await store.put(key, blob, { bytes: blob.size, at: now(), ...(pins.length ? { pins } : {}) }); } catch { return false; }
      // No scan per save: one count, then arithmetic; the eviction is
      // scheduled, never awaited, and only once the cap is passed.
      try {
        if (knownTotal == null) await countOnce();
        else if (fresh) knownTotal += blob.size;
        if (knownTotal > cap()) scheduleEvict();
      } catch { /* counted at the next eviction */ }
      return true;
    },
    /** Write every pending "last played" and run any eviction that is due. For tests and for a page about to close. */
    async flush() {
      if (evictTimer != null) { try { clearTimeout(evictTimer); } catch { /* ignore */ } evictTimer = null; }
      await flushTouches();
      if (evictDue) await api.evict();
      else if (evicting) await evicting;
    },
    /** Bytes on the device as this cache knows them (counted once, then kept). */
    knownBytes() { return knownTotal; },
    // KEPT ON PURPOSE (DR-0722). A clip a person downloaded is held by name
    // ('<lesson>|<level>') and is never cleared to make room; only a clip
    // nobody holds is. Removing a download lets go of its name, and a clip
    // no download holds any more is deleted.
    async pin(key, owner) {
      try {
        const m = await metaOf(key);
        if (!m) return false;
        const pins = [...new Set([...(Array.isArray(m.pins) ? m.pins : []), owner])];
        await setMetaOf(key, { ...m, pins });
        return true;
      } catch { return false; }
    },
    /** Let go of `owner` on these keys; a clip held by nobody is deleted. Returns bytes freed. */
    async unpin(keys, owner) {
      let freed = 0;
      for (const key of keys) {
        try {
          const m = await metaOf(key);
          if (!m) continue;
          const pins = (Array.isArray(m.pins) ? m.pins : []).filter((p) => p !== owner);
          if (pins.length) { await setMetaOf(key, { ...m, pins }); continue; }
          await store.del(key); freed += m.bytes || 0;
        } catch { /* next */ }
      }
      if (knownTotal != null) knownTotal = Math.max(0, knownTotal - freed);
      return freed;
    },
    /** Let go of every download hold whose name starts with `prefix` ('' = all). */
    async unpinWhere(test) {
      let freed = 0;
      try {
        for (const m of await store.list()) {
          const pins = Array.isArray(m.pins) ? m.pins : [];
          if (!pins.length) continue;
          const keep = pins.filter((p) => !test(p));
          if (keep.length === pins.length) continue;
          if (keep.length) await setMetaOf(m.key, { ...m, pins: keep });
          else { await store.del(m.key); freed += m.bytes || 0; }
        }
      } catch { /* best-effort */ }
      if (knownTotal != null) knownTotal = Math.max(0, knownTotal - freed);
      return freed;
    },
    /** Bytes held by downloads (never evicted). */
    async pinnedBytes() {
      try { return (await store.list()).reduce((n, m) => n + (Array.isArray(m.pins) && m.pins.length ? (m.bytes || 0) : 0), 0); } catch { return 0; }
    },
    /** Least-recently-played first, until the total is under the cap. A clip a download holds is never cleared. */
    async evict() {
      if (evicting) return evicting;
      evictDue = false;
      evicting = (async () => {
        try {
          await flushTouches(); // "last played" must be current before least-recent is chosen
          const all = (await store.list()).slice().sort((a, b) => (a.at || 0) - (b.at || 0));
          let total = all.reduce((n, m) => n + (m.bytes || 0), 0);
          const limit = cap();
          for (const m of all) {
            if (total <= limit) break;
            if (Array.isArray(m.pins) && m.pins.length) continue;
            try { await store.del(m.key); total -= m.bytes || 0; } catch { /* next */ }
          }
          knownTotal = total;
          return total;
        } catch { return 0; } finally { evicting = null; }
      })();
      return evicting;
    },
    /** How many of these keys are on the device, and their size. */
    async status(keys) {
      try {
        const all = await store.list();
        const byKey = new Map(all.map((m) => [m.key, m]));
        let saved = 0; let bytes = 0;
        for (const k of keys) { const m = byKey.get(k) || byKey.get(olderKey(k)); if (m) { saved += 1; bytes += m.bytes || 0; } }
        return { saved, total: keys.length, bytes };
      } catch { return { saved: 0, total: keys.length, bytes: 0 }; }
    },
    async totalBytes() {
      try { return (await store.list()).reduce((n, m) => n + (m.bytes || 0), 0); } catch { return 0; }
    },
  };
  return api;
}

let shared = null;
/** The one device cache the reader uses. */
export function deviceClipCache() {
  if (!shared) shared = createClipCache();
  return shared;
}
/** Tests only. */
export function _setDeviceClipCacheForTests(c) { shared = c; }

/**
 * Fetch every piece not already on the device, `concurrency` at a time.
 * @param {object} o
 * @param {string[]} o.keys       one per piece
 * @param {(i:number) => Promise<Blob|null>} o.fetchPiece  the network, for piece i
 * @param {object} o.cache        createClipCache()
 * @param {number} [o.concurrency]
 * @param {(p:{saved:number,total:number,bytes:number}) => void} [o.onProgress]
 * @param {{aborted:boolean}} [o.signal]
 * @returns {Promise<{saved:number,total:number,bytes:number,failed:number}>}
 */
export async function cacheAhead({ keys, fetchPiece, cache, concurrency = 3, onProgress, signal }) {
  const total = keys.length;
  let saved = 0; let bytes = 0; let failed = 0;
  const st = await cache.status(keys);
  const todo = [];
  if (st.saved < total) {
    for (let i = 0; i < total; i++) if (!(await cache.has(keys[i]))) todo.push(i);
  }
  saved = total - todo.length; bytes = st.bytes;
  if (onProgress) onProgress({ saved, total, bytes });
  let next = 0;
  const worker = async () => {
    while (next < todo.length) {
      if (signal && signal.aborted) return;
      const i = todo[next++];
      let blob;
      try { blob = await fetchPiece(i); } catch { blob = null; }
      if (signal && signal.aborted) return;
      if (blob && blob.size && (await cache.put(keys[i], blob))) { saved += 1; bytes += blob.size; } else failed += 1;
      if (onProgress) onProgress({ saved, total, bytes });
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(concurrency, todo.length || 1)) }, worker));
  return { saved, total, bytes, failed };
}

/**
 * ONE READING'S PIECES, FROM THE DEVICE FIRST (DR-0659).
 * The player (clip-queue) and the fetch-ahead share this: a piece on the
 * device is played from the device; a piece that is not is fetched ONCE (the
 * player and the fetch-ahead wait on the same request), kept, and played.
 * @param {object} o
 * @param {string[]} o.keys           clipKey per piece
 * @param {(i:number, timeoutMs?:number) => Promise<{blob?:Blob,error?:string}>} o.fetchBlob  the network
 * @param {object} o.cache            createClipCache()
 * @param {(b:Blob) => string} o.makeUrl
 */
// ONLY AUDIO IS KEPT OR PLAYED (DR-1251). A blob that says it is something
// other than audio — an error page that arrived as text/html, a JSON refusal
// — used to be cached under the piece's key and handed to the player on every
// later reading of the same lesson, where it could not be decoded and the
// reading stopped at the same sentence every time. The voice's road already
// refuses a non-audio Content-Type (lib/voice-service.js synthesizeLite), so
// this is the same rule applied to what is KEPT: a blob whose own type names
// something that is not audio is never served. A blob with no type at all is
// trusted — the player, not this check, decides whether it decodes, and a
// piece that does not is fetched fresh (lib/clip-queue.js recover).
export async function looksLikeAudio(blob) {
  if (!blob || !blob.size) return false;
  const type = typeof blob.type === 'string' ? blob.type.trim().toLowerCase() : '';
  if (!type || type === 'application/octet-stream') return true;
  return /^audio\//.test(type);
}

export function createClipSource({ keys, fetchBlob, cache, makeUrl, isAudio = looksLikeAudio }) {
  const inflight = new Map();
  let fetches = 0;
  const fromNetwork = (i, timeoutMs) => {
    if (!inflight.has(i)) {
      inflight.set(i, (async () => {
        fetches += 1;
        let got;
        try { got = await fetchBlob(i, timeoutMs); } catch (e) { got = { error: (e && e.message) || 'fetch-failed' }; }
        if (got && got.blob && got.blob.size) {
          if (await isAudio(got.blob)) {
            if (got.keep !== false) await cache.put(keys[i], got.blob); // a stand-in is played, never kept under this voice's name (DR-2533)
          } else got = { error: 'voice-lite-not-audio' };
        }
        return got || { error: 'fetch-failed' };
      })().finally(() => inflight.delete(i)));
    }
    return inflight.get(i);
  };
  const forget = async (i) => { try { if (cache && typeof cache.del === 'function') await cache.del(keys[i]); } catch { /* best-effort */ } };
  return {
    /** For the player: a playable URL for piece i, or {error}. */
    async clip(i, timeoutMs) {
      const hit = await cache.get(keys[i]);
      if (hit) {
        if (await isAudio(hit)) return { url: makeUrl(hit), cached: true };
        await forget(i); // a kept blob that is not audio is dropped, and the piece asked for again
      }
      const got = await fromNetwork(i, timeoutMs);
      if (!got || got.error || !got.blob) {
        const before = olderKey(keys[i]) ? await cache.get(olderKey(keys[i])) : null;
        if (before && (await isAudio(before))) return { url: makeUrl(before), cached: true };
        return { error: (got && got.error) || 'voice-lite-empty' };
      }
      return { url: makeUrl(got.blob) };
    },
    /**
     * The piece AGAIN, from the voice, never from the device (DR-1251): what
     * the player asks for when a piece it was handed could not be played.
     */
    async fresh(i, timeoutMs) {
      await forget(i);
      inflight.delete(i);
      const got = await fromNetwork(i, timeoutMs);
      if (!got || got.error || !got.blob) return { error: (got && got.error) || 'voice-lite-empty' };
      return { url: makeUrl(got.blob), fresh: true };
    },
    /** Fetch every piece not on the device yet, a few at a time. */
    ahead({ concurrency = AHEAD_CONCURRENCY, onProgress, signal } = {}) {
      return cacheAhead({
        keys, cache, concurrency, onProgress, signal,
        // The player may have fetched it since the list was made.
        fetchPiece: async (i) => {
          const hit = await cache.get(keys[i]);
          if (hit) return hit;
          const got = await fromNetwork(i);
          return got && got.blob ? got.blob : null;
        },
      });
    },
    get fetches() { return fetches; },
  };
}

// WHICH PIECES MAKE UP A LESSON, REMEMBERED (so the panel can say truthfully
// whether a lesson is on the device the next time it is opened, without
// re-rendering the lesson to find out). owner -> { voice, keys }, the 40 most
// recent readings.
export const READING_KEYS_KEY = 'poe-voice-reading-keys';
const READINGS_KEPT = 40;
export function rememberReadingKeys(owner, voice, keys, storage) {
  if (!owner || !Array.isArray(keys) || !keys.length) return;
  try {
    const s = storage || (typeof window !== 'undefined' ? window.localStorage : null);
    if (!s) return;
    const all = JSON.parse(s.getItem(READING_KEYS_KEY) || '[]').filter((r) => r && r.owner !== owner);
    all.unshift({ owner, voice, keys });
    s.setItem(READING_KEYS_KEY, JSON.stringify(all.slice(0, READINGS_KEPT)));
  } catch { /* best-effort */ }
}
export function recallReadingKeys(owner, voice, storage) {
  try {
    const s = storage || (typeof window !== 'undefined' ? window.localStorage : null);
    const all = JSON.parse((s && s.getItem(READING_KEYS_KEY)) || '[]');
    const hit = all.find((r) => r && r.owner === owner && r.voice === voice);
    return hit && Array.isArray(hit.keys) ? hit.keys : null;
  } catch { return null; }
}

/** "34 of 120 pieces · 5.2 MB" */
export function formatSaved({ saved, total, bytes }) {
  const mb = bytes / MB;
  const size = mb >= 10 ? `${Math.round(mb)} MB` : `${mb.toFixed(1)} MB`;
  return `${saved} of ${total} piece${total === 1 ? '' : 's'} · ${size}`;
}
