// Which monitor something goes up on (DR-2613). Chrome can say which monitors a computer has, once the person allows it, and can open
// a window on the one they choose. Where a browser cannot, or there is one monitor, everything opens as it always has.

const FILL = 'love-corner-fill';
const FULL = 'love-corner-full';
const READY = 'love-corner-ready';

/** Is there more than one monitor here, and a browser that can tell them apart? Two that copy each other count as one. */
export const severalMonitors = (w = window) => typeof w.getScreenDetails === 'function' && w.screen?.isExtended === true;

/** What a person calls it. `here`: the one this page is on. */
export function describe(all, here) {
  return all.map((s, i) => ({
    name: s.label || `Monitor ${i + 1}`,
    here: s === here,
    size: `${Math.round(s.width * (s.devicePixelRatio || 1))} by ${Math.round(s.height * (s.devicePixelRatio || 1))}`,
    box: { left: s.availLeft, top: s.availTop, width: s.availWidth, height: s.availHeight },
  }));
}

/** The monitors, or `ok: false` when the person or the browser said no. The browser asks once, the first time. */
export async function readMonitors(w = window) {
  try {
    const got = await w.getScreenDetails();
    return { ok: true, list: describe([...got.screens], got.currentScreen) };
  } catch {
    return { ok: false, list: [] };
  }
}

/** Open `address` over the whole of that monitor. The same `name` uses the window that is already open. Null: the browser stopped it. */
export function openOn(monitor, address, name, w = window) {
  const { left, top, width, height } = monitor.box;
  return w.open(address, name, `popup,left=${left},top=${top},width=${width},height=${height}`);
}

/** Lend this press to that window, so it can take the whole monitor. Only works from a press. */
export function fill(win, w = window) {
  try {
    win.postMessage({ type: FILL }, { targetOrigin: w.location.origin, delegate: 'fullscreen' });
    return true;
  } catch {
    return false; // its own Full screen button still does it
  }
}

/** The page that opened a window hears when it is there, and when it has the whole monitor. */
export function hearFrom(win, { onReady, onFull }, w = window) {
  const hear = (e) => {
    if (e.origin !== w.location.origin || e.source !== win) return;
    if (e.data?.type === READY) onReady?.();
    if (e.data?.type === FULL) onFull?.(e.data.ok === true);
  };
  w.addEventListener('message', hear);
  return () => w.removeEventListener('message', hear);
}

/** In a window that was opened on another monitor: take the whole of it when the page that opened it says so. `onFill` runs first. */
export function letItFill(onFill, w = window) {
  const from = w.opener;
  if (!from || from === w) return () => {};
  const tell = (m) => {
    try {
      from.postMessage(m, w.location.origin);
    } catch {
      /* that page has gone */
    }
  };
  const hear = (e) => {
    if (e.origin !== w.location.origin || e.source !== from || e.data?.type !== FILL) return;
    onFill?.();
    let asked;
    try {
      asked = w.document.documentElement.requestFullscreen?.();
    } catch {
      /* told below */
    }
    Promise.resolve(asked).then(
      () => tell({ type: FULL, ok: !!w.document.fullscreenElement }),
      () => tell({ type: FULL, ok: false })
    );
  };
  w.addEventListener('message', hear);
  tell({ type: READY });
  return () => w.removeEventListener('message', hear);
}
