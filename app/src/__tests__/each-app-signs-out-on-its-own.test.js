// @vitest-environment jsdom
// DR-2642 — signing out of one app leaves the others signed in; "every app" leaves them all. A made-up person.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createClient } from '@supabase/supabase-js';
import { deafWhenLeft, enterAllDoors, hereDoor, keepsPerDoor, leaveDoor } from '../lib/door-session.js';

const KEY = 'sb-example-auth-token';
const at = (pathname) => ({ pathname, search: '' });
const session = () => ({
  access_token: `h.${btoa(JSON.stringify({ exp: 4102444800, sub: 'u1' }))}.s`,
  refresh_token: 'r',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: 4102444800,
  user: { id: 'u1', aud: 'authenticated' },
});
const app = (pathname) => {
  const loc = at(pathname);
  const c = createClient('https://example.test', 'k', {
    auth: { storageKey: KEY, storage: keepsPerDoor(window.localStorage, loc), autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: vi.fn(async () => new Response('{}', { status: 200 })) },
  });
  return deafWhenLeft(c, window.localStorage, loc);
};
const whoIn = async (path) => (await app(path).auth.getSession()).data.session?.user?.id || null;
const APPS = { poetech: '/poetech-app/', lovecorner: '/lovecorner/app/', moore: '/moore/app/', tlc: '/tlc/app/', academy: '/academy/account' };

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem(KEY, JSON.stringify(session()));
});

describe('each app signs out on its own', () => {
  it.each(Object.entries(APPS))('leaving %s signs out of it and of no other', async (door, path) => {
    expect(hereDoor(at(path))).toBe(door);
    for (const p of Object.values(APPS)) expect(await whoIn(p)).toBe('u1');
    leaveDoor(door);
    for (const p of Object.values(APPS)) expect(await whoIn(p)).toBe(p === path ? null : 'u1');
  });
  it('signing in again opens that app, and an app already left cannot end the others', async () => {
    leaveDoor('lovecorner');
    const c = app(APPS.lovecorner);
    await c.auth.signOut({ scope: 'local' });
    expect(await whoIn(APPS.poetech)).toBe('u1');
    keepsPerDoor(window.localStorage, at(APPS.lovecorner)).setItem(KEY, JSON.stringify(session()));
    expect(await whoIn(APPS.lovecorner)).toBe('u1');
  });
  it('another app renewing its sign-in is not a sign-in here', () => {
    let tell;
    const c = deafWhenLeft({ auth: { onAuthStateChange: (f) => (tell = f) } }, window.localStorage, at(APPS.tlc));
    const heard = vi.fn();
    c.auth.onAuthStateChange(heard);
    leaveDoor('tlc');
    tell('TOKEN_REFRESHED', session());
    expect(heard).not.toHaveBeenCalled();
    tell('SIGNED_OUT', null);
    expect(heard).toHaveBeenCalledTimes(1);
  });
  it('every app at once: nothing is left signed in and no app remembers the goodbye', async () => {
    leaveDoor('tlc');
    enterAllDoors();
    await app(APPS.moore).auth.signOut({ scope: 'local' });
    for (const p of Object.values(APPS)) expect(await whoIn(p)).toBeNull();
    expect(window.localStorage.length).toBe(0);
  });
});
