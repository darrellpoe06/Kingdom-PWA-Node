// @vitest-environment jsdom
// DR-2521: Google sign-in with a public key and no secret. Made-up people.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { googleAgain } from '../../functions/google-again.js';
import { googleAddress, backFromGoogle, finishGoogle, googleDirectHere, startGoogleIfAsked, GOOGLE_CLIENT_ID, GOOGLE_RETURNS } from '../lib/google-direct.js';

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

describe('the key is in, and the house server turns itself on', () => {
  const root = resolve(process.cwd(), process.cwd().endsWith('app') ? '..' : '.');
  const key = readFileSync(`${root}/infra/nas-supabase/google-public-key.txt`, 'utf8').trim();
  const sh = readFileSync(`${root}/infra/nas-supabase/install.sh`, 'utf8');
  const block = sh.slice(sh.indexOf('GOOGLE_PUBLIC_KEY=$('), sh.indexOf('\nfi\n', sh.indexOf('GOOGLE_PUBLIC_KEY=$(')) + 4);
  const run = (env) => {
    const f = `${mkdtempSync(`${tmpdir()}/g-`)}/.env`;
    writeFileSync(f, env);
    execFileSync('sh', ['-eu', '-c', block], { env: { ...process.env, SRC: `${root}/infra/nas-supabase`, ENV_FILE: f } });
    return readFileSync(f, 'utf8');
  };
  it('one key, the same in the apps and on the server', () => {
    expect(GOOGLE_CLIENT_ID).toMatch(/^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/);
    expect(key).toBe(GOOGLE_CLIENT_ID);
    expect(googleDirectHere(at('/moore/app/'))).toBe(true);
  });
  it('fills in an empty key and nothing else, once; a key or an off switch somebody set stands', () => {
    const on = run('A=b=c\nGOOGLE_ENABLED=false\nGOOGLE_CLIENT_ID=\nGOOGLE_SECRET=\nZ=1\n');
    expect(on).toBe(`A=b=c\nGOOGLE_ENABLED=true\nGOOGLE_CLIENT_ID=${key}\nGOOGLE_SECRET=\nZ=1\n`);
    expect(run(on)).toBe(on);
    for (const theirs of ['GOOGLE_ENABLED=true\nGOOGLE_CLIENT_ID=other\n', `GOOGLE_ENABLED=false\nGOOGLE_CLIENT_ID=${key}\n`]) expect(run(theirs)).toBe(theirs);
  });
});

describe('an older app on the phone is sent to the road that works', () => {
  const old = (to) => googleAgain(`https://poetech.us/google-again?provider=google&redirect_to=${encodeURIComponent(to)}`);
  it('goes back to the app it came from, and never to an address that is not ours', () => {
    expect(old('https://poetech.us/lovecorner/app/')).toBe('https://poetech.us/lovecorner/app/?google_go=1');
    expect(old('https://poetech.us/tlc/app/?oauth_popup=1')).toBe('https://poetech.us/tlc/app/?google_go=1&oauth_popup=1');
    for (const bad of ['https://evil.example/lovecorner/app/', 'https://poetech.us.evil.example/', 'javascript:alert(1)', 'nothing', 'https://poetech.us/love-corner']) expect(old(bad)).toBe('https://poetech.us/poetech-app/?google_go=1');
    expect(googleAgain('https://poetech.us/google-again')).toBe('https://poetech.us/poetech-app/?google_go=1');
  });
  it('starts once, in the small window too, and the page they come back to does not start it again', async () => {
    window.localStorage.clear();
    const win = at('/lovecorner/app/', '?google_go=1&oauth_popup=1');
    win.history.replaceState = (_a, _b, p) => Object.assign(win.location, { pathname: p, search: '' });
    win.location.replace = vi.fn();
    expect(await startGoogleIfAsked(win)).toBe(true);
    expect(new URL(win.location.replace.mock.calls[0][0]).origin).toBe('https://accounts.google.com');
    expect(JSON.parse(window.localStorage.getItem('poe-google-asked'))).toMatchObject({ popup: true, back: '/lovecorner/app/' });
    expect(await startGoogleIfAsked(win)).toBe(false);
  });
  it('the family server hands the old address over, ahead of the sign-in server', () => {
    const kong = readFileSync(resolve(process.cwd(), process.cwd().endsWith('app') ? '..' : '.', 'infra/nas-supabase/kong.yml'), 'utf8');
    expect(kong).toContain('url: https://poetech.us/google-again');
    expect(kong).toContain('paths: [/auth/v1/authorize, /sb/auth/v1/authorize]');
  });
});
