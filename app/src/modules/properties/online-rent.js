// Rent paid in the app, and the record of every step (DR-2321, 0382).
import supabase from '../../lib/supabase.js';

const no = (e) => ({ ok: false, reason: e?.message || String(e || 'the server could not be reached') });
const TIMEOUT = 15000;

/** 'live', 'practice' or null: can rent be paid here for this home, now? */
export async function payHereMode(tenancyId, { client = supabase, get = fetch } = {}) {
  try {
    if (!tenancyId) return null;
    const { data, error } = await client.rpc('rent_pay_here', { p_tenancy: tenancyId });
    if (error || data !== true) return null;
    const r = await get('/api/rent-checkout', { signal: AbortSignal.timeout(TIMEOUT) });
    return r.ok ? (await r.json()).mode || null : null;
  } catch {
    return null;
  }
}

const WHY = {
  amount: 'Enter an amount from $1 to $20,000.',
  month: 'Pick the month this is for.',
  'sign-in-required': 'Sign in again, then press it.',
  processor: 'The payment page did not open. Nothing was charged. Try again in a minute.',
  'not-open': 'Paying here is not open right now. Nothing was charged.',
};
export async function openPayPage(ask, { client = supabase, post = fetch } = {}) {
  try {
    const token = (await client.auth.getSession())?.data?.session?.access_token;
    if (!token) return { ok: false, reason: WHY['sign-in-required'] };
    const r = await post('/api/rent-checkout', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify(ask),
      signal: AbortSignal.timeout(TIMEOUT + 10000),
    });
    const got = await r.json().catch(() => ({}));
    return r.ok && got.url ? { ok: true, url: got.url } : { ok: false, reason: WHY[got.error] || `${got.error || 'It did not open'}. Nothing was charged.` };
  } catch {
    return { ok: false, reason: WHY.processor };
  }
}

/** Every payment started here on this home, newest first, each with its steps in order. */
export async function loadOnlineRent({ tenancyId = null, instanceId = null }, client = supabase) {
  try {
    let q = client.from('online_rent').select('*, online_rent_steps(*)').order('opened_at', { ascending: false }).limit(50);
    if (tenancyId) q = q.eq('tenancy_id', tenancyId);
    else if (instanceId) q = q.eq('instance_id', instanceId);
    const { data, error } = await q;
    return error ? no(error) : { ok: true, payments: (data || []).map((p) => ({ ...p, steps: [...(p.online_rent_steps || [])].sort((a, b) => a.id - b.id) })) };
  } catch (e) {
    return no(e);
  }
}
export async function setPayHere(instanceId, on, client = supabase) {
  try {
    const { error } = await client.rpc('set_pay_here', { p_instance: instanceId, p_on: on });
    return error ? no(error) : { ok: true };
  } catch (e) {
    return no(e);
  }
}

export const usd = (cents) => `$${(Number(cents || 0) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const HOW_SAID = Object.freeze({
  card: 'card',
  applepay: 'Apple Pay',
  googlepay: 'Google Pay',
  cashapp: 'Cash App',
  bank: 'bank account',
  paypal: 'PayPal',
  link: 'Link',
});
const SAYS = {
  opened: 'The payment page was opened',
  'could-not-open': 'The payment page did not open. Nothing was charged',
  paying: 'Sent from their bank. It has not landed yet',
  paid: 'Paid',
  'paid-differs': 'Paid, but not the amount that was asked. A person needs to look',
  failed: 'It did not go through. Nothing was received',
  expired: 'The page was left open and closed by itself. Nothing was charged',
  refunded: 'Money was sent back',
  disputed: 'Their bank was asked to take it back. Answer it in Stripe',
};
export const stepSaid = (s) => SAYS[s.step] || s.step;
/** Where one payment stands: the last thing that happened to the money. */
export function standsAt(p) {
  const last = [...(p.steps || [])].reverse().find((s) => s.step !== 'opened' && s.step !== 'expired') || p.steps?.[p.steps.length - 1];
  if (!last || last.step === 'opened') return 'Not finished. Nothing was charged';
  return SAYS[last.step] || last.step;
}
