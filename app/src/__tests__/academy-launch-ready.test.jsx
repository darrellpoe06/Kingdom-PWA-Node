// What a paying visitor meets on the day: the buying path, the sale report, and nothing unfinished (DR-2709).
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { LAUNCHED, POLICIES_APPROVED, META_PIXEL_ID } from '../modules/academy/launch.js';
import { keepIntent, readIntent, clearIntent, itemFor } from '../modules/academy/intent.js';
import { pixelUrl, track, keepAdClick, adClick } from '../modules/academy/pixel.js';
import { countSale } from '../modules/academy/paidReturn.js';
import { onRequestPost } from '../../functions/api/academy-reset-password.js';
import { reportSale, adMetadata, GRAPH } from '../../functions/_lib/academy-capi.js';

beforeEach(() => window.localStorage.clear());

describe('the launch switches', () => {
  it('never open the Academy on wording the owner has not approved', () => {
    expect(!LAUNCHED || POLICIES_APPROVED).toBe(true);
  });
  it('hold no pixel number that is not a number', () => {
    expect(META_PIXEL_ID === '' || /^\d{5,20}$/.test(META_PIXEL_ID)).toBe(true);
  });
  it('give a shared link its title and picture', () => {
    const html = readFileSync('academy/index.html', 'utf8');
    expect(html).toContain('property="og:image" content="https://poetech.us/academy-share.png"');
    expect(readFileSync('public/academy-share.png').length).toBeGreaterThan(1000);
  });
});

describe('what somebody came to buy', () => {
  it('names every thing on sale, the complete package included', () => {
    expect(itemFor('complete')).toEqual({ title: 'Complete Academy', price: 997 });
    expect(itemFor('digital').price).toBe(39);
    expect(itemFor('printed')).toBeNull(); // held for later
    expect(itemFor('')).toBeNull();
  });
  it('is kept for a week and no longer', () => {
    keepIntent('investor', 1000);
    expect(readIntent(2000)).toBe('investor');
    expect(readIntent(1000 + 8 * 86400000)).toBeNull();
    clearIntent();
    expect(readIntent(2000)).toBeNull();
  });
});

describe('Meta measurement', () => {
  it('sends nothing without a pixel number, or before launch', () => {
    const fetchImpl = vi.fn(async () => ({}));
    expect(track('PageView', {}, { id: '', live: true, fetchImpl })).toBe(false);
    expect(track('PageView', {}, { id: '123456789', live: false, fetchImpl })).toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });
  it('sends the path and the value, never what follows the path', () => {
    window.history.replaceState({}, '', '/academy/reset?token_hash=SECRET');
    const fetchImpl = vi.fn(async () => ({}));
    track('Purchase', { value: 197, eventId: 'o1' }, { id: '123456789', live: true, fetchImpl });
    const url = new URL(fetchImpl.mock.calls[0][0]);
    expect(url.origin + url.pathname).toBe('https://www.facebook.com/tr');
    expect([url.searchParams.get('ev'), url.searchParams.get('cd[value]'), url.searchParams.get('eid')]).toEqual(['Purchase', '197', 'o1']);
    expect(fetchImpl.mock.calls[0][0]).not.toContain('SECRET');
    expect(pixelUrl('abc', 'PageView')).toBeNull();
  });
  it('remembers the advertisement a visitor came by', () => {
    keepAdClick('?fbclid=AbC_123-x', 1700000000000);
    expect(adClick()).toBe('fb.1.1700000000000.AbC_123-x');
  });
  it('counts a real order once and a test order never', () => {
    const send = vi.fn(() => true);
    countSale({ id: 'a', price_cents: 9700, test: false }, send);
    countSale({ id: 'a', price_cents: 9700, test: false }, send);
    countSale({ id: 'b', price_cents: 9700, test: true }, send);
    expect(send.mock.calls).toEqual([['Purchase', { value: 97, eventId: 'a' }]]);
  });
  it('reports a sale from the server with a hashed email, and never a test sale', async () => {
    const posted = [];
    const fetchImpl = async (url, init) => {
      if (init?.method === 'POST') posted.push([url, JSON.parse(init.body)]);
      return new Response(JSON.stringify({ order: { metadata: { ua: 'Phone', fbc: 'fb.1.1700000000000.x' } } }), { status: 200 });
    };
    const db = (test) => async () => [{ id: 'o1', buyer_email: 'A@B.co ', price_cents: 19700, test }];
    const env = { ACADEMY_META_CAPI_TOKEN: 't' };
    expect(await reportSale(db(true), env, 'sq', { pixel: '123456789', fetchImpl })).toBe(false);
    expect(await reportSale(db(false), {}, 'sq', { pixel: '123456789', fetchImpl })).toBe(false);
    expect(await reportSale(db(false), env, 'sq', { pixel: '123456789', fetchImpl })).toBe(true);
    const [url, body] = posted[0];
    expect(url).toBe(`${GRAPH}/123456789/events`);
    expect(body.data[0]).toMatchObject({ event_name: 'Purchase', event_id: 'o1', custom_data: { currency: 'USD', value: 197 } });
    expect(body.data[0].user_data.em[0]).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(body)).not.toMatch(/a@b\.co/i);
  });
  it('keeps nothing about the buyer with Square unless reporting is on', () => {
    expect(adMetadata({}, 'Phone', 'fb.1.1700000000000.x')).toEqual({});
    expect(adMetadata({ ACADEMY_META_CAPI_TOKEN: 't' }, 'Phone', 'nonsense')).toEqual({ ua: 'Phone' });
  });
});

describe('the password link', () => {
  const env = { SUPABASE_URL: 'https://db.test', SUPABASE_SERVICE_KEY: 'k', ACADEMY_MAIL_ADDRESS: 'a@x.co', ACADEMY_MAIL_APP_PASSWORD: 'p' };
  const ask = (email, e = env) => ({
    env: e,
    request: new Request('https://poetech.test/api/academy-reset-password', { method: 'POST', body: JSON.stringify({ email }) }),
  });
  const server = (student, made = 200, app_metadata = {}) => {
    const calls = [];
    globalThis.fetch = vi.fn(async (url, init) => {
      calls.push([String(url), init?.method || 'GET']);
      if (String(url).includes('generate_link')) return new Response(JSON.stringify({ id: 'u1', hashed_token: 'TOK', app_metadata }), { status: made });
      return new Response(JSON.stringify(student ? [{ user_id: 'u1' }] : []), { status: 200 });
    });
    return calls;
  };

  it('sends one link in two minutes, on a timer of its own', async () => {
    const calls = server(true, 200, { academy_reset_at: new Date().toISOString() });
    const send = vi.fn();
    expect(await (await onRequestPost({ ...ask('s@x.co'), send })).json()).toEqual({ ok: true });
    expect(send).not.toHaveBeenCalled();
    expect(calls.map((c) => c[0]).join(' ')).not.toContain('verify_sent_at');
  });

  it('mails a student a link that opens the Academy', async () => {
    server(true);
    const send = vi.fn();
    const r = await onRequestPost({ ...ask('s@x.co'), send });
    expect(await r.json()).toEqual({ ok: true });
    expect(send.mock.calls[0][0]).toMatchObject({ to: 's@x.co' });
    expect(send.mock.calls[0][0].text).toContain('https://poetech.test/academy/reset?token_hash=TOK');
  });
  it('answers the same and mails nothing for anyone else', async () => {
    for (const [student, made] of [
      [false, 200],
      [true, 404],
    ]) {
      server(student, made);
      const send = vi.fn();
      const r = await onRequestPost({ ...ask('who@x.co'), send });
      expect(await r.json()).toEqual({ ok: true });
      expect(send).not.toHaveBeenCalled();
    }
  });
  it('says so when mail is off or the server fails, and never claims a link is coming', async () => {
    const off = await onRequestPost(ask('s@x.co', { ...env, ACADEMY_MAIL_APP_PASSWORD: '' }));
    expect(off.status).toBe(503);
    server(true, 500);
    expect((await onRequestPost({ ...ask('s@x.co'), send: vi.fn() })).status).toBe(502);
  });
});
