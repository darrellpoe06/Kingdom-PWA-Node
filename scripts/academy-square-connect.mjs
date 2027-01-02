// Connects the Academy to Square's SANDBOX from one value, the sandbox access token. It finds the location,
// makes (or reuses) the webhook subscription and writes the settings the payment server needs to a private
// file. Sandbox only: the live host is not in this file, so it cannot switch on real money.
// Run by .github/workflows/academy-square-connect.yml. Its log is public, so no secret value is printed.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const SANDBOX = 'https://connect.squareupsandbox.com';
export const NOTIFY = 'https://poetech.us/api/academy-square-webhook';
export const EVENTS = Object.freeze(['payment.created', 'payment.updated', 'refund.created', 'refund.updated']);
const LIMIT_MS = 20000;

function client(token, fetchImpl) {
  return async (method, path, body) => {
    const res = await fetchImpl(`${SANDBOX}${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'content-type': 'application/json', 'Square-Version': '2026-09-16' },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(LIMIT_MS),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      // Square's error codes are safe to show; request and response bodies are not.
      const codes = (data?.errors || []).map((e) => e.code).join(', ');
      throw new Error(`Square ${method} ${path.split('/').slice(0, 4).join('/')} answered ${res.status} ${codes}`.trim());
    }
    return data || {};
  };
}

/** Email is installed only when both of its values exist; Meta sale reporting only when its token does. */
export const mailSettings = (env) => ({
  ...(env.ACADEMY_MAIL_ADDRESS && env.ACADEMY_MAIL_APP_PASSWORD
    ? { ACADEMY_MAIL_ADDRESS: env.ACADEMY_MAIL_ADDRESS, ACADEMY_MAIL_APP_PASSWORD: env.ACADEMY_MAIL_APP_PASSWORD }
    : {}),
  ...(env.ACADEMY_META_CAPI_TOKEN ? { ACADEMY_META_CAPI_TOKEN: env.ACADEMY_META_CAPI_TOKEN } : {}),
});

export async function connect(token, { fetchImpl = fetch, idempotencyKey = `academy-${Date.now()}` } = {}) {
  if (!token) throw new Error('The secret ACADEMY_SQUARE_SANDBOX_TOKEN is empty.');
  const square = client(token, fetchImpl);
  let locations;
  try {
    ({ locations = [] } = await square('GET', '/v2/locations'));
  } catch (e) {
    if (/ 401 /.test(`${e.message} `)) throw new Error('Square refused the token. It must be the SANDBOX access token, not the production one.');
    throw e;
  }
  const location = locations.find((l) => l.status === 'ACTIVE') || locations[0];
  if (!location) throw new Error('The sandbox account has no location.');

  const { subscriptions = [] } = await square('GET', '/v2/webhooks/subscriptions?include_disabled=true');
  let found = subscriptions.find((s) => s.notification_url === NOTIFY);
  if (found) {
    ({ subscription: found } = await square('PUT', `/v2/webhooks/subscriptions/${found.id}`, {
      subscription: { enabled: true, event_types: EVENTS, notification_url: NOTIFY },
    }));
    if (!found.signature_key) ({ subscription: found } = await square('GET', `/v2/webhooks/subscriptions/${found.id}`));
  } else {
    ({ subscription: found } = await square('POST', '/v2/webhooks/subscriptions', {
      idempotency_key: idempotencyKey,
      subscription: { name: 'Poe Properties Academy', event_types: EVENTS, notification_url: NOTIFY },
    }));
  }
  if (!found?.signature_key) throw new Error('Square returned no signature key for the webhook.');

  return {
    subscriptionId: found.id,
    settings: {
      ACADEMY_SQUARE_ACCESS_TOKEN: token,
      ACADEMY_SQUARE_LOCATION_ID: location.id,
      ACADEMY_SQUARE_WEBHOOK_SIGNATURE_KEY: found.signature_key,
      ACADEMY_SQUARE_WEBHOOK_URL: NOTIFY,
      ACADEMY_SQUARE_ENV: 'sandbox',
      ACADEMY_CHECKOUT: 'test',
    },
  };
}

/** Square sends a signed sample event to the live address and reports what that address answered. */
export async function sendTestEvent(token, subscriptionId, { fetchImpl = fetch } = {}) {
  const r = await client(token, fetchImpl)('POST', `/v2/webhooks/subscriptions/${subscriptionId}/test`, { event_type: 'payment.updated' });
  // Square answers with these fields at the top level; its library documents a nested shape it does not send.
  return r.status_code ?? r.subscription_test_result?.status_code ?? null;
}

async function main([step, file]) {
  const token = (process.env.SQUARE_TOKEN || '').trim();
  if (step === 'connect') {
    const { settings, subscriptionId } = await connect(token);
    for (const name of ['ACADEMY_SQUARE_LOCATION_ID', 'ACADEMY_SQUARE_WEBHOOK_SIGNATURE_KEY']) console.log(`::add-mask::${settings[name]}`);
    const mail = mailSettings(process.env);
    writeFileSync(file, JSON.stringify({ ...settings, ...mail }), { mode: 0o600 });
    console.log(mail.ACADEMY_MAIL_ADDRESS ? 'Order email settings will be installed.' : 'No mail secrets: order email stays off.');
    writeFileSync(`${file}.subscription`, subscriptionId);
    console.log('Sandbox token accepted, location found, webhook subscription ready.');
  } else if (step === 'test') {
    const status = await sendTestEvent(token, file);
    if (status !== 200) throw new Error(`The live webhook address answered ${status} to Square's signed test event.`);
    console.log('Square sent a signed test event and the live site accepted it.');
  } else throw new Error('use: connect <file> | test <subscription id>');
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  main(process.argv.slice(2)).catch((e) => {
    console.error(`::error::${e.message}`);
    process.exit(1);
  });
