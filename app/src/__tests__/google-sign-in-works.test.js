// @vitest-environment jsdom
// DR-2521: Google sign-in with a public key and no secret. Made-up people.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { googleAddress, backFromGoogle, finishGoogle, googleDirectHere, GOOGLE_RETURNS } from '../lib/google-direct.js';

const at = (pathname, search = '', hash = '') => ({
  location: { hostname: 'poetech.us', origin: 'https://poetech.us', pathname, search, hash },
  localStorage: window.localStorage,
  history: { replaceState: vi.fn() },
});
const ask = async (path, search) => new URL(await googleAddress({ win: at(path, search), clientId: 'key' }));
const answer = (url, more = {}) => '#' + new URLSearchParams({ state: url.searchParams.get('state'), id_token: 'note', ...more });

describe('Google sign-in with no secret', () => {
  beforeEach(() => window.localStorage.clear());

  it('asks only who the person is, and returns to the app they were in', async () => {
    const u = await ask('/lovecorner/app/', '?view=church&sub=projects');
    expect(u.origin).toBe('https://accounts.google.com');
    expect(u.searchParams.get('scope')).toBe('openid email profile');
    expect(u.searchParams.get('response_type')).toBe('id_token');
    expect(u.searchParams.get('redirect_uri')).toBe('https://poetech.us/lovecorner/app/');
    expect((await ask('/love-corner')).searchParams.get('redirect_uri')).toBe('https://poetech.us' + GOOGLE_RETURNS[0]);
  });
  it('comes back to the exact page, once, and the server gets the question the note answers', async () => {
    const u = await ask('/lovecorner/app/', '?view=church&sub=projects');
    const win = at('/lovecorner/app/', '', answer(u));
    const came = backFromGoogle(win);
    expect(came).toMatchObject({ token: 'note', back: '/lovecorner/app/?view=church&sub=projects', popup: false });
    expect(createHash('sha256').update(came.nonce).digest('hex')).toBe(u.searchParams.get('nonce'));
    expect(win.history.replaceState).toHaveBeenCalled();
    expect(backFromGoogle(win)).toBeNull();
    const signInWithIdToken = vi.fn(async () => ({ data: { session: {} }, error: null }));
    expect((await finishGoogle({ auth: { signInWithIdToken } }, came)).ok).toBe(true);
    expect(signInWithIdToken).toHaveBeenCalledWith({ provider: 'google', token: 'note', nonce: came.nonce });
  });
  it('takes no note this device did not ask for, and none that came late', async () => {
    const u = await ask('/tlc/app/');
    expect(backFromGoogle(at('/tlc/app/', '', '#state=other&id_token=note'))).toBeNull();
    vi.useFakeTimers({ now: Date.now() + 11 * 60 * 1000 });
    const came = backFromGoogle(at('/tlc/app/', '', answer(u)));
    vi.useRealTimers();
    expect(came.token).toBeNull();
    expect((await finishGoogle({}, came)).ok).toBe(false);
  });
  it('a sign-in link of our own is left alone, and nobody is sent from another address', () => {
    expect(backFromGoogle(at('/poetech-app/', '', '#access_token=a&refresh_token=b'))).toBeNull();
    expect(googleDirectHere({ location: { hostname: 'preview.example' } }, 'key')).toBe(false);
    expect(googleDirectHere({ location: { hostname: 'poetech.us' } }, '')).toBe(false);
  });
});
