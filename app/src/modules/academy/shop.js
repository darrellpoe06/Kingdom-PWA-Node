// Buying a course. The browser only names the product; the server sets the price and Square takes the card.
import { call, no, TIMEOUT_MS } from './account.js';

const WHY = {
  'not-open': 'Enrollment is not open yet.',
  'sign-in-required': 'Please sign in again.',
  'register-first': 'Set up your student profile first.',
  'verify-email': 'Confirm your email address first: open My account and send yourself the link.',
  'already-owned': 'You already have this course. It is on your dashboard.',
  'unknown-product': 'This is not for sale yet.',
};
const NO_PAYMENT = 'The payment page could not be opened. Nothing was charged. Please try again.';
export const productFor = (id) => (id === 'complete' ? 'complete-academy' : id);

/** 'test', 'on' or null. Anything unreadable counts as closed. */
export async function checkoutMode({ fetchImpl = fetch, ms = TIMEOUT_MS } = {}) {
  try {
    const r = await fetchImpl('/api/academy-checkout', { signal: AbortSignal.timeout(ms) });
    const mode = r.ok ? (await r.json())?.mode : null;
    return mode === 'on' || mode === 'test' ? mode : null;
  } catch {
    return null;
  }
}

export async function startCheckout(client, productId, { fetchImpl = fetch, ms = TIMEOUT_MS, fbc = '' } = {}) {
  const s = await call(client.auth.getSession(), ms);
  const token = s.ok ? s.data?.session?.access_token : null;
  if (!token) return no(WHY['sign-in-required']);
  try {
    const r = await fetchImpl('/api/academy-checkout', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(fbc ? { productId, fbc } : { productId }),
      signal: AbortSignal.timeout(ms),
    });
    const data = await r.json().catch(() => null);
    if (r.ok && /^https:\/\//.test(data?.url || '')) return { ok: true, url: data.url };
    return no(WHY[data?.error] || NO_PAYMENT);
  } catch {
    return no(NO_PAYMENT);
  }
}
