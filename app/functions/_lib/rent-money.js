/* global AbortSignal, URLSearchParams, fetch */
// =============================================================================
// rent-money — rent paid here, step by step (DR-2321, migration 0382)
// =============================================================================
// Stripe holds the page the tenant pays on: card, bank account, Cash App Pay,
// Apple Pay and Google Pay, whichever the account has turned on. No card or bank
// number ever reaches us. This file makes that page and reads what Stripe says
// happened; the database decides what is rent.
// =============================================================================
const str = (v) => (typeof v === 'string' ? v : '');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** 'live' | 'practice' | null, from the key's own first letters. */
export function rentMode(env = {}) {
  const k = str(env.STRIPE_SECRET_KEY);
  if (/^(sk|rk)_live_/.test(k)) return 'live';
  return /^(sk|rk)_test_/.test(k) ? 'practice' : null;
}

/** What the tenant asked, checked. Pure. */
export function readAsk(b = {}) {
  const cents = Math.round(Number(b.amount) * 100);
  if (!UUID.test(str(b.tenancyId))) return { error: 'no-home' };
  if (!Number.isInteger(cents) || cents < 100 || cents > 2000000) return { error: 'amount' };
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(str(b.period))) return { error: 'month' };
  const rest = str(b.restOn);
  return { ask: { tenancyId: b.tenancyId, cents, period: b.period, restOn: /^\d{4}-\d{2}-\d{2}$/.test(rest) ? rest : null, note: str(b.note).slice(0, 500) } };
}

/** The page to pay on. Our own number rides on the session AND the payment, so a refund months later still finds it. Pure. */
export function stripePage({ id, label, cents, period, origin, email }) {
  const back = `${origin}/properties/app/?p=rent&rent_payment=${id}`;
  const p = new URLSearchParams({
    mode: 'payment',
    success_url: back,
    cancel_url: back,
    client_reference_id: id,
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'usd',
    'line_items[0][price_data][unit_amount]': String(cents),
    'line_items[0][price_data][product_data][name]': `Rent for ${period}, ${label}`.slice(0, 200),
  });
  for (const at of ['metadata', 'payment_intent_data[metadata]']) {
    p.set(`${at}[kind]`, 'rent');
    p.set(`${at}[rentPayment]`, id);
  }
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(str(email)) && !/@phone\./i.test(email)) p.set('customer_email', email);
  return p;
}

export const RENT_EVENTS = Object.freeze([
  'checkout.session.completed',
  'checkout.session.async_payment_succeeded',
  'checkout.session.async_payment_failed',
  'checkout.session.expired',
  'payment_intent.payment_failed',
  'charge.refunded',
  'charge.dispute.created',
]);

/** One Stripe event as a step of one rent payment, or null when it is not rent. Pure. */
export function rentStep(evt = {}) {
  const type = str(evt.type);
  if (!RENT_EVENTS.includes(type)) return null;
  const o = evt.data?.object || {};
  const md = o.metadata || {};
  // A dispute carries none of our words, only the payment it is about; the database knows whether that one is rent.
  const dispute = type === 'charge.dispute.created';
  if (!dispute && str(md.kind) !== 'rent') return null;
  const id = str(md.rentPayment);
  if (!dispute && !UUID.test(id)) return null;
  // A bank payment finishes the page days before the money arrives: finished is not paid.
  const step =
    type === 'checkout.session.completed'
      ? o.payment_status === 'paid'
        ? 'paid'
        : 'paying'
      : {
          'checkout.session.async_payment_succeeded': 'paid',
          'checkout.session.async_payment_failed': 'failed',
          'checkout.session.expired': 'expired',
          'payment_intent.payment_failed': 'failed',
          'charge.refunded': 'refunded',
          'charge.dispute.created': 'disputed',
        }[type];
  const cents = [o.amount_total, step === 'refunded' ? o.amount_refunded : null, o.amount].find((n) => Number.isInteger(n)) ?? null;
  return {
    p_payment: UUID.test(id) ? id : null,
    p_step: step,
    p_provider: 'stripe',
    p_ref: str(o.payment_intent) || (type.startsWith('payment_intent') ? str(o.id) : '') || null,
    p_event: str(evt.id) || null,
    p_amount_cents: cents,
    p_fee_cents: null,
    p_how: null,
    p_said: str(o.last_payment_error?.message) || str(o.reason) || null,
    p_live: evt.livemode === true,
  };
}

/** Which way they paid, in our own words. Pure. */
export function howPaid(details = {}) {
  const type = str(details.type);
  if (type === 'card') return { apple_pay: 'applepay', google_pay: 'googlepay' }[str(details.card?.wallet?.type)] || 'card';
  return { cashapp: 'cashapp', us_bank_account: 'bank', paypal: 'paypal', link: 'link' }[type] || type || null;
}

/** The fee and the way, asked of Stripe once it is paid. A miss is a blank, never a guess. */
export async function readReceipt(ref, env = {}, fetchImpl = fetch) {
  if (!/^pi_[A-Za-z0-9]+$/.test(str(ref)) || !str(env.STRIPE_SECRET_KEY)) return {};
  try {
    const r = await fetchImpl(`https://api.stripe.com/v1/payment_intents/${ref}?expand[]=latest_charge.balance_transaction`, {
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return {};
    const c = (await r.json()).latest_charge || {};
    const fee = c.balance_transaction?.fee;
    return { p_how: howPaid(c.payment_method_details), p_fee_cents: Number.isInteger(fee) ? fee : null };
  } catch {
    return {};
  }
}

/** A call to the database as the site itself. -> { ok, data, status } */
export async function askDatabase(env, name, args, fetchImpl = fetch) {
  const base = str(env.SUPABASE_URL).replace(/\/$/, '');
  const key = str(env.SUPABASE_SERVICE_KEY);
  if (!base || !key) return { ok: false, status: 503 };
  try {
    const r = await fetchImpl(`${base}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(10000),
    });
    const data = await r.json().catch(() => null);
    return { ok: r.ok, status: r.status, data, said: r.ok ? '' : str(data?.message) };
  } catch {
    return { ok: false, status: 502 };
  }
}
