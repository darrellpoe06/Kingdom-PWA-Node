// TLC test payments: sandbox only, $1.00 cannot reach live money, nothing clinical reaches Square,
// only the TLC office can act, and the totals are Square's own.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SANDBOX, TEST_CENTS, createLink, linkBody, payMode, refund, report, row, sandbox, totals } from '../../functions/_lib/tlc-pay.js';
import { onRequestGet, onRequestPost } from '../../functions/api/tlc-pay.js';
import { verify } from '../../../scripts/tlc-square-sandbox.mjs';

const ENV = {
  TLC_CHECKOUT: 'test',
  TLC_SQUARE_ACCESS_TOKEN: 'tok',
  TLC_SQUARE_LOCATION_ID: 'L1',
  SUPABASE_URL: 'https://db.invalid',
  SUPABASE_SERVICE_KEY: 'svc',
};
const ATTEMPT = '11111111-2222-4333-8444-555555555555';
const reply = (data, status = 200) => ({ ok: status < 300, status, json: async () => data });

/** A small Square: idempotency, declines, refunds and payment listing. */
function fakeSquare() {
  const payments = new Map();
  const byKey = new Map();
  const seen = [];
  let n = 0;
  const fetchImpl = async (url, init = {}) => {
    seen.push(url);
    const u = new URL(url);
    const body = init.body ? JSON.parse(init.body) : null;
    if (u.pathname === '/v2/online-checkout/payment-links') {
      if (!byKey.has(body.idempotency_key)) {
        byKey.set(body.idempotency_key, { payment_link: { id: `link${++n}`, url: `https://sandbox.square.link/u/${n}` } });
      }
      return reply(byKey.get(body.idempotency_key));
    }
    if (u.pathname === '/v2/payments' && init.method === 'POST') {
      if (byKey.has(body.idempotency_key + body.source_id)) return byKey.get(body.idempotency_key + body.source_id);
      const good = body.source_id === 'cnon:card-nonce-ok';
      const p = {
        id: `payment-${++n}`,
        location_id: body.location_id,
        note: body.note,
        status: good ? 'COMPLETED' : 'FAILED',
        amount_money: body.amount_money,
        receipt_url: good ? 'https://squareupsandbox.com/receipt/preview/x' : undefined,
      };
      payments.set(p.id, p);
      const out = good ? reply({ payment: p }) : reply({ errors: [{ code: 'GENERIC_DECLINE' }] }, 402);
      byKey.set(body.idempotency_key + body.source_id, out);
      return out;
    }
    if (u.pathname === '/v2/payments') return reply({ payments: [...payments.values()] });
    if (u.pathname.startsWith('/v2/payments/')) {
      const p = payments.get(u.pathname.split('/').pop());
      return p ? reply({ payment: p }) : reply({ errors: [{ code: 'NOT_FOUND' }] }, 404);
    }
    if (u.pathname === '/v2/refunds') {
      const p = payments.get(body.payment_id);
      p.refunded_money = body.amount_money;
      return reply({ refund: { id: 'refund-1', status: 'PENDING' } });
    }
    return reply({}, 404);
  };
  return { fetchImpl, payments, seen };
}

afterEach(() => vi.unstubAllGlobals());

describe('the $1.00 price cannot reach live money', () => {
  it('has a test mode and no other', () => {
    expect(payMode(ENV)).toBe('test');
    expect(payMode({ ...ENV, TLC_CHECKOUT: 'on' })).toBeNull();
    expect(payMode({ ...ENV, TLC_CHECKOUT: 'live' })).toBeNull();
    expect(payMode({ ...ENV, TLC_SQUARE_ACCESS_TOKEN: '' })).toBeNull();
    expect(payMode({ SQUARE_ACCESS_TOKEN: 'x', SQUARE_LOCATION_ID: 'y' })).toBeNull();
  });
  it('names only the sandbox host, whatever the settings say', async () => {
    for (const file of ['functions/_lib/tlc-pay.js', 'functions/api/tlc-pay.js', '../scripts/tlc-square-sandbox.mjs']) {
      expect(readFileSync(resolve(process.cwd(), file), 'utf8')).not.toMatch(/connect\.squareup\.com|SQUARE_ENV/);
    }
    const square = fakeSquare();
    await report(sandbox('tok', square.fetchImpl), 'L1');
    expect(square.seen.every((u) => u.startsWith(SANDBOX))).toBe(true);
  });
});

describe('what Square is told', () => {
  it('is a price, a random reference and copay or self-pay, and nothing about the person or their care', () => {
    const body = linkBody({ kind: 'selfpay', attempt: ATTEMPT, locationId: 'L1', email: 'x@y.z', name: 'A Client', diagnosis: 'F41' });
    expect(body).toEqual({
      idempotency_key: `tlc-link-${ATTEMPT}`,
      order: {
        location_id: 'L1',
        reference_id: 'TLC-TEST-1111111122',
        line_items: [{ name: 'Self-pay (test)', quantity: '1', base_price_money: { amount: TEST_CENTS, currency: 'USD' } }],
      },
      checkout_options: { allow_tipping: false, enable_coupon: false, ask_for_shipping_address: false },
      payment_note: 'TLC-TEST selfpay 1111111122',
    });
    expect(TEST_CENTS).toBe(100);
  });
  it('refuses an unknown kind or a made-up attempt', () => {
    expect(linkBody({ kind: 'therapy', attempt: ATTEMPT, locationId: 'L1' })).toBeNull();
    expect(linkBody({ kind: '__proto__', attempt: ATTEMPT, locationId: 'L1' })).toBeNull();
    expect(linkBody({ kind: 'copay', attempt: 'again', locationId: 'L1' })).toBeNull();
  });
});

describe('who can act', () => {
  const post = (body, token = 'jwt', env = ENV) =>
    onRequestPost({
      env,
      request: new Request('https://poetech.us/api/tlc-pay', {
        method: 'POST',
        headers: token ? { authorization: `Bearer ${token}` } : {},
        body: JSON.stringify(body),
      }),
    });
  const site = (role) => {
    const square = fakeSquare();
    vi.stubGlobal('fetch', async (url, init) =>
      url.startsWith('https://db.invalid') ? reply(role === undefined ? {} : { role }) : square.fetchImpl(url, init)
    );
    return square;
  };
  const link = { action: 'link', kind: 'copay', attempt: ATTEMPT };

  it('is closed until the sandbox is connected', async () => {
    expect((await post(link, 'jwt', {})).status).toBe(503);
    expect(await (await onRequestGet({ env: {} })).json()).toEqual({ mode: null });
  });
  it('turns away a signed-out caller and anyone outside the office', async () => {
    const square = site('member');
    expect((await post(link, '')).status).toBe(401);
    expect((await post(link)).status).toBe(403);
    site(undefined);
    expect((await post(link)).status).toBe(403);
    expect(square.seen).toEqual([]);
  });
  it('lets an office admin open a test checkout', async () => {
    site('admin');
    const res = await post(link);
    expect(res.status).toBe(200);
    expect((await res.json()).url).toMatch(/^https:\/\/sandbox\.square\.link\//);
  });
});

describe('refunds and totals', () => {
  it('refunds only this office’s own paid test payments, once', async () => {
    const square = fakeSquare();
    const call = sandbox('tok', square.fetchImpl);
    square.payments.set('somebody-else', {
      id: 'somebody-else',
      location_id: 'L1',
      note: 'Academy',
      status: 'COMPLETED',
      amount_money: { amount: 5000, currency: 'USD' },
    });
    square.payments.set('mine-paid-1', {
      id: 'mine-paid-1',
      location_id: 'L1',
      note: 'TLC-TEST copay AA',
      status: 'COMPLETED',
      amount_money: { amount: 100, currency: 'USD' },
    });
    expect((await refund(call, 'L1', 'somebody-else')).error).toBe('unknown-payment');
    expect((await refund(call, 'L1', '../refunds')).error).toBe('bad-request');
    expect((await refund(call, 'L1', 'mine-paid-1')).cents).toBe(100);
    expect((await refund(call, 'L1', 'mine-paid-1')).error).toBe('already-refunded');
  });
  it('counts what was taken, not what was declined, and names a double charge', () => {
    const p = (id, status, ref, more) => row({ id, status, note: `TLC-TEST copay ${ref}`, amount_money: { amount: 100 }, ...more });
    const sum = totals([
      p('1', 'COMPLETED', 'A', { processing_fee: [{ amount_money: { amount: 33 } }] }),
      p('2', 'COMPLETED', 'B', { refunded_money: { amount: 100 } }),
      p('3', 'FAILED', 'C'),
      p('4', 'COMPLETED', 'A'),
    ]);
    expect(sum).toEqual({ collected: 300, refunded: 100, fees: 33, net: 167, declined: 1, chargedTwice: ['A'] });
  });
  it('opens one checkout for one attempt', async () => {
    const call = sandbox('tok', fakeSquare().fetchImpl);
    const asked = { kind: 'copay', attempt: ATTEMPT, locationId: 'L1' };
    expect((await createLink(call, asked)).linkId).toBe((await createLink(call, asked)).linkId);
  });
});

describe('the sandbox run', () => {
  it('passes every check against a Square that behaves', async () => {
    const results = await verify(sandbox('tok', fakeSquare().fetchImpl), 'L1', { wait: async () => {} });
    expect(results.length).toBeGreaterThan(15);
    expect(results.filter(([, passed]) => !passed)).toEqual([]);
  });
  it('fails when Square charges a repeat twice', async () => {
    const square = fakeSquare();
    let k = 0;
    const careless = (url, init) =>
      init?.method === 'POST' && url.endsWith('/v2/payments')
        ? square.fetchImpl(url, { ...init, body: JSON.stringify({ ...JSON.parse(init.body), idempotency_key: `k${k++}` }) })
        : square.fetchImpl(url, init);
    const results = await verify(sandbox('tok', careless), 'L1', { wait: async () => {} });
    expect(results.filter(([, passed]) => !passed).map(([name]) => name)).toContain('copay: the same request is not charged again');
  });
});
