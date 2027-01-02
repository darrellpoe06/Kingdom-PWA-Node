// Readies the Academy for LIVE Square and leaves the checkout CLOSED (DR-2709). From one value, the production
// access token: checks the location takes cards and that Square holds a verified bank account to pay into,
// makes the webhook, and writes the server's settings with ACADEMY_CHECKOUT=off. Nothing here can take a
// payment; opening the checkout is a separate change, made only when the owner approves the launch.
// Run by .github/workflows/academy-square-connect.yml (mode live-closed). Its log is public: yes/no answers only, never a value.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { EVENTS, NOTIFY, mailSettings } from './academy-square-connect.mjs';

export const LIVE = 'https://connect.squareup.com';
const LIMIT_MS = 20000;

function client(token, fetchImpl) {
  return async (method, path, body) => {
    const res = await fetchImpl(`${LIVE}${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'content-type': 'application/json', 'Square-Version': '2026-09-16' },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(LIMIT_MS),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const codes = (data?.errors || []).map((e) => e.code).join(', ');
      throw new Error(`Square ${method} ${path.split('/').slice(0, 4).join('/')} answered ${res.status} ${codes}`.trim());
    }
    return data || {};
  };
}

export async function prepare(token, { fetchImpl = fetch, idempotencyKey = `academy-live-${Date.now()}` } = {}) {
  if (!token) throw new Error('The secret ACADEMY_SQUARE_LIVE_TOKEN is empty.');
  const square = client(token, fetchImpl);
  const { locations = [] } = await square('GET', '/v2/locations');
  const location = locations.find((l) => l.status === 'ACTIVE' && (l.capabilities || []).includes('CREDIT_CARD_PROCESSING'));
  if (!location) throw new Error('Square shows no active location that can take cards. Finish the account activation in Square first.');
  const { bank_accounts: banks = [] } = await square('GET', '/v2/bank-accounts');
  if (!banks.some((b) => b.status === 'VERIFIED' && b.creditable))
    throw new Error('Square holds no verified bank account to deposit into. Link and verify the business account in Square first.');

  const { subscriptions = [] } = await square('GET', '/v2/webhooks/subscriptions?include_disabled=true');
  let found = subscriptions.find((s) => s.notification_url === NOTIFY);
  const wanted = { enabled: true, event_types: EVENTS, notification_url: NOTIFY };
  if (found) {
    ({ subscription: found } = await square('PUT', `/v2/webhooks/subscriptions/${found.id}`, { subscription: wanted }));
    if (!found.signature_key) ({ subscription: found } = await square('GET', `/v2/webhooks/subscriptions/${found.id}`));
  } else {
    ({ subscription: found } = await square('POST', '/v2/webhooks/subscriptions', {
      idempotency_key: idempotencyKey,
      subscription: { name: 'Poe Properties Academy', ...wanted },
    }));
  }
  if (!found?.signature_key) throw new Error('Square returned no signature key for the webhook.');
  return {
    settings: {
      ACADEMY_SQUARE_ACCESS_TOKEN: token,
      ACADEMY_SQUARE_LOCATION_ID: location.id,
      ACADEMY_SQUARE_WEBHOOK_SIGNATURE_KEY: found.signature_key,
      ACADEMY_SQUARE_WEBHOOK_URL: NOTIFY,
      ACADEMY_SQUARE_ENV: 'production',
      ACADEMY_CHECKOUT: 'off',
    },
  };
}

async function main([file]) {
  const { settings } = await prepare((process.env.SQUARE_TOKEN || '').trim());
  for (const name of ['ACADEMY_SQUARE_LOCATION_ID', 'ACADEMY_SQUARE_WEBHOOK_SIGNATURE_KEY']) console.log(`::add-mask::${settings[name]}`);
  writeFileSync(file, JSON.stringify({ ...settings, ...mailSettings(process.env) }), { mode: 0o600 });
  console.log('Live token accepted. A location takes cards, a verified bank account is on file, the webhook is ready.');
  console.log('The checkout stays CLOSED.');
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  main(process.argv.slice(2)).catch((e) => {
    console.error(`::error::${e.message}`);
    process.exit(1);
  });
