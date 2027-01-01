// keep-app: once the app has settled, the phone keeps the rest of it, so a tab opens with no signal (DR-2452).
// On Wi-Fi, all of it, and only what changed since the last version. On cellular or with Data Saver on, only the tabs this
// person has opened before. Where the phone will not say which it is on (every iPhone), all of it once a day.
const DAY = 'poetech.kept-app-day';

export function keepAll(nav, store, today = new Date().toDateString()) {
  const c = nav && nav.connection;
  if (c && c.saveData) return false;
  if (c && c.type && c.type !== 'unknown') return c.type === 'wifi' || c.type === 'ethernet';
  try {
    if (store.getItem(DAY) === today) return false;
    store.setItem(DAY, today);
    return true;
  } catch {
    return false;
  }
}

export async function keepTheApp({ nav = navigator, get = fetch, store = window.localStorage } = {}) {
  const sw = nav.serviceWorker;
  if (!sw || !sw.controller || nav.onLine === false) return false;
  // Ask the phone not to clear the apps away when it runs short of room (DR-2580). An installed app is simply granted it.
  try {
    if (nav.storage?.persist && window.matchMedia?.('(display-mode: standalone)').matches) nav.storage.persist().catch(() => {});
  } catch {
    /* the phone decides */
  }
  try {
    const res = await get('/poetech-app/app-files.json', { cache: 'no-store' });
    if (!res.ok) return false;
    const { files } = await res.json();
    if (!Array.isArray(files) || !files.length) return false;
    sw.controller.postMessage({ type: 'KEEP_APP', files, all: keepAll(nav, store) });
    return true;
  } catch {
    return false; // no signal: the next opening tries again
  }
}
