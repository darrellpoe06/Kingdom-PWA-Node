// =============================================================================
// /api/tlc-pay — TLC Therapy Solutions test payments (Square SANDBOX only)
// =============================================================================
// GET says whether testing is open. Every POST needs a signed-in owner or admin of the TLC office, decided
// by the database (my_office_instance_role, 0193) under the caller's own sign-in. No existing permission
// changes. The rules that keep money, records and clinical data apart are in ../_lib/tlc-pay.js.
import { LIMIT_MS, createLink, payMode, refund, report, sandbox } from '../_lib/tlc-pay.js';

const asStr = (v) => (typeof v === 'string' ? v.trim() : '');
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function officeRole(env, token, fetchImpl = fetch) {
  const url = asStr(env.SUPABASE_URL).replace(/\/+$/, '');
  const res = await fetchImpl(`${url}/rest/v1/rpc/my_office_instance_role`, {
    method: 'POST',
    headers: { apikey: asStr(env.SUPABASE_SERVICE_KEY), Authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: '{}',
    signal: AbortSignal.timeout(LIMIT_MS),
  });
  if (res.status === 401 || res.status === 403) return null;
  if (!res.ok) throw new Error(`database-${res.status}`);
  return (await res.json().catch(() => null))?.role ?? null;
}

export async function onRequestGet({ env = {} }) {
  return json({ mode: payMode(env) });
}

export async function onRequestPost({ request, env = {} }) {
  if (!payMode(env)) return json({ error: 'not-open' }, 503);
  const token = asStr(request.headers.get('authorization')).replace(/^Bearer\s+/i, '');
  if (!token) return json({ error: 'sign-in-required' }, 401);
  try {
    if (!['owner', 'admin'].includes(await officeRole(env, token))) return json({ error: 'office-only' }, 403);
  } catch {
    return json({ error: 'try-again' }, 503);
  }
  const asked = await request.json().catch(() => null);
  const call = sandbox(env.TLC_SQUARE_ACCESS_TOKEN);
  const locationId = asStr(env.TLC_SQUARE_LOCATION_ID);
  let out;
  if (asked?.action === 'link') out = await createLink(call, { kind: asked.kind, attempt: asked.attempt, locationId });
  else if (asked?.action === 'report') out = await report(call, locationId);
  else if (asked?.action === 'refund') out = await refund(call, locationId, asked.paymentId);
  else return json({ error: 'bad-request' }, 400);
  return out.error ? json({ error: out.error }, out.status) : json(out);
}
