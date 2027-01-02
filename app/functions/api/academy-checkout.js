// =============================================================================
// /api/academy-checkout — a signed-in Academy student buys a course
// =============================================================================
// Closed unless ACADEMY_CHECKOUT is set:
//   test  only Academy administrators, and only against Square's sandbox (no real money)
//   on    anyone, and only against live Square (a test card can never buy a real course)
// The price comes from the database, never from the browser. An order is recorded before the buyer is sent
// to Square, and nothing is granted here: /api/academy-square-webhook grants on Square's signed word.
// The Academy has its own ACADEMY_SQUARE_* settings so adding them opens nothing else.
import { createSquarePaymentLink, squareConfigured } from '../_lib/square.js';
import { adMetadata } from '../_lib/academy-capi.js';

export const LIMIT_MS = 12000;
const DOWNLOADS = ['ebook', 'audiobook', 'workbook'];
const asStr = (v) => (typeof v === 'string' ? v.trim() : '');
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export const squareEnv = (env = {}) => ({
  SQUARE_ACCESS_TOKEN: env.ACADEMY_SQUARE_ACCESS_TOKEN,
  SQUARE_LOCATION_ID: env.ACADEMY_SQUARE_LOCATION_ID,
  SQUARE_ENV: env.ACADEMY_SQUARE_ENV,
});

/** 'test' | 'on' | null. A mismatch between the switch and the Square it points at keeps the door shut. Pure. */
export function checkoutMode(env = {}) {
  const want = asStr(env.ACADEMY_CHECKOUT).toLowerCase();
  const sandbox = asStr(env.ACADEMY_SQUARE_ENV).toLowerCase() === 'sandbox';
  const wired =
    squareConfigured(squareEnv(env)) && asStr(env.ACADEMY_SQUARE_WEBHOOK_SIGNATURE_KEY) && asStr(env.SUPABASE_URL) && asStr(env.SUPABASE_SERVICE_KEY);
  if (!wired) return null;
  if (want === 'test' && sandbox) return 'test';
  if (want === 'on' && !sandbox) return 'on';
  return null;
}

export function database(env, fetchImpl = fetch) {
  const url = asStr(env.SUPABASE_URL).replace(/\/+$/, '');
  const key = asStr(env.SUPABASE_SERVICE_KEY);
  return async (path, { token, ...init } = {}) => {
    const res = await fetchImpl(`${url}${path}`, {
      ...init,
      headers: { apikey: key, Authorization: `Bearer ${token || key}`, 'content-type': 'application/json', ...init.headers },
      signal: AbortSignal.timeout(LIMIT_MS),
    });
    if (!res.ok) throw new Error(`database-${res.status}`);
    return res.status === 204 ? null : res.json().catch(() => null);
  };
}

export async function onRequestGet({ env = {} }) {
  return json({ mode: checkoutMode(env) });
}

export async function onRequestPost({ request, env = {} }) {
  const mode = checkoutMode(env);
  if (!mode) return json({ error: 'not-open' }, 503);
  const token = asStr(request.headers.get('authorization')).replace(/^Bearer\s+/i, '');
  if (!token) return json({ error: 'sign-in-required' }, 401);
  const asked = await request.json().catch(() => null);
  const productId = asStr(asked?.productId);
  if (!/^[a-z0-9-]{1,60}$/.test(productId)) return json({ error: 'unknown-product' }, 400);
  const db = database(env);
  try {
    let user;
    try {
      user = await db('/auth/v1/user', { token });
    } catch {
      return json({ error: 'sign-in-required' }, 401);
    }
    if (!user?.id) return json({ error: 'sign-in-required' }, 401);
    const who = `user_id=eq.${encodeURIComponent(user.id)}`;
    const isAdmin = async () => Boolean((await db(`/rest/v1/academy_admins?${who}&select=user_id`))?.length);
    if (mode === 'test' && !(await isAdmin())) return json({ error: 'not-open' }, 503);
    const [student] = (await db(`/rest/v1/academy_customers?${who}&select=user_id,verified_email`)) || [];
    if (!student) return json({ error: 'register-first' }, 409);
    // The Academy's own email check (academy-verify-email.js): a first purchase needs a proved address.
    const proved = user.email && asStr(student.verified_email).toLowerCase() === asStr(user.email).toLowerCase();
    if (!proved && !(await isAdmin())) return json({ error: 'verify-email' }, 409);

    const products = (await db('/rest/v1/academy_products?select=id,kind,title,price_cents,status,includes')) || [];
    const product = products.find((p) => p.id === productId);
    if (!product || !(product.price_cents > 0) || (mode === 'on' && product.status !== 'published')) return json({ error: 'unknown-product' }, 400);
    const parts = [product, ...(product.includes || []).map((id) => products.find((p) => p.id === id)).filter(Boolean)];
    // Live, nothing is sold that cannot be delivered: each download it promises has a file.
    const downloads = parts.filter((p) => DOWNLOADS.includes(p.kind)).map((p) => p.id);
    if (mode === 'on' && downloads.length) {
      const files = (await db('/rest/v1/academy_product_files?select=product_id')) || [];
      if (downloads.some((id) => !files.some((f) => f.product_id === id))) return json({ error: 'unknown-product' }, 400);
    }
    const posted = parts.some((p) => p.kind === 'physical_book');
    const held = (await db(`/rest/v1/academy_entitlements?${who}&revoked_at=is.null&select=product_id`)) || [];
    const owned = new Set(held.flatMap((h) => [h.product_id, ...(products.find((p) => p.id === h.product_id)?.includes || [])]));
    // A printed book can be bought again; a course or a download cannot.
    if (owned.has(productId) && !posted) return json({ error: 'already-owned' }, 409);

    const [order] = await db('/rest/v1/academy_orders', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        user_id: user.id,
        buyer_email: asStr(user.email),
        product_id: product.id,
        price_cents: product.price_cents,
        test: mode === 'test',
      }),
    });
    const link = await createSquarePaymentLink(
      {
        idempotency_key: order.id,
        order: {
          location_id: env.ACADEMY_SQUARE_LOCATION_ID,
          reference_id: order.id.replace(/-/g, '').slice(0, 40),
          line_items: [{ name: product.title.slice(0, 512), quantity: '1', base_price_money: { amount: product.price_cents, currency: 'USD' } }],
          metadata: { house: 'academy', product: product.id, ...adMetadata(env, request.headers.get('user-agent'), asStr(asked.fbc)) },
        },
        checkout_options: { enable_coupon: false, ask_for_shipping_address: posted, allow_tipping: false },
        ...(user.email ? { pre_populated_data: { buyer_email: String(user.email).slice(0, 256) } } : {}),
      },
      { env: squareEnv(env), successUrl: `${new URL(request.url).origin}/academy/dashboard`, fetchImpl: fetch }
    );
    if (link.error || !link.orderId) return json({ error: 'payment-unavailable' }, 502);
    // The buyer gets the address only once the order can be matched to their payment.
    await db(`/rest/v1/academy_orders?id=eq.${order.id}`, { method: 'PATCH', body: JSON.stringify({ square_order_id: link.orderId }) });
    return json({ url: link.url });
  } catch {
    return json({ error: 'unavailable' }, 502);
  }
}
