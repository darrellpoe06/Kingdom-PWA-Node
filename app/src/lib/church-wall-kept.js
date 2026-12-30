// What the wall computer keeps for itself (DR-2530): the next service and its pictures, so it can go on with the internet away.
const PLAN = 'church-wall-plan';
const PICTURES = 'poetech-keep-church-wall'; // the app's own updates leave this one alone (sw.js KEEP_PREFIX)

export function keptPlan() {
  try {
    return JSON.parse(window.localStorage.getItem(PLAN) || 'null');
  } catch {
    return null;
  }
}
export function keepPlan(plan) {
  try {
    window.localStorage.setItem(PLAN, JSON.stringify(plan));
  } catch {
    /* it is held while the page is open */
  }
}
const address = (key) => `/church-wall-picture/${encodeURIComponent(key)}`;
const store = async () => (globalThis.caches ? globalThis.caches.open(PICTURES) : null);

/** A picture as an address this page can draw. `get` is asked only for one that is not kept yet. Null when it could not be had. */
export async function pictureFor(key, get) {
  try {
    const box = await store();
    const had = await box?.match(address(key));
    if (had) return await had.text();
    const got = await get();
    if (!got) return null;
    await box?.put(address(key), new Response(got)).catch(() => {});
    return got;
  } catch {
    try {
      return await get();
    } catch {
      return null;
    }
  }
}
/** Pictures of services that are over are let go. */
export async function letGo(keys) {
  try {
    const box = await store();
    const keep = new Set(keys.map((k) => new URL(address(k), window.location.origin).href));
    for (const r of (await box?.keys()) || []) if (!keep.has(r.url)) await box.delete(r);
  } catch {
    /* they are let go next time */
  }
}
/** The church website's own picture, as words the page can keep. */
export async function asData(src) {
  const r = await fetch(src);
  if (!r.ok) return null;
  const blob = await r.blob();
  if (!blob.type.startsWith('image/')) return null;
  return new Promise((done) => {
    const f = new FileReader();
    f.onload = () => done(f.result);
    f.onerror = () => done(null);
    f.readAsDataURL(blob);
  });
}
