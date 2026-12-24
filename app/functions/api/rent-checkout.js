/* global AbortSignal, Response, URL, fetch */
// =============================================================================
// /api/rent-checkout — a tenant pays rent here (DR-2321, migration 0382)
// =============================================================================
// GET says whether it can be done: 'live', 'practice', or not yet. POST makes the
// page to pay on. Who is paying is read from their own sign-in, and whether this
// home takes rent here from the database, never from what the page says.
// The brakes: the owner's switch in the app, a key only the owner installs, twelve
// tries an hour, and a practice payment that never becomes rent.
// =============================================================================
import { verifiedBuyer } from './checkout.js';
import { askDatabase, readAsk, rentMode, stripePage } from '../_lib/rent-money.js';

const said = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export async function onRequestGet({ env = {} }) {
  return said({ mode: env.SUPABASE_SERVICE_KEY && env.STRIPE_WEBHOOK_SECRET ? rentMode(env) : null });
}

export async function onRequestPost({ request, env = {} }) {
  const mode = rentMode(env);
  if (!mode || !env.SUPABASE_SERVICE_KEY || !env.STRIPE_WEBHOOK_SECRET) return said({ error: 'not-open' }, 503);
  let body;
  try {
    body = await request.json();
  } catch {
    return said({ error: 'bad-json' }, 400);
  }
  const { ask, error } = readAsk(body);
  if (error) return said({ error }, 400);
  const who = await verifiedBuyer(request, env);
  if (who.error) return said({ error: who.error }, who.status);

  const made = await askDatabase(env, 'open_online_rent', {
    p_user: who.buyer.userId,
    p_tenancy: ask.tenancyId,
    p_amount_cents: ask.cents,
    p_period: ask.period,
    p_rest_on: ask.restOn,
    p_note: ask.note,
    p_provider: 'stripe',
    p_practice: mode !== 'live',
  });
  if (!made.ok || !made.data?.id) return said({ error: made.said || 'not-open' }, made.status === 502 || made.status === 503 ? made.status : 403);

  const id = made.data.id;
  const could = async (why) => {
    await askDatabase(env, 'online_rent_step', {
      p_payment: id,
      p_step: 'could-not-open',
      p_provider: 'stripe',
      p_ref: null,
      p_event: null,
      p_amount_cents: ask.cents,
      p_fee_cents: null,
      p_how: null,
      p_said: why,
      p_live: false,
    });
    return said({ error: 'processor' }, 502);
  };
  try {
    const page = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'content-type': 'application/x-www-form-urlencoded', 'Idempotency-Key': `rent-${id}` },
      body: stripePage({
        id,
        label: made.data.label,
        cents: ask.cents,
        period: ask.period,
        origin: new URL(request.url).origin,
        email: who.buyer.email,
      }).toString(),
      signal: AbortSignal.timeout(12000),
    });
    const got = await page.json().catch(() => ({}));
    if (!page.ok || !/^https:\/\/checkout\.stripe\.com\//.test(got.url || ''))
      return could(`Stripe answered ${page.status}${got.error?.code ? `, ${got.error.code}` : ''}`);
    return said({ url: got.url, id, mode });
  } catch {
    return could('Stripe did not answer');
  }
}
