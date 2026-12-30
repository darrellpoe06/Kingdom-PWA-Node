// TLC Therapy Solutions payments, TEST MONEY ONLY.
// - The host is Square's sandbox and nothing here can be pointed at live Square, so the $1.00 test price
//   cannot charge a real card. Live payments need new code, confirmed service prices and the owner's approval.
// - Square is told a random reference and "Copay" or "Self-pay". No name, email, diagnosis, service or date
//   of service. Card details are typed on Square's own page and never reach us.
// - Nothing is written to any PoeTech table, so a test can never appear as revenue or in the books.
export const SANDBOX = 'https://connect.squareupsandbox.com';
export const SQUARE_VERSION = '2026-09-16';
export const TEST_CENTS = 100;
export const TAG = 'TLC-TEST';
export const KINDS = Object.freeze({ copay: 'Copay', selfpay: 'Self-pay' });
export const LIMIT_MS = 12000;
const PAGES = 5;

const asStr = (v) => (typeof v === 'string' ? v.trim() : '');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PAYMENT_ID = /^[A-Za-z0-9_-]{8,64}$/;
const fail = (error, status = 400) => ({ error, status });

/** 'test' when wired, else null. There is no live mode. Pure. */
export function payMode(env = {}) {
  const wired = [env.TLC_SQUARE_ACCESS_TOKEN, env.TLC_SQUARE_LOCATION_ID, env.SUPABASE_URL, env.SUPABASE_SERVICE_KEY].every(asStr);
  return wired && asStr(env.TLC_CHECKOUT).toLowerCase() === 'test' ? 'test' : null;
}

/** One authorised call to Square's sandbox. -> { ok, data, code } | { ok: false, code, data } */
export function sandbox(token, fetchImpl = fetch) {
  return async (method, path, body) => {
    try {
      const res = await fetchImpl(`${SANDBOX}${path}`, {
        method,
        headers: { Authorization: `Bearer ${asStr(token)}`, 'Square-Version': SQUARE_VERSION, 'content-type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(LIMIT_MS),
      });
      const data = await res.json().catch(() => null);
      return { ok: res.ok, code: data?.errors?.[0]?.code || String(res.status), data };
    } catch {
      return { ok: false, code: 'square-unreachable', data: null };
    }
  };
}

export const refOf = (attempt) => asStr(attempt).replace(/-/g, '').slice(0, 10).toUpperCase();
export const noteOf = (kind, ref) => `${TAG} ${kind} ${ref}`;

/** The whole of what Square is told about a payment request. The price is ours, never the browser's. Pure. */
export function linkBody({ kind, attempt, locationId }) {
  if (!Object.hasOwn(KINDS, kind) || !UUID.test(asStr(attempt)) || !asStr(locationId)) return null;
  const ref = refOf(attempt);
  return {
    // The same attempt returns the same link, so a double press or a retry cannot open a second charge.
    idempotency_key: `tlc-link-${asStr(attempt)}`,
    order: {
      location_id: locationId,
      reference_id: `${TAG}-${ref}`,
      line_items: [{ name: `${KINDS[kind]} (test)`, quantity: '1', base_price_money: { amount: TEST_CENTS, currency: 'USD' } }],
    },
    checkout_options: { allow_tipping: false, enable_coupon: false, ask_for_shipping_address: false },
    payment_note: noteOf(kind, ref),
  };
}

export async function createLink(call, asked) {
  const body = linkBody(asked);
  if (!body) return fail('bad-request');
  const r = await call('POST', '/v2/online-checkout/payment-links', body);
  const link = r.data?.payment_link;
  if (!r.ok || !/^https:\/\//.test(link?.url || '')) return fail('square-refused', 502);
  return { url: link.url, linkId: link.id, ref: refOf(asked.attempt) };
}

const amount = (m) => (Number.isInteger(m?.amount) ? m.amount : 0);
const ours = (p, locationId) => p?.location_id === locationId && asStr(p?.note).startsWith(`${TAG} `);

/** A Square payment as the office sees it. Pure. */
export function row(p) {
  const [, kind = '', ref = ''] = asStr(p.note).split(' ');
  const paid = p.status === 'COMPLETED';
  const cents = amount(p.amount_money);
  const refunded = amount(p.refunded_money);
  let status = 'pending';
  if (p.status === 'FAILED' || p.status === 'CANCELED') status = 'declined';
  else if (paid) status = refunded >= cents ? 'refunded' : 'paid';
  return {
    id: p.id,
    kind: KINDS[kind] || kind,
    ref,
    status,
    cents,
    refunded,
    fee: (p.processing_fee || []).reduce((n, f) => n + amount(f.amount_money), 0),
    at: p.created_at || null,
    receipt: /^https:\/\//.test(p.receipt_url || '') ? p.receipt_url : null,
  };
}

/** Totals from Square's own records. A declined card is counted, never summed. Pure. */
export function totals(rows) {
  const taken = rows.filter((r) => r.status === 'paid' || r.status === 'refunded');
  const sum = (key) => taken.reduce((n, r) => n + r[key], 0);
  const perRef = taken.reduce((m, r) => m.set(r.ref, (m.get(r.ref) || 0) + 1), new Map());
  return {
    collected: sum('cents'),
    refunded: sum('refunded'),
    fees: sum('fee'),
    net: sum('cents') - sum('refunded') - sum('fee'),
    declined: rows.filter((r) => r.status === 'declined').length,
    chargedTwice: [...perRef].filter(([, n]) => n > 1).map(([ref]) => ref),
  };
}

export async function report(call, locationId) {
  const rows = [];
  let cursor = '';
  for (let page = 0; page < PAGES; page++) {
    const q = `location_id=${encodeURIComponent(locationId)}&sort_order=DESC&limit=100${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`;
    const r = await call('GET', `/v2/payments?${q}`);
    if (!r.ok) return fail('square-refused', 502);
    rows.push(...(r.data?.payments || []).filter((p) => ours(p, locationId)).map(row));
    cursor = r.data?.cursor || '';
    if (!cursor) break;
  }
  return { payments: rows, totals: totals(rows), partial: Boolean(cursor) };
}

/** Give back what is left on one of this office's test payments. The amount comes from Square. */
export async function refund(call, locationId, paymentId) {
  if (!PAYMENT_ID.test(asStr(paymentId))) return fail('bad-request');
  const got = await call('GET', `/v2/payments/${paymentId}`);
  const p = got.data?.payment;
  if (!got.ok || !ours(p, locationId)) return fail('unknown-payment', 404);
  if (p.status !== 'COMPLETED') return fail('not-paid', 409);
  const left = amount(p.amount_money) - amount(p.refunded_money);
  if (left <= 0) return fail('already-refunded', 409);
  const r = await call('POST', '/v2/refunds', {
    idempotency_key: `r-${paymentId}`.slice(0, 45),
    payment_id: paymentId,
    amount_money: { amount: left, currency: p.amount_money.currency },
    reason: 'Test refund',
  });
  if (!r.ok || !r.data?.refund?.id) return fail('square-refused', 502);
  return { refundId: r.data.refund.id, status: r.data.refund.status, cents: left };
}
