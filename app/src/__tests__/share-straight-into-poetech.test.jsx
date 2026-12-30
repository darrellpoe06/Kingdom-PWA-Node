// @vitest-environment jsdom
// Darrell, 2026-12-30: "I want to be able to push these links directly to the research tab... So if I push here, I want to be able to
// do that" (DR-2543). The whole road: the Share sheet's post, the worker, the app, the box on Research.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { takeShared, wordsOf } from '../lib/shared-here.js';
import SharedPictures from '../components/SharedPictures.jsx';
import { onRequestPost } from '../../functions/poetech-app/share.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const LINK = 'https://youtu.be/F-5e1nLjoXY?si=abc';

/** The browser's kept stores, shared by the worker and the page as on a phone. */
function stores() {
  const all = new Map();
  return {
    open: async (n) => {
      if (!all.has(n)) all.set(n, new Map());
      const m = all.get(n);
      return { put: async (k, r) => void m.set(k, r), match: async (k) => m.get(k) };
    },
    has: async (n) => all.has(n),
    delete: async (n) => all.delete(n),
    keys: async () => [...all.keys()],
    match: async () => undefined,
  };
}
function worker(caches) {
  const on = {};
  const self = { location: { origin: 'https://poetech.us' }, addEventListener: (t, f) => (on[t] = f), registration: {}, clients: {}, navigator: {} };
  const Res = class {
    constructor(body, opts = {}) {
      this.body = body;
      this.headers = opts.headers;
    }
    json = async () => JSON.parse(this.body);
    blob = async () => this.body;
    static redirect = (to, status) => ({ to, status });
  };
  new Function('self', 'caches', 'fetch', 'Request', 'URL', 'Response', readFileSync('public/sw.js', 'utf8'))(
    self,
    caches,
    async () => null,
    class {},
    URL,
    Res
  );
  return (fields) => {
    let answer;
    const form = { get: (k) => (Array.isArray(fields[k]) ? null : fields[k]), getAll: (k) => fields[k] || [] };
    on.fetch({
      request: { method: 'POST', mode: 'navigate', url: 'https://poetech.us/poetech-app/share', formData: async () => form },
      respondWith: (x) => (answer = x),
    });
    return answer;
  };
}
const page = (caches, address) => {
  const at = new URL(address);
  return { location: { search: at.search, hash: at.hash, href: at.href }, history: { state: null, replaceState: vi.fn() }, caches };
};

describe('from the Share sheet to Research', () => {
  it('the phone is told PoeTech takes links, words and pictures, at an address both roads answer', () => {
    const m = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
    expect(m.share_target.action).toBe('/poetech-app/share');
    expect(m.share_target.action.startsWith(m.scope)).toBe(true);
    expect(JSON.parse(readFileSync('public/_routes.json', 'utf8')).include).toContain('/poetech-app/share');
  });
  it('a YouTube link is kept on the phone, the app opens on Research, and it is read once', async () => {
    const c = stores();
    const to = await worker(c)({ title: '', text: LINK, url: '' });
    expect(to).toEqual({ to: 'https://poetech.us/poetech-app/?view=research&shared=1', status: 303 });
    const w = page(c, to.to);
    expect(await takeShared(w)).toEqual({ words: LINK, pictures: [], missed: false });
    expect(w.history.replaceState.mock.calls[0][2].href).toBe('https://poetech.us/poetech-app/?view=research');
    expect(await takeShared(page(c, 'https://poetech.us/poetech-app/?view=research'))).toBe(null);
  });
  it('is still there after signing in first took the address away', async () => {
    const c = stores();
    await worker(c)({ text: LINK });
    expect((await takeShared(page(c, 'https://poetech.us/poetech-app/'))).words).toBe(LINK);
  });
  it('pictures come with it', async () => {
    const c = stores();
    await worker(c)({
      text: 'look',
      pictures: [
        { size: 5, type: 'image/png' },
        { size: 6, type: 'image/png' },
      ],
    });
    const got = await takeShared(page(c, 'https://poetech.us/poetech-app/?shared=1'));
    expect(got.pictures).toHaveLength(2);
    expect(got.missed).toBe(false);
  });
  it('with no worker awake the link still arrives, after the # where no server is told it', async () => {
    const form = new Map([['text', LINK]]);
    const res = await onRequestPost({
      request: { url: 'https://poetech.us/poetech-app/share', formData: async () => ({ get: (k) => form.get(k), getAll: () => [] }) },
    });
    const to = new URL(res.headers.get('location'));
    expect(res.status).toBe(303);
    expect(to.search).not.toContain('youtu');
    expect((await takeShared(page(stores(), to.href))).words).toBe(LINK);
  });
  it('says each thing once, the link last', () => {
    expect(wordsOf({ title: 'A talk', text: `A talk ${LINK}`, url: LINK })).toBe(`A talk\n${LINK}`);
    expect(wordsOf({ text: 'just words' })).toBe('just words');
  });
});

describe('shared pictures', () => {
  let box;
  let root;
  beforeEach(() => {
    box = document.createElement('div');
    root = createRoot(box);
  });
  afterEach(() => act(() => root.unmount()));
  it('are seen, and one tap sends them as feedback', async () => {
    const send = vi.fn(async () => ({ uploaded: true }));
    await act(async () =>
      root.render(createElement(SharedPictures, { shared: { pictures: ['a', 'b'], missed: false }, send, shrink: async (p) => `data:${p}` }))
    );
    expect(box.querySelectorAll('img')).toHaveLength(2);
    await act(async () => box.querySelector('button').click());
    expect(send.mock.calls[0][1].screenshots).toEqual(['data:a', 'data:b']);
    expect(box.textContent).toContain('Sent.');
  });
  it('say so when they did not all arrive', async () => {
    await act(async () => root.render(createElement(SharedPictures, { shared: { pictures: [], missed: true } })));
    expect(box.textContent).toContain('Share it once more');
  });
});
