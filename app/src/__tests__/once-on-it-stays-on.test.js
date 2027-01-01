// Notifications that were on are on after an update, and off stays off (DR-2627).
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { clearAppCaches } from '../lib/boot-fallback.js';
import { doorReady, forgetYes, keepPushOn, rememberYes, yesFor } from '../lib/push-stays.js';
import { watchPush } from '../lib/push-stays-boot.js';

const POINT = [4, ...Array.from({ length: 64 }, (_, i) => i)];
const KEY = Buffer.from(POINT).toString('base64url');
const sub = (endpoint, key = POINT) => ({
  endpoint,
  options: { applicationServerKey: new Uint8Array(key).buffer },
  unsubscribe: vi.fn(async () => true),
  toJSON: () => ({ endpoint, keys: { p256dh: 'p', auth: 'a' } }),
  getKey: () => new Uint8Array([1]).buffer,
});
const phone = (held, permission = 'granted') => {
  const w = {
    localStorage: window.localStorage,
    navigator: { serviceWorker: {}, userAgent: 'phone' },
    PushManager: function P() {},
    Notification: { permission, requestPermission: vi.fn(async () => permission) },
  };
  w.Notification.permission = permission;
  const reg = {
    scope: 'https://poetech.us/lovecorner/app/',
    pushManager: { getSubscription: vi.fn(async () => held), subscribe: vi.fn(async () => sub('new')) },
  };
  return { w, reg };
};
const db = (rows = []) => {
  const saved = [];
  const q = {
    select: () => q,
    eq: () => q,
    limit: async () => ({ data: rows, error: null }),
    upsert: (r) => {
      saved.push(r);
      return Object.assign(Promise.resolve({ error: null, data: [r] }), { select: async () => ({ data: [r], error: null }) });
    },
    delete: () => q,
  };
  return { saved, from: () => q };
};
const go = (p, supabase, userId = 'me') => keepPushOn({ registration: p.reg, supabase, vapidPublicKey: KEY, instanceId: 'church', userId, win: p.w });
beforeEach(() => window.localStorage.clear());

describe('once on, it stays on', () => {
  it('the phone lost it in an update: it is put back, and nobody is asked', async () => {
    const p = phone(null);
    const s = db();
    rememberYes(p.reg, 'me', ['message'], p.w);
    expect(await go(p, s)).toBe('put-back');
    expect(p.reg.pushManager.subscribe).toHaveBeenCalledTimes(1);
    expect(s.saved[0].topics).toEqual(['message']);
  });
  it('turned off stays off, and a phone that never said yes is left alone', async () => {
    const p = phone(null);
    expect(await go(p, db())).toBe('never-asked');
    rememberYes(p.reg, 'me', ['message'], p.w);
    forgetYes(p.reg, p.w);
    expect(await go(p, db())).toBe('never-asked');
    expect(p.reg.pushManager.subscribe).not.toHaveBeenCalled();
  });
  it('it is never put on for somebody else, or against what the phone allows', async () => {
    const p = phone(null);
    rememberYes(p.reg, 'me', ['message'], p.w);
    expect(await go(p, db(), 'someone-else')).toBe('not-theirs');
    const no = phone(null, 'default');
    expect(await go(no, db())).toBe('not-allowed');
    expect(no.w.Notification.requestPermission).not.toHaveBeenCalled();
  });
  it('a phone already on before this is written down, so the next update cannot lose it', async () => {
    const p = phone(sub('old'));
    expect(await go(p, db([{ topics: ['message', 'live'], user_id: 'me' }]))).toBe('on');
    expect(yesFor(p.reg, p.w).user).toBe('me');
  });
  it('a second yes adds to the first', () => {
    const p = phone(null);
    rememberYes(p.reg, 'me', ['message'], p.w);
    expect(rememberYes(p.reg, 'me', ['live'], p.w)).toContain('message');
  });
  it("the app's own repair keeps the worker and everything the person put on the phone", async () => {
    const unregister = vi.fn();
    const update = vi.fn(async () => {});
    const gone = [];
    await clearAppCaches(
      { serviceWorker: { getRegistrations: async () => [{ unregister, update }] } },
      { keys: async () => ['poetech-v9', 'poetech-keep-voice', 'poetech-keep-lessons'], delete: async (k) => gone.push(k) }
    );
    expect(unregister).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalled();
    expect(gone).toEqual(['poetech-v9']);
  });
  it('the page waits for the worker, and never without end', async () => {
    const reg = { scope: 'x' };
    expect(await doorReady({ navigator: { serviceWorker: { ready: Promise.resolve(reg) } } })).toBe(reg);
    expect(await doorReady({ navigator: { serviceWorker: { ready: new Promise(() => {}) } } }, 5)).toBe(null);
  });
  it('opening the app looks once, quietly, for the person signed in', async () => {
    const look = vi.fn(async () => 'on');
    const p = phone(null);
    const supabase = { auth: { getSession: async () => ({ data: { session: { user: { id: 'me' } } } }), onAuthStateChange: () => {} } };
    watchPush(p.reg, supabase, { win: p.w, look, key: async () => KEY, instance: async () => 'church', wait: 0 });
    await new Promise((r) => setTimeout(r, 30));
    expect(look).toHaveBeenCalledTimes(1);
  });
});
