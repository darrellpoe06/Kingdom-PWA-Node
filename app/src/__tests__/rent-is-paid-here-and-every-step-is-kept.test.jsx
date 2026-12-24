// @vitest-environment jsdom
// Rent paid in the app, every step kept (DR-2321).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { howPaid, readAsk, rentMode, rentStep, stripePage } from '../../functions/_lib/rent-money.js';
import { onRequestPost } from '../../functions/api/rent-checkout.js';
import { onRequestPost as hears } from '../../functions/api/stripe-webhook.js';
import { PayHere, PaymentRecord } from '../modules/properties/OnlineRent.jsx';
import { standsAt } from '../modules/properties/online-rent.js';
import { WEBHOOK_EVENTS } from '../../../scripts/poetech-plus-keys.mjs';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const ID = '11111111-1111-4111-8111-111111111111';
const HOME = '22222222-2222-4222-8222-222222222222';
let root;
let host;
const show = async (el) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(el));
  await act(async () => {});
};
const at = (id) => host.querySelector(`[data-testid="${id}"]`);
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});
const evt = (type, object = {}, more = {}) => ({
  id: 'evt_1',
  type,
  livemode: true,
  data: { object: { payment_intent: 'pi_1', amount_total: 60000, metadata: { kind: 'rent', rentPayment: ID }, ...object } },
  ...more,
});

describe('what Stripe says, read plainly', () => {
  it('finished is not paid: a bank payment is on its way until it lands', () => {
    expect(rentStep(evt('checkout.session.completed', { payment_status: 'unpaid' })).p_step).toBe('paying');
    expect(rentStep(evt('checkout.session.completed', { payment_status: 'paid' }))).toMatchObject({
      p_step: 'paid',
      p_payment: ID,
      p_ref: 'pi_1',
      p_amount_cents: 60000,
      p_live: true,
    });
    expect(rentStep(evt('checkout.session.async_payment_succeeded')).p_step).toBe('paid');
    expect(rentStep(evt('checkout.session.async_payment_failed')).p_step).toBe('failed');
    expect(rentStep(evt('charge.refunded', { amount: 60000, amount_total: undefined, amount_refunded: 5000 }))).toMatchObject({
      p_step: 'refunded',
      p_amount_cents: 5000,
    });
  });
  it('a purchase that is not rent is left to the store', () => {
    expect(rentStep(evt('checkout.session.completed', { metadata: { kind: 'book' } }))).toBeNull();
    expect(rentStep(evt('invoice.paid'))).toBeNull();
  });
  it('names the way they paid, and the installer listens for every step', () => {
    expect(howPaid({ type: 'card', card: { wallet: { type: 'apple_pay' } } })).toBe('applepay');
    expect(howPaid({ type: 'us_bank_account' })).toBe('bank');
    for (const e of ['checkout.session.async_payment_succeeded', 'checkout.session.async_payment_failed', 'charge.refunded', 'charge.dispute.created'])
      expect(WEBHOOK_EVENTS).toContain(e);
  });
  it('an amount or a month that makes no sense never reaches Stripe', () => {
    expect(readAsk({ tenancyId: HOME, amount: '0', period: '2026-12' }).error).toBe('amount');
    expect(readAsk({ tenancyId: HOME, amount: '600', period: 'December' }).error).toBe('month');
    expect(readAsk({ tenancyId: HOME, amount: '600.10', period: '2026-12' }).ask.cents).toBe(60010);
    const p = stripePage({ id: ID, label: 'One', cents: 60000, period: '2026-12', origin: 'https://poetech.us', email: '2175550100@phone.poetech.us' });
    expect(p.get('payment_intent_data[metadata][rentPayment]')).toBe(ID);
    expect(p.get('customer_email')).toBeNull();
    expect(rentMode({ STRIPE_SECRET_KEY: 'sk_test_x' })).toBe('practice');
  });
});

describe('the server', () => {
  const env = {
    STRIPE_SECRET_KEY: 'sk_test_x',
    STRIPE_WEBHOOK_SECRET: 'w',
    SUPABASE_URL: 'https://db.test',
    SUPABASE_SERVICE_KEY: 'svc',
    SUPABASE_ANON_KEY: 'anon',
  };
  const ask = (e = env, headers = { authorization: 'Bearer t' }) =>
    onRequestPost({
      env: e,
      request: new Request('https://poetech.us/api/rent-checkout', {
        method: 'POST',
        headers,
        body: JSON.stringify({ tenancyId: HOME, amount: '600', period: '2026-12' }),
      }),
    });
  it('does nothing without a key, or without knowing who is paying', async () => {
    vi.stubGlobal('fetch', vi.fn());
    expect((await ask({})).status).toBe(503);
    expect((await ask(env, {})).status).toBe(401);
    expect(fetch).not.toHaveBeenCalled();
  });
  it('asks the database first, says a test key is practice, and writes down a page that did not open', async () => {
    const calls = [];
    vi.stubGlobal('fetch', async (url, init) => {
      calls.push([String(url), init?.body]);
      if (String(url).includes('/auth/v1/user')) return new Response(JSON.stringify({ id: HOME, email: 'b@test.local' }));
      if (String(url).includes('open_online_rent')) return new Response(JSON.stringify({ id: ID, label: 'One' }));
      if (String(url).includes('api.stripe.com')) return new Response('{}', { status: 500 });
      return new Response('"kept"');
    });
    expect((await ask()).status).toBe(502);
    expect(JSON.parse(calls[1][1])).toMatchObject({ p_user: HOME, p_amount_cents: 60000, p_practice: true });
    expect(JSON.parse(calls[3][1])).toMatchObject({ p_step: 'could-not-open', p_said: 'Stripe answered 500' });
  });
  it('an unsigned word is not Stripe’s, and writes nothing', async () => {
    vi.stubGlobal('fetch', vi.fn());
    const r = await hears({
      env,
      request: new Request('https://poetech.us/api/stripe-webhook', {
        method: 'POST',
        headers: { 'stripe-signature': 't=1,v1=0' },
        body: JSON.stringify(evt('checkout.session.completed', { payment_status: 'paid' })),
      }),
    });
    expect(r.status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe('the tenant and the family', () => {
  const step = (o) => ({ id: 1, at: '2026-12-24T18:00:00Z', step: 'opened', provider: 'stripe', ...o });
  const pay = (steps, o = {}) => ({ id: ID, amount_cents: 60000, for_period: '2026-12', practice: false, steps, ...o });
  it('is not there until it is open, says practice is practice, and goes to the page', async () => {
    const io = { payHereMode: vi.fn(async () => null), openPayPage: vi.fn(async () => ({ ok: true, url: 'https://checkout.stripe.com/x' })) };
    await show(<PayHere tenancyId={HOME} amount="600" period="2026-12" io={io} />);
    expect(host.textContent).toBe('');
    act(() => root.unmount());
    io.payHereMode = async () => 'practice';
    const go = vi.fn();
    await show(<PayHere tenancyId={HOME} amount="600" period="2026-12" io={io} go={go} />);
    expect(host.textContent).toMatch(/Practice only\. No real money moves/);
    await act(async () => at('pay-here-go').click());
    expect(go).toHaveBeenCalledWith('https://checkout.stripe.com/x');
  });
  it('a page somebody closed never reads as paid', () => {
    expect(standsAt(pay([step()]))).toMatch(/Not finished. Nothing was charged/);
    expect(standsAt(pay([step(), step({ id: 2, step: 'paying' })]))).toMatch(/has not landed yet/);
  });
  it('shows every step with its receipt and its fee', async () => {
    const io = {
      loadOnlineRent: async () => ({
        ok: true,
        payments: [pay([step(), step({ id: 2, step: 'paid', how: 'cashapp', amount_cents: 60000, fee_cents: 1770, provider_ref: 'pi_1' })])],
      }),
    };
    await show(<PaymentRecord tenancyId={HOME} landed={ID} io={io} />);
    expect(at('landed').textContent).toBe('$600.00 for 2026-12: Paid.');
    expect(host.textContent).toMatch(/Paid by Cash App, \$600\.00, fee \$17\.70.*Receipt pi_1/);
  });
});
