// The browser's side of /api/tlc-pay (test money only). Every call is time-limited and answers { ok }.
import supabase from './supabase.js';

export const TIMEOUT_MS = 15000;
const WHY = {
  'not-open': 'Test payments are not set up yet.',
  'sign-in-required': 'Sign in again, then retry.',
  'office-only': 'Only a TLC office owner or admin can do this.',
  'already-refunded': 'That payment has already been refunded.',
  'not-paid': 'That payment did not go through, so there is nothing to refund.',
};
const no = (error) => ({ ok: false, message: WHY[error] || 'Square did not answer. Try again.' });

export async function payMode({ fetchImpl = fetch } = {}) {
  try {
    const r = await fetchImpl('/api/tlc-pay', { signal: AbortSignal.timeout(TIMEOUT_MS) });
    return r.ok && (await r.json())?.mode === 'test' ? 'test' : null;
  } catch {
    return null;
  }
}

export async function askPay(body, { fetchImpl = fetch, client = supabase } = {}) {
  try {
    const token = (await client.auth.getSession())?.data?.session?.access_token;
    if (!token) return no('sign-in-required');
    const r = await fetchImpl('/api/tlc-pay', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data = await r.json().catch(() => null);
    return r.ok && data ? { ok: true, ...data } : no(data?.error);
  } catch {
    return no();
  }
}
