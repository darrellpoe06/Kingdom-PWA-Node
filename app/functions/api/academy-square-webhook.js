// =============================================================================
// /api/academy-square-webhook — Square's signed word is what grants a course
// =============================================================================
// Every delivery is signature-checked before a byte is read. A completed payment marks the matching order
// paid and grants it once; a refund of the whole price takes that access back. A payment that matches no
// Academy order changes nothing, so the account's other sales pass by. A failure answers 502 and Square
// tries again.
import { verifySquareSignature, squareBase, squareHeaders } from '../_lib/square.js';
import { squareEnv, database, LIMIT_MS } from './academy-checkout.js';
import { confirmOrder } from '../_lib/academy-mail.js';
import { reportSale } from '../_lib/academy-capi.js';

const asStr = (v) => (typeof v === 'string' ? v : '');
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const cents = (money) => (money?.currency === 'USD' && Number.isInteger(money.amount) ? money.amount : null);

export async function onRequestPost({ request, env = {}, waitUntil }) {
  const key = asStr(env.ACADEMY_SQUARE_WEBHOOK_SIGNATURE_KEY);
  if (!key || !env.ACADEMY_SQUARE_ACCESS_TOKEN || !env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) return json({ error: 'not-open' }, 503);
  const body = await request.text();
  const address = asStr(env.ACADEMY_SQUARE_WEBHOOK_URL) || request.url;
  if (!(await verifySquareSignature(body, request.headers.get('x-square-hmacsha256-signature'), key, address))) return json({ error: 'bad-signature' }, 400);
  let event;
  try {
    event = JSON.parse(body);
  } catch {
    return json({ error: 'bad-json' }, 400);
  }
  const db = database(env);
  const rpc = (name, args) => db(`/rest/v1/rpc/${name}`, { method: 'POST', body: JSON.stringify(args) });
  try {
    const payment = event?.data?.object?.payment;
    if (/^payment\.(created|updated)$/.test(event?.type) && payment?.status === 'COMPLETED' && payment.id && payment.order_id) {
      const result = await rpc('academy_fulfil_order', { p_square_order: payment.order_id, p_payment: payment.id, p_amount: cents(payment.amount_money) });
      // Only the first word that pays an order sends mail and reports the sale. Neither failing undoes a purchase.
      if (result === 'paid') {
        const after = Promise.all([
          confirmOrder(db, env, payment.order_id).catch((e) => console.warn(`academy order mail failed: ${e?.message}`)),
          reportSale(db, env, payment.order_id, { settings: squareEnv(env) }).catch((e) => console.warn(`academy sale report failed: ${e?.message}`)),
        ]);
        if (waitUntil) waitUntil(after);
        else await after;
      }
      return json({ received: true, result });
    }
    const refund = event?.data?.object?.refund;
    if (/^refund\.(created|updated)$/.test(event?.type) && refund?.status === 'COMPLETED' && refund.payment_id) {
      // Ask Square for the total refunded so far: several part refunds can add up to the whole.
      const settings = squareEnv(env);
      const res = await fetch(`${squareBase(settings)}/v2/payments/${encodeURIComponent(refund.payment_id)}`, {
        headers: squareHeaders(settings),
        signal: AbortSignal.timeout(LIMIT_MS),
      });
      if (!res.ok) return json({ error: 'payment-unreadable' }, 502);
      const paid = (await res.json())?.payment;
      const result = await rpc('academy_refund_order', { p_square_order: asStr(paid?.order_id), p_refunded: cents(paid?.refunded_money) });
      return json({ received: true, result });
    }
    return json({ received: true, ignored: true });
  } catch {
    return json({ error: 'unavailable' }, 502);
  }
}
