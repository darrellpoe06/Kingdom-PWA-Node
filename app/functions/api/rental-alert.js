/* global AbortSignal, Response, URLSearchParams, fetch */
// =============================================================================
// /api/rental-alert — someone applied; the owners' and managers' phones ring
// (DR-2278, migration 0361)
// =============================================================================
// Called by the form itself, right after it is saved. The caller proves nothing
// and is told nothing: it names ONE application id (made on that phone, never
// shown to anyone else) or the home a tenant form was for. The database decides
// whether that really arrived in the last fifteen minutes, and who may read it.
// Brakes: one alert per application, held by push_sends' unique key; the audience
// is the owners and granted managers only; fanOut caps the devices.
// The words carry the home and never the person: a lock screen is public.
// =============================================================================
import { audienceQuery, expandAudience } from '../../src/lib/push-send-policy.js';
import { fanOut, buildPushPayload } from '../../src/lib/push-fanout.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const said = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export const alertWords = (kind, place) => ({
  title: kind === 'application' ? 'New rental application' : 'A tenant filled in their form',
  body: `For ${place}. Open Poe Properties to read it.`.slice(0, 160),
  url: '/properties/app/?p=applications',
});

// The word itself is never on a lock screen: only that there is news.
export const NEWS = { title: 'News about your rental application', body: 'Tap to see where it stands with Poe Properties.' };

/** An applicant with no account asked this phone to be told (DR-2319, 0380). The database says whether it really moved. */
async function tellApplicant({ id, call, vapid }) {
  const found = await call('rpc/application_news_for', { method: 'POST', body: JSON.stringify({ p_application: id }) });
  if (!found.ok) return said({ error: 'unreachable' }, 502);
  const phones = await found.json();
  if (!phones.length) return said({ ok: true });
  const words = { ...NEWS, url: `/properties/app/?application=${id}` };
  const once = `application-moved:${id}:${phones[0].status}:${phones[0].moved_at}`;
  const lock = await call('push_sends', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify([{ instance_id: phones[0].instance_id, topic: 'rental', dedupe_key: once, ...words }]) });
  if (lock.status === 409) return said({ ok: true });
  if (!lock.ok) return said({ error: 'unreachable' }, 502);
  await fanOut({ subscriptions: phones, payload: buildPushPayload({ kind: 'rental', ...words, tag: `application:${id}` }), vapid, dedupeKey: once, fetchImpl: fetch });
  return said({ ok: true });
}

export async function onRequestPost({ request, env = {} }) {
  const base = String(env.SUPABASE_URL || '')
    .trim()
    .replace(/\/$/, '');
  const key = String(env.SUPABASE_SERVICE_KEY || '').trim();
  const vapid = { subject: env.VAPID_SUBJECT, publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY };
  if (!base || !key || !vapid.subject || !vapid.publicKey || !vapid.privateKey) return said({ error: 'not-configured' }, 503);

  let ask;
  try {
    ask = await request.json();
  } catch {
    return said({ error: 'bad-json' }, 400);
  }
  if (!['application', 'tenant-form', 'application-moved'].includes(ask?.kind) || !UUID.test(ask?.key || '')) return said({ error: 'bad-request' }, 400);

  const call = (path, init = {}) =>
    fetch(`${base}/rest/v1/${path}`, {
      ...init,
      signal: AbortSignal.timeout(10000),
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'content-type': 'application/json', ...(init.headers || {}) },
    });
  try {
    if (ask.kind === 'application-moved') return await tellApplicant({ id: ask.key, call, vapid });
    const found = await call('rpc/landlord_alert_for', { method: 'POST', body: JSON.stringify({ p_kind: ask.kind, p_key: ask.key }) });
    if (!found.ok) return said({ error: 'unreachable' }, 502);
    const row = (await found.json())[0];
    // The same answer whether it was old, unknown or already told: an id can not be tested here.
    if (!row || !row.user_ids?.length) return said({ ok: true });

    const words = alertWords(ask.kind, row.place);
    const once = `${ask.kind}:${row.row_id}`;
    const lock = await call('push_sends', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify([{ instance_id: row.instance_id, topic: 'rental', dedupe_key: once, ...words }]),
    });
    if (lock.status === 409) return said({ ok: true });
    if (!lock.ok) return said({ error: 'unreachable' }, 502);
    const sent = (await lock.json())[0];

    const ids = row.user_ids.map((u) => `"${u}"`).join(',');
    const links = await call(
      `person_links?${new URLSearchParams({ select: 'primary_user,door_user', or: `(primary_user.in.(${ids}),door_user.in.(${ids}))` })}`
    ).catch(() => null);
    const people = links?.ok ? expandAudience(row.user_ids, await links.json()) : row.user_ids;
    // Rides the `message` yes a phone already gave: "tell me when something is for me" (DR-0728).
    const devices = await call(`push_subscriptions?${audienceQuery({ topic: 'message', instanceId: row.instance_id, userIds: people })}`);
    if (!devices.ok) return said({ error: 'unreachable' }, 502);
    const result = await fanOut({
      subscriptions: await devices.json(),
      payload: buildPushPayload({ kind: 'rental', ...words, tag: once }),
      vapid,
      dedupeKey: once,
      fetchImpl: fetch,
    });
    if (sent?.id) {
      await call(`push_sends?id=eq.${sent.id}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ device_count: result.attempted, success_count: result.succeeded, failure_count: result.failed }),
      }).catch(() => null);
    }
    return said({ ok: true });
  } catch {
    return said({ error: 'unreachable' }, 502);
  }
}

export async function onRequest(context) {
  return context.request.method === 'POST' ? onRequestPost(context) : said({ error: 'method-not-allowed' }, 405);
}
