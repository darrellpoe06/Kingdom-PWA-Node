import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { connect, sendTestEvent, SANDBOX, NOTIFY } from '../../../scripts/academy-square-connect.mjs';
import { checkoutMode } from '../../functions/api/academy-checkout.js';

const calls = [];
function square({ existing = false, status = 200 } = {}) {
  calls.length = 0;
  return async (url, init) => {
    calls.push({ url, method: init.method });
    const say = (data, code = status) => ({ ok: code < 300, status: code, json: async () => data });
    if (status !== 200) return say({ errors: [{ code: 'UNAUTHORIZED' }] });
    if (url.endsWith('/v2/locations')) return say({ locations: [{ id: 'L1', status: 'ACTIVE' }] });
    if (url.includes('include_disabled')) return say({ subscriptions: existing ? [{ id: 's1', notification_url: NOTIFY }] : [] });
    if (url.endsWith('/test')) return say({ id: 't1', status_code: 200, notification_url: NOTIFY });
    if (init.method === 'PUT') return say({ subscription: { id: 's1' } });
    return say({ subscription: { id: 's1', signature_key: 'sig' } });
  };
}

describe('connecting Square’s sandbox', () => {
  it.each([false, true])('produces settings that open test mode and nothing more (subscription exists: %s)', async (existing) => {
    const { settings, subscriptionId } = await connect('tok', { fetchImpl: square({ existing }) });
    expect(subscriptionId).toBe('s1');
    expect(calls.every((c) => c.url.startsWith(SANDBOX))).toBe(true);
    expect(calls.filter((c) => c.method === 'POST')).toHaveLength(existing ? 0 : 1);
    expect(checkoutMode({ ...settings, SUPABASE_URL: 'u', SUPABASE_SERVICE_KEY: 'k' })).toBe('test');
  });
  it('says plainly when the token is the wrong one, without repeating it', async () => {
    await expect(connect('secret-token', { fetchImpl: square({ status: 401 }) })).rejects.toThrow(/SANDBOX access token/);
    await expect(connect('', {})).rejects.toThrow(/empty/);
  });
  it('asks Square to test the live address', async () => {
    expect(await sendTestEvent('tok', 's1', { fetchImpl: square() })).toBe(200);
  });
  it('has no road to live money', () => {
    const script = readFileSync('../scripts/academy-square-connect.mjs', 'utf8'); // vitest runs from app/
    expect(script).not.toContain('connect.squareup.com');
  });
});
