// sw.js: the app opens from the phone, and an update never leaves it with nothing (DR-2452).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SRC = readFileSync(join(__dirname, '../../public/sw.js'), 'utf8').replace("'__SW_VERSION__'", "'new'");
const O = 'https://poetech.us';
const A = '/poetech-app/assets/';
const page = (js) => `<script type="module" src="${A}${js}"></script>`;
const reply = (body) => ({ ok: true, status: 200, type: 'basic', body, text: async () => body, clone: () => reply(body) });

function worker(net) {
  const on = {};
  const all = new Map();
  const key = (r) => new URL(typeof r === 'string' ? r : r.url, O).href;
  const cache = (n) => {
    if (!all.has(n)) all.set(n, new Map());
    const m = all.get(n);
    const get = async (r) => {
      const res = await net(new URL(key(r)).pathname);
      if (!res.ok) throw new Error('not ok');
      return res;
    };
    return {
      add: async (r) => m.set(key(r), await get(r)),
      put: async (r, res) => void m.set(key(r), res),
      match: async (r) => m.get(key(r)),
      keys: async () => [...m.keys()].map((url) => ({ url })),
      delete: async (r) => m.delete(key(r)),
    };
  };
  const caches = {
    open: async (n) => cache(n),
    keys: async () => [...all.keys()],
    delete: async (n) => all.delete(n),
    match: async (r) => {
      for (const m of all.values()) if (m.has(key(r))) return m.get(key(r));
      return undefined;
    },
  };
  const self = { addEventListener: (t, f) => (on[t] = f), clients: { claim: async () => {} }, location: { origin: O }, skipWaiting() {} };
  function Req(u) {
    this.url = key(u);
  }
  function Res(b) {
    Object.assign(this, reply(b));
  }
  const fetch = (r) => net(new URL(key(r)).pathname);
  new Function('self', 'caches', 'fetch', 'Request', 'Response', SRC)(self, caches, fetch, Req, Res);
  const wait = async (type, extra = {}) => {
    let p;
    on[type]({ waitUntil: (x) => (p = x), ...extra });
    await p;
  };
  const open = (path) =>
    new Promise((go) => {
      on.fetch({ request: { mode: 'navigate', url: O + path }, respondWith: (p) => Promise.resolve(p).then(go) });
    });
  const picture = async (url) => {
    const later = [];
    let given;
    on.fetch({ request: { mode: 'no-cors', method: 'GET', url: new URL(url, O).href }, respondWith: (p) => (given = p), waitUntil: (p) => later.push(p) });
    const res = await given.catch(() => null);
    for (let i = 0; i < later.length; i += 1) await later[i];
    return res && res.body;
  };
  return { all, cache, wait, open, picture };
}
const old = async (w) => {
  const c = w.cache('poetech-old');
  await c.put('/poetech-app/index.html', reply(page('main-OLDOLD11.js')));
  await c.put(`${A}main-OLDOLD11.js`, reply('old app'));
  await c.put(`${A}BusMinistry-OLDOLD11.js`, reply('old bus'));
};

describe('an update', () => {
  it('on a good signal the new version takes over whole, and the old one is let go', async () => {
    const w = worker(async (p) => (p.endsWith('.js') ? reply(p) : reply(page('main-NEWNEW11.js'))));
    await old(w);
    await w.wait('install');
    await w.wait('activate');
    expect([...w.all.keys()].filter((n) => !n.startsWith('poetech-keep-'))).toEqual(['poetech-new']);
    expect(await w.cache('poetech-new').match(`${A}main-NEWNEW11.js`)).toBeTruthy();
  });
  it('when the signal drops part way, the old copy stays and still opens', async () => {
    let up = true;
    const w = worker(async (p) => {
      if (!up || p.endsWith('.js')) throw new Error('no signal');
      return reply(page('main-NEWNEW11.js'));
    });
    await old(w);
    await w.wait('install');
    await w.wait('activate');
    up = false;
    expect([...w.all.keys()]).toContain('poetech-old');
    expect((await w.open('/poetech-app/')).body).toContain('OLDOLD11');
  });
  it('a file that did not change is carried over, not fetched again', async () => {
    const asked = [];
    const w = worker(async (p) => {
      asked.push(p);
      return p.endsWith('.js') ? reply('fetched') : reply(page('main-OLDOLD11.js'));
    });
    await old(w);
    await w.wait('install');
    expect((await w.cache('poetech-new').match(`${A}main-OLDOLD11.js`)).body).toBe('old app');
    expect(asked.filter((p) => p.endsWith('.js'))).toEqual([]);
  });
});

describe('keeping the rest of the app', () => {
  const files = [`${A}BusMinistry-NEWNEW11.js`, `${A}GivingBook-NEWNEW11.js`];
  const run = async (all) => {
    const w = worker(async (p) => (p.endsWith('.js') ? reply(p) : reply(page('main-NEWNEW11.js'))));
    await w.wait('install');
    await w.cache('poetech-keep-used').put('/used/BusMinistry.js', reply(''));
    await w.wait('message', { data: { type: 'KEEP_APP', files, all } });
    const c = w.cache('poetech-new');
    return [!!(await c.match(files[0])), !!(await c.match(files[1]))];
  };
  it('on Wi-Fi all of it; on cellular only what this person has opened, under its new name', async () => {
    expect(await run(true)).toEqual([true, true]);
    expect(await run(false)).toEqual([true, false]);
  });
});

describe('the lesson books', () => {
  const book = `${A}learn-courses-WEEKWK01.js`;
  it('stay on the phone through a release, and are not fetched again', async () => {
    const asked = [];
    const w = worker(async (p) => (asked.push(p), p.endsWith('.js') ? reply(p) : reply(page('main-NEWNEW11.js'))));
    await old(w);
    await w.cache('poetech-keep-lessons').put(book, reply('the book'));
    await w.wait('install');
    await w.wait('activate');
    await w.wait('message', { data: { type: 'KEEP_APP', files: [book, `${A}main-NEWNEW11.js`], all: true } });
    expect((await w.cache('poetech-keep-lessons').match(book)).body).toBe('the book');
    expect(asked).not.toContain(book);
  });
  it('a book no release names any more is let go', async () => {
    const w = worker(async (p) => (p.endsWith('.js') ? reply(p) : reply(page('main-NEWNEW11.js'))));
    await w.wait('install');
    await w.cache('poetech-keep-lessons').put(book, reply('last week'));
    const now = `${A}learn-courses-WEEKWK02.js`;
    await w.wait('message', { data: { type: 'KEEP_APP', files: [now], all: true } });
    expect((await w.cache('poetech-keep-lessons').keys()).map((r) => r.url.split('/').pop())).toEqual(['learn-courses-WEEKWK02.js']);
  });
});

describe('a picture the app ships', () => {
  const cover = '/poetech-app/lovecorner/cover.png';
  it('shows with no signal once it has been seen, and a changed one is there the next time', async () => {
    let now = 'first';
    const w = worker(async () => {
      if (!now) throw new Error('no signal');
      return reply(now);
    });
    expect(await w.picture(cover)).toBe('first');
    now = 'second';
    expect(await w.picture(cover)).toBe('first');
    now = null;
    expect(await w.picture(cover)).toBe('second');
    expect(await w.picture('/poetech-app/never-seen.png')).toBe(null);
  });
  it('keeps the 400 seen last, and nothing from another address', async () => {
    const w = worker(async (p) => reply(p));
    for (let i = 0; i < 405; i += 1) await w.picture(`/poetech-app/${i}.png`);
    await w.picture('https://photos.example/members/a.jpg');
    const kept = (await w.cache('poetech-keep-pictures').keys()).map((r) => r.url);
    expect(kept.length).toBe(400);
    expect(kept.some((u) => u.includes('example') || u.endsWith('/0.png'))).toBe(false);
  });
});

describe('opening', () => {
  it('a signal that hangs has three seconds, then the phone’s copy opens; a good one is always used', async () => {
    let hang = false;
    const w = worker((p) => (hang ? new Promise(() => {}) : Promise.resolve(reply(p.endsWith('.js') ? p : page('main-NEWNEW11.js')))));
    await w.wait('install');
    await w.cache('poetech-new').put('/poetech-app/index.html', reply('kept'));
    expect((await w.open('/poetech-app/')).body).toContain('NEWNEW11');
    hang = true;
    const t = Date.now();
    expect((await w.open('/poetech-app/')).body).toBe('kept');
    expect(Date.now() - t).toBeGreaterThan(2900);
  }, 10000);
});
