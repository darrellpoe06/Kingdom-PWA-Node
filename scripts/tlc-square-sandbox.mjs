// Connects TLC's test payments to Square's SANDBOX and proves them there. No live money is reachable.
//   connect <file>  checks the token and writes the settings for `wrangler pages secret bulk`
//   verify          approve, decline, repeat, receipt, refund, reconcile, against the sandbox
// The workflow log is public: results are printed, never a token, an id or a link.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';
import { TEST_CENTS, createLink, noteOf, refOf, refund, report, sandbox } from '../app/functions/_lib/tlc-pay.js';

export async function location(call) {
  const r = await call('GET', '/v2/locations');
  if (!r.ok) throw new Error(`Square did not accept the sandbox token (${r.code}).`);
  const found = (r.data?.locations || []).find((l) => l.status === 'ACTIVE');
  if (!found) throw new Error('The sandbox account has no active location.');
  return found.id;
}

/** Runs every check against Square and returns [name, passed] pairs. */
export async function verify(call, locationId, { wait = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const results = [];
  const check = (name, passed) => results.push([name, Boolean(passed)]);
  const pay = (source, kind, attempt) =>
    call('POST', '/v2/payments', {
      idempotency_key: attempt,
      source_id: source,
      location_id: locationId,
      amount_money: { amount: TEST_CENTS, currency: 'USD' },
      note: noteOf(kind, refOf(attempt)),
    });

  const paid = {};
  for (const kind of ['copay', 'selfpay']) {
    const attempt = randomUUID();
    const first = await createLink(call, { kind, attempt, locationId });
    const again = await createLink(call, { kind, attempt, locationId });
    check(`${kind}: Square's checkout page is created at $1.00`, first.url);
    check(`${kind}: pressing twice gives the same checkout`, first.linkId && first.linkId === again.linkId);
    const one = await pay('cnon:card-nonce-ok', kind, attempt);
    const two = await pay('cnon:card-nonce-ok', kind, attempt);
    paid[kind] = one.data?.payment;
    check(`${kind}: an approved card is charged`, paid[kind]?.status === 'COMPLETED');
    check(`${kind}: the same request is not charged again`, paid[kind]?.id && two.data?.payment?.id === paid[kind].id);
    check(`${kind}: Square issues a receipt`, paid[kind]?.receipt_url);
  }
  const bad = randomUUID();
  const declined = await pay('cnon:card-nonce-declined', 'copay', bad);
  check('a declined card is refused', !declined.ok);
  const cvv = await pay('cnon:card-nonce-rejected-cvv', 'selfpay', randomUUID());
  check('a wrong security code is refused', !cvv.ok);

  const back = paid.copay?.id ? await refund(call, locationId, paid.copay.id) : { error: 'no-payment' };
  check('a payment is refunded in full', back.cents === TEST_CENTS);
  let seen;
  for (let i = 0; i < 6; i++) {
    seen = await report(call, locationId);
    if (seen.payments?.find((p) => p.id === paid.copay?.id)?.status === 'refunded') break;
    await wait(5000);
  }
  const mine = (id) => seen.payments?.find((p) => p.id === id);
  check('the refund shows on the payment', mine(paid.copay?.id)?.status === 'refunded');
  const second = paid.copay?.id ? await refund(call, locationId, paid.copay.id) : {};
  check('it cannot be refunded twice', second.error === 'already-refunded' || second.refundId === back.refundId);
  check('the self-pay payment still reads paid', mine(paid.selfpay?.id)?.status === 'paid');
  check(
    'a declined card is not counted as money',
    seen.payments?.every((p) => p.ref !== refOf(bad) || p.status === 'declined')
  );
  const t = seen.totals;
  check('the totals reconcile', t && t.net === t.collected - t.refunded - t.fees);
  check('no payment was taken twice for one request', t && t.chargedTwice.length === 0);
  return results;
}

async function main(argv = process.argv.slice(2), env = process.env) {
  const [command, file] = argv;
  const token = env.SQUARE_TOKEN;
  if (!token) throw new Error('No Square sandbox token is saved. Add TLC_SQUARE_SANDBOX_TOKEN in the repository secrets.');
  if (/[\r\n]/.test(token)) throw new Error('The saved token has a line break in it. Save it again.');
  const call = sandbox(token);
  const locationId = await location(call);
  if (command === 'connect' && file) {
    writeFileSync(file, JSON.stringify({ TLC_SQUARE_ACCESS_TOKEN: token, TLC_SQUARE_LOCATION_ID: locationId, TLC_CHECKOUT: 'test' }), { mode: 0o600 });
    console.log('Sandbox token accepted and location found.');
  } else if (command === 'verify') {
    const results = await verify(call, locationId);
    for (const [name, passed] of results) console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}`);
    const failed = results.filter(([, passed]) => !passed).length;
    console.log(`${results.length - failed} of ${results.length} checks passed.`);
    if (failed) throw new Error('Some sandbox checks failed.');
  } else throw new Error('use: connect <file> | verify');
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main().catch((e) => {
    console.log(`::error::${e.message}`);
    process.exit(1);
  });
}
