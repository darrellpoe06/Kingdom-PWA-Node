import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { connect, sendTestEvent, SANDBOX, NOTIFY } from '../../../scripts/academy-square-connect.mjs';
import { checkoutMode } from '../../functions/api/academy-checkout.js';
import { prepare, LIVE } from '../../../scripts/academy-square-live.mjs';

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

describe('readying live Square', () => {
  const live = (banks, capabilities = ['CREDIT_CARD_PROCESSING']) => {
    const asked = [];
    const fetchImpl = async (url, init) => {
      asked.push(url);
      const say = (data) => ({ ok: true, status: 200, json: async () => data });
      if (url.endsWith('/v2/locations')) return say({ locations: [{ id: 'L1', status: 'ACTIVE', capabilities }] });
      if (url.endsWith('/v2/bank-accounts')) return say({ bank_accounts: banks });
      if (url.includes('include_disabled')) return say({ subscriptions: [] });
      return say({ subscription: { id: 's1', signature_key: 'sig', method: init.method } });
    };
    return { fetchImpl, asked };
  };

  it('installs live settings with the checkout closed', async () => {
    const { fetchImpl, asked } = live([{ status: 'VERIFIED', creditable: true }]);
    const { settings } = await prepare('tok', { fetchImpl });
    expect(asked.every((u) => u.startsWith(LIVE))).toBe(true);
    expect(settings.ACADEMY_CHECKOUT).toBe('off');
    expect(checkoutMode({ ...settings, SUPABASE_URL: 'u', SUPABASE_SERVICE_KEY: 'k' })).toBeNull();
  });
  it('stops without a verified bank account or a location that takes cards', async () => {
    await expect(prepare('tok', live([{ status: 'VERIFICATION_IN_PROGRESS', creditable: true }]))).rejects.toThrow(/bank account/);
    await expect(prepare('tok', live([], []))).rejects.toThrow(/take cards/);
    await expect(prepare('', {})).rejects.toThrow(/empty/);
  });
});
