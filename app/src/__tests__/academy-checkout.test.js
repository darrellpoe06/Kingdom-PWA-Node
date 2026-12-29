import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHmac } from 'node:crypto';
import * as checkout from '../../functions/api/academy-checkout.js';
import * as shop from '../modules/academy/shop.js';
import { onRequestPost as webhook } from '../../functions/api/academy-square-webhook.js';

const env = {
  ACADEMY_CHECKOUT: 'on',
  ACADEMY_SQUARE_ACCESS_TOKEN: 't',
  ACADEMY_SQUARE_LOCATION_ID: 'loc',
  ACADEMY_SQUARE_WEBHOOK_SIGNATURE_KEY: 'k',
  ACADEMY_SQUARE_WEBHOOK_URL: 'https://x.test/api/academy-square-webhook',
  SUPABASE_URL: 'https://db.test',
  SUPABASE_SERVICE_KEY: 's',
};
const sandbox = { ...env, ACADEMY_CHECKOUT: 'test', ACADEMY_SQUARE_ENV: 'sandbox' };
const PRODUCTS = [
  { id: 'investor', kind: 'course', title: 'Investor', price_cents: 39700, status: 'published', includes: [] },
  { id: 'homeowner', kind: 'course', title: 'Home', price_cents: 9700, status: 'draft', includes: [] },
  { id: 'complete-academy', kind: 'bundle', title: 'All', price_cents: 99700, status: 'published', includes: ['investor', 'homeowner'] },
  { id: 'ebook', kind: 'ebook', title: 'E', price_cents: 3900, status: 'published', includes: [] },
];
const calls = [];
function world({ files = [], held = [], admin = false, signedIn = true, squareDown = false, refunded = 39700, verified = 'a@b.co' } = {}) {
  calls.length = 0;
  vi.stubGlobal('fetch', async (url, init = {}) => {
    calls.push({ url, method: init.method || 'GET', body: init.body ? JSON.parse(init.body) : null });
    const answer = (data, ok = true) => ({ ok, status: ok ? 200 : 401, json: async () => data });
    if (url.includes('/auth/v1/user')) return answer({ id: 'u1', email: 'a@b.co' }, signedIn);
    if (url.includes('academy_admins')) return answer(admin ? [{ user_id: 'u1' }] : []);
    if (url.includes('academy_customers')) return answer([{ user_id: 'u1', verified_email: verified }]);
    if (url.includes('academy_product_files')) return answer(files.map((product_id) => ({ product_id })));
    if (url.includes('academy_products')) return answer(PRODUCTS);
    if (url.includes('academy_entitlements')) return answer(held.map((product_id) => ({ product_id })));
    if (url.includes('academy_orders')) return answer([{ id: '11111111-2222-3333-4444-555555555555' }]);
    if (url.includes('payment-links'))
      return answer({ payment_link: { id: 'l', version: 1, order_id: 'sq-order', url: 'https://square.test/pay' } }, !squareDown);
    if (url.includes('/v2/payments/')) return answer({ payment: { order_id: 'sq-order', refunded_money: { amount: refunded, currency: 'USD' } } });
    return answer('paid');
  });
}
afterEach(() => vi.unstubAllGlobals());

const buy = (productId, e = env, extra = {}) =>
  checkout.onRequestPost({
    env: e,
    request: new Request('https://x.test/api/academy-checkout', {
      method: 'POST',
      headers: { authorization: 'Bearer user' },
      body: JSON.stringify({ productId, ...extra }),
    }),
  });

describe('when the door is open', () => {
  it('is shut unless switched on, and never mixes test and live', () => {
    expect(checkout.checkoutMode(env)).toBe('on');
    expect(checkout.checkoutMode(sandbox)).toBe('test');
    for (const e of [
      {},
      { ...env, ACADEMY_CHECKOUT: undefined },
      { ...env, ACADEMY_SQUARE_ENV: 'sandbox' },
      { ...sandbox, ACADEMY_SQUARE_ENV: undefined },
      { ...env, ACADEMY_SQUARE_WEBHOOK_SIGNATURE_KEY: '' },
    ])
      expect(checkout.checkoutMode(e)).toBeNull();
  });
  it('takes nothing when shut', async () => {
    world();
    expect((await buy('investor', {})).status).toBe(503);
    expect(calls).toEqual([]);
  });
  it('lets only an administrator use test mode', async () => {
    world();
    expect((await buy('investor', sandbox)).status).toBe(503);
    world({ admin: true });
    expect((await buy('homeowner', sandbox)).status).toBe(200);
  });
});

describe('buying', () => {
  it('charges the database price, whatever the browser says, and records the order first', async () => {
    world();
    const res = await buy('investor', env, { price: 1, price_cents: 1 });
    expect(await res.json()).toEqual({ url: 'https://square.test/pay' });
    const link = calls.find((c) => c.method === 'POST' && c.url.includes('payment-links'));
    expect(link.body.order.line_items[0].base_price_money.amount).toBe(39700);
    expect(link.url).toContain('connect.squareup.com');
    expect(calls.findIndex((c) => c.url.includes('academy_orders'))).toBeLessThan(calls.indexOf(link));
    expect(calls.find((c) => c.method === 'PATCH').body).toEqual({ square_order_id: 'sq-order' });
  });
  it.each([
    ['a stranger', { signedIn: false }, 'investor', 401],
    ['an owner', { held: ['investor'] }, 'investor', 409],
    ['a bundle owner', { held: ['complete-academy'] }, 'investor', 409],
    ['a draft course', {}, 'homeowner', 400],
    ['a book with no file yet', {}, 'ebook', 400],
    ['a book the buyer already holds', { files: ['ebook'], held: ['ebook'] }, 'ebook', 409],
    ['Square being down', { squareDown: true }, 'investor', 502],
  ])('refuses %s', async (_, how, product, status) => {
    world(how);
    expect((await buy(product)).status).toBe(status);
  });
});

describe('books', () => {
  it('sells a download once its file exists, without asking for an address', async () => {
    world({ files: ['ebook'] });
    expect((await buy('ebook')).status).toBe(200);
    expect(calls.find((c) => c.url.includes('payment-links') && c.method === 'POST').body.checkout_options.ask_for_shipping_address).toBe(false);
  });
});

const tell = (event, { sign = true } = {}) => {
  const body = JSON.stringify(event);
  const signature = createHmac('sha256', 'k')
    .update(env.ACADEMY_SQUARE_WEBHOOK_URL + body)
    .digest('base64');
  return webhook({
    env,
    request: new Request(env.ACADEMY_SQUARE_WEBHOOK_URL, { method: 'POST', headers: { 'x-square-hmacsha256-signature': sign ? signature : 'nope' }, body }),
  });
};
const paid = {
  type: 'payment.updated',
  data: { object: { payment: { id: 'p1', order_id: 'sq-order', status: 'COMPLETED', amount_money: { amount: 39700, currency: 'USD' } } } },
};

describe('Square’s word', () => {
  it('is ignored unless signed', async () => {
    world();
    expect((await tell(paid, { sign: false })).status).toBe(400);
    expect(calls).toEqual([]);
  });
  it('grants on a completed payment and not before', async () => {
    world();
    await tell({ ...paid, data: { object: { payment: { ...paid.data.object.payment, status: 'APPROVED' } } } });
    expect(calls).toEqual([]);
    await tell(paid);
    expect(calls[0].url).toContain('rpc/academy_fulfil_order');
    expect(calls[0].body).toEqual({ p_square_order: 'sq-order', p_payment: 'p1', p_amount: 39700 });
  });
  it('asks Square for the total refunded before taking access back', async () => {
    world({ refunded: 500 });
    await tell({ type: 'refund.updated', data: { object: { refund: { status: 'COMPLETED', payment_id: 'p1' } } } });
    expect(calls.at(-1).body).toEqual({ p_square_order: 'sq-order', p_refunded: 500 });
  });
});

describe('the browser’s half', () => {
  const client = { auth: { getSession: async () => ({ data: { session: { access_token: 'tok' } } }) } };
  const says =
    (body, ok = true) =>
    async () => ({ ok, json: async () => body });
  it('treats anything unreadable as closed', async () => {
    expect(await shop.checkoutMode({ fetchImpl: says({ mode: 'on' }) })).toBe('on');
    for (const f of [says({ mode: 'yes' }), says({ mode: 'on' }, false), async () => Promise.reject(new Error('x'))])
      expect(await shop.checkoutMode({ fetchImpl: f })).toBeNull();
  });
  it('sends only the product and follows only a secure address', async () => {
    let sent;
    const r = await shop.startCheckout(client, 'investor', { fetchImpl: async (_, init) => ((sent = init), says({ url: 'https://square.test/pay' })()) });
    expect(r.url).toBe('https://square.test/pay');
    expect(JSON.parse(sent.body)).toEqual({ productId: 'investor' });
    expect((await shop.startCheckout(client, 'investor', { fetchImpl: says({ url: 'javascript:alert(1)' }) })).ok).toBe(false);
    expect((await shop.startCheckout(client, 'investor', { fetchImpl: says({ error: 'already-owned' }, false) })).message).toMatch(/already have/);
  });
});

describe('the Academy-only email check before a purchase', () => {
  it('a student who has not proved the address cannot start a payment', async () => {
    world({ verified: null });
    const r = await buy('investor');
    expect(r.status).toBe(409);
    expect(await r.json()).toEqual({ error: 'verify-email' });
    expect(calls.some((c) => c.url.includes('payment-links'))).toBe(false);
  });
  it('an address proved earlier does not count after the address changes', async () => {
    world({ verified: 'old@b.co' });
    expect((await buy('investor')).status).toBe(409);
  });
  it('capital letters do not make it a different address', async () => {
    world({ verified: 'A@B.co' });
    expect((await buy('investor')).status).toBe(200);
  });
  it('an administrator may buy without it', async () => {
    world({ verified: null, admin: true });
    expect((await buy('investor')).status).toBe(200);
  });
});
