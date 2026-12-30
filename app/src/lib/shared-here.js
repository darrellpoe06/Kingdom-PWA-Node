// What the phone's Share sheet handed to the app (DR-2543): read once, then let go.
//
// Darrell 2026-12-30: "I want to be able to push these links directly to the research tab." The worker keeps what was shared on this
// phone (public/sw.js, takeShare) and opens the app at ?shared=1. Nothing is sent until he presses Send.
const STORE = 'poetech-keep-shared';
const AT = '/poetech-app/share/kept/';

/** Apps repeat themselves: YouTube sends the link inside `text`, a browser sends title and url. Each is said once, the link last. */
export function wordsOf({ title = '', text = '', url = '' } = {}) {
  const say = [];
  for (const x of [title, text, url]) {
    const w = String(x || '').trim();
    if (w && !say.some((y) => y.includes(w))) say.push(w);
  }
  const link = (say.join(' ').match(/https?:\/\/\S+/) || [])[0] || '';
  if (!link) return say.join('\n');
  const rest = [...new Set(say.map((w) => w.replace(link, '').trim()).filter(Boolean))].join('\n');
  return rest ? `${rest}\n${link}` : link;
}

let taking = null;
/** { words, pictures: [File-like blobs], missed } or null when nothing was shared. */
export function takeShared(win = typeof window === 'undefined' ? null : window) {
  if (!win) return Promise.resolve(null);
  // Signing in or unlocking first may have changed the address, so what is kept is looked for either way.
  taking =
    taking ||
    read(win, new URLSearchParams(win.location.search).get('shared')).finally(() => {
      taking = null;
    });
  return taking;
}
async function read(win, asked) {
  let item = null;
  let pictures = [];
  try {
    const kept = (await win.caches.has(STORE)) ? await win.caches.open(STORE) : null;
    const got = kept && (await kept.match(`${AT}item`));
    if (got) {
      item = await got.json();
      const all = await Promise.all(Array.from({ length: item.pictures || 0 }, (_, i) => kept.match(AT + i)));
      pictures = await Promise.all(all.filter(Boolean).map((r) => r.blob()));
      await win.caches.delete(STORE);
    }
  } catch {
    /* no such store in this browser: the words may be after the # */
  }
  if (!item && asked) {
    try {
      item = JSON.parse(decodeURIComponent((win.location.hash.match(/shared=(.+)$/) || [])[1] || 'null'));
    } catch {
      item = null;
    }
  }
  // A reload is not a second share.
  if (!item && !asked) return null;
  const url = new URL(win.location.href);
  url.searchParams.delete('shared');
  url.hash = '';
  win.history.replaceState(win.history.state, '', url);
  const missed = asked === '0' || (item?.pictures || 0) > pictures.length;
  return item || missed ? { words: wordsOf(item || {}), pictures, missed } : null;
}
