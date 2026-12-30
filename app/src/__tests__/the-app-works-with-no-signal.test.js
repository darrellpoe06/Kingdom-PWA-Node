// The app opens and works from what is on the phone (DR-2452). Darrell 2026-12-27.
// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { askKept, asOf, forgetAllKept, keep, kept, keptFor, sessionSoon, KEPT_CHANGED } from '../lib/kept.js';
import { askOnce, nothingCameBack, NO_ANSWER, REFUSED } from '../lib/church-access.js';
import { keepAll, keepTheApp } from '../lib/keep-app.js';
import supabase from '../lib/supabase.js';

const never = () => new Promise(() => {});
const ok = (value) => async () => ({ ok: true, value });
let me;
beforeEach(() => {
  window.localStorage.clear();
  me = 'u1';
  keptFor(() => me);
});
afterEach(() => vi.restoreAllMocks());

describe('what the phone remembers', () => {
  it('a live answer is used and kept; when none comes, the kept one is', async () => {
    expect(await askKept('role', ok('owner'))).toEqual({ ok: true, value: 'owner' });
    expect(await askKept('role', never, { wait: 10 })).toMatchObject({ ok: true, value: 'owner', kept: true });
    expect(await askKept('role', async () => ({ ok: false, reason: 'no-answer' }), { wait: 500 })).toMatchObject({ value: 'owner', kept: true });
    expect(await askKept('role', async () => Promise.reject(new Error('down')), { wait: 500 })).toMatchObject({ value: 'owner', kept: true });
  });
  it('with a good signal the new answer wins, whatever was kept', async () => {
    keep('role', 'owner');
    expect(await askKept('role', ok('member'))).toEqual({ ok: true, value: 'member' });
    expect(kept('role').value).toBe('member');
  });
  it('a kept no never closes a page: it waits for the church', async () => {
    for (const no of [null, false]) {
      keep('church', no);
      const r = await askKept('church', () => new Promise((go) => setTimeout(() => go({ ok: true, value: 'c1' }), 40)), { wait: 5 });
      expect(r).toEqual({ ok: true, value: 'c1' });
    }
  });
  it('a refusal is obeyed at once, and forgets', async () => {
    keep('role', 'owner');
    expect(await askKept('role', async () => ({ ok: false, reason: 'refused' }))).toEqual({ ok: false, reason: 'refused' });
    expect(kept('role')).toBeNull();
  });
  it('a late answer that differs is told once, and one that agrees is not', async () => {
    const heard = vi.fn();
    window.addEventListener(KEPT_CHANGED, heard);
    keep('role', 'owner');
    const late = (v) => () => new Promise((go) => setTimeout(() => go({ ok: true, value: v }), 30));
    await askKept('role', late('owner'), { wait: 5 });
    await new Promise((go) => setTimeout(go, 60));
    expect(heard).not.toHaveBeenCalled();
    await askKept('role', late('member'), { wait: 5 });
    await new Promise((go) => setTimeout(go, 60));
    expect(heard).toHaveBeenCalledTimes(1);
    window.removeEventListener(KEPT_CHANGED, heard);
  });
  it('is one person’s, ends in 14 days, and is gone at sign-out', () => {
    keep('classes', ['mine']);
    me = 'u2';
    expect(kept('classes')).toBeNull();
    me = 'u1';
    expect(kept('classes', Date.now() + 13 * 86400000)).toBeTruthy();
    expect(kept('classes', Date.now() + 15 * 86400000)).toBeNull();
    keep('classes', ['mine']);
    window.localStorage.setItem('something-else', '1');
    forgetAllKept();
    expect(kept('classes')).toBeNull();
    expect(window.localStorage.getItem('something-else')).toBe('1');
    me = null;
    keep('classes', ['nobody']);
    expect(Object.keys(window.localStorage)).toEqual(['something-else']);
  });
  it('says how old it is', () => {
    const now = new Date('2026-12-27T12:00:00');
    expect(asOf(new Date('2026-12-27T10:42:00').getTime(), now)).toMatch(/^today at 10:42/);
    expect(asOf(new Date('2026-12-26T19:05:00').getTime(), now)).toMatch(/Dec 26/);
  });
});

describe('a dropped signal is not a refusal', () => {
  it.each([
    [{ status: 0, error: { message: 'TypeError: Failed to fetch', code: '' } }, true],
    [{ error: { message: 'Load failed' } }, true],
    [{ status: 502, error: { message: 'Bad gateway' } }, true],
    [{ status: 401, error: { message: 'JWT expired', code: 'PGRST301' } }, true],
    [{ status: 403, error: { message: 'permission denied', code: '42501' } }, false],
    [{ status: 400, error: { message: 'no church to read', code: 'P0001' } }, false],
    [{ data: 1 }, false],
  ])('%j', async (res, dropped) => {
    expect(nothingCameBack(res)).toBe(dropped);
    if (res.error) expect((await askOnce(async () => res)).reason).toBe(dropped ? NO_ANSWER : REFUSED);
  });
});

describe('who is signed in, with no signal', () => {
  const s = { access_token: 'a', user: { id: 'u1' } };
  it('uses the saved sign-in after a moment, and never after a sign-out', async () => {
    expect((await sessionSoon(never, () => s, { wait: 5 })).data.session).toBe(s);
    expect(
      (
        await sessionSoon(
          async () => ({ data: { session: null }, error: { message: 'Failed to fetch' } }),
          () => s
        )
      ).data.session
    ).toBe(s);
    expect(
      (
        await sessionSoon(
          async () => ({ data: { session: null }, error: null }),
          () => s
        )
      ).data.session
    ).toBeNull();
    let stored = s;
    const slow = () => new Promise((go) => setTimeout(() => go({ data: { session: null }, error: null }), 30));
    const asked = sessionSoon(slow, () => stored, { wait: 5 });
    stored = null;
    expect((await asked).data.session).toBeNull();
  });
  it('the client still sends its own requests with the live key, through the seam it reads', async () => {
    // If the library drops this seam, pages would send an old key on a slow signal: fail here first.
    expect(typeof supabase._getSessionToken).toBe('function');
    expect(Object.prototype.hasOwnProperty.call(supabase, '_getSessionToken')).toBe(true);
    expect(await supabase._getSessionToken()).toBeNull();
  });
});

describe('the phone keeps the app', () => {
  const store = () => window.localStorage;
  it('all of it on Wi-Fi, only what is used on cellular or with Data Saver, once a day where it cannot tell', () => {
    expect(keepAll({ connection: { type: 'wifi' } }, store())).toBe(true);
    expect(keepAll({ connection: { type: 'cellular' } }, store())).toBe(false);
    expect(keepAll({ connection: { type: 'wifi', saveData: true } }, store())).toBe(false);
    expect(keepAll({}, store(), 'Sun')).toBe(true);
    expect(keepAll({}, store(), 'Sun')).toBe(false);
    expect(keepAll({}, store(), 'Mon')).toBe(true);
  });
  it('hands the list to the worker, and asks for nothing with no signal', async () => {
    const postMessage = vi.fn();
    const get = vi.fn(async () => ({ ok: true, json: async () => ({ files: ['/a.js'] }) }));
    const nav = { onLine: true, connection: { type: 'cellular' }, serviceWorker: { controller: { postMessage } } };
    expect(await keepTheApp({ nav, get, store: store() })).toBe(true);
    expect(postMessage).toHaveBeenCalledWith({ type: 'KEEP_APP', files: ['/a.js'], all: false });
    expect(await keepTheApp({ nav: { ...nav, onLine: false }, get, store: store() })).toBe(false);
    expect(get).toHaveBeenCalledTimes(1);
  });
});
