// A paid sale, reported to Meta from the server, on Square's signed word (DR-2709). The browser reports it too,
// under the same event id, so Meta counts it once; this one still counts a buyer who closes the page at Square.
// Off until ACADEMY_META_CAPI_TOKEN is set and the pixel has its number. Test orders are never sent.
import { squareBase, squareHeaders } from './square.js';
import { META_PIXEL_ID } from '../../src/modules/academy/launch.js';

export const GRAPH = 'https://graph.facebook.com/v25.0';
const LIMIT_MS = 12000;

const hex = async (text) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, '0')).join('');

/** What Square keeps beside the order for the report: the buyer's browser, and the ad they came by. Pure. */
export function adMetadata(env = {}, userAgent = '', fbc = '') {
  if (!env.ACADEMY_META_CAPI_TOKEN) return {};
  const ua = String(userAgent || '').slice(0, 255);
  const click = /^fb\.1\.\d{10,16}\.[\w-]{1,220}$/.test(fbc) && fbc.length <= 255 ? fbc : '';
  return { ...(ua ? { ua } : {}), ...(click ? { fbc: click } : {}) };
}

export async function reportSale(db, env, squareOrder, { settings, pixel = META_PIXEL_ID, fetchImpl = fetch, now = Date.now() } = {}) {
  const token = String(env.ACADEMY_META_CAPI_TOKEN || '').trim();
  if (!token || !pixel) return false;
  const [order] =
    (await db(`/rest/v1/academy_orders?square_order_id=eq.${encodeURIComponent(squareOrder)}&select=id,buyer_email,price_cents,test`)) || [];
  if (!order || order.test) return false;
  let kept = {};
  try {
    const r = await fetchImpl(`${squareBase(settings)}/v2/orders/${encodeURIComponent(squareOrder)}`, {
      headers: squareHeaders(settings),
      signal: AbortSignal.timeout(LIMIT_MS),
    });
    if (r.ok) kept = (await r.json())?.order?.metadata || {};
  } catch {
    /* the sale is still reported, only with less to match it by */
  }
  const user = {
    ...(order.buyer_email ? { em: [await hex(order.buyer_email.trim().toLowerCase())] } : {}),
    ...(kept.ua ? { client_user_agent: kept.ua } : {}),
    ...(kept.fbc ? { fbc: kept.fbc } : {}),
  };
  const res = await fetchImpl(`${GRAPH}/${pixel}/events`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      access_token: token,
      data: [
        {
          event_name: 'Purchase',
          event_time: Math.floor(now / 1000),
          event_id: order.id,
          action_source: 'website',
          event_source_url: 'https://poetech.us/academy/dashboard',
          user_data: user,
          custom_data: { currency: 'USD', value: order.price_cents / 100 },
        },
      ],
    }),
    signal: AbortSignal.timeout(LIMIT_MS),
  });
  if (!res.ok) throw new Error(`meta-${res.status}`);
  return true;
}
