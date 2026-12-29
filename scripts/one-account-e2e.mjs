#!/usr/bin/env node
// =============================================================================
// one-account-e2e -- two accounts become one, with REAL sign-ins (DR-2377)
// =============================================================================
// Darrell 2026-12-25: "Can I use my pin with my email address too? Did we thoroughly
// test it?" The join was tested on a copy of the live records; signing in after it was
// tested against a stand-in. This one signs in for real: the sign-in service at the
// house server's own version (gotrue v2.177.0), PostgREST and PostgreSQL, every
// migration, and the site's own functions/api/my-account.js. Every account is made up.
//   E2E_AUTH_URL E2E_REST_URL E2E_JWT_SECRET, PG* as usual;  node scripts/one-account-e2e.mjs
import { createHmac } from 'node:crypto';
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { onRequestPost } from '../app/functions/api/my-account.js';

const { E2E_AUTH_URL: AUTH, E2E_REST_URL: REST, E2E_JWT_SECRET: SECRET } = process.env;
if (!AUTH || !REST || !SECRET) throw new Error('E2E_AUTH_URL, E2E_REST_URL and E2E_JWT_SECRET are required');
const b64 = (v) => Buffer.from(JSON.stringify(v)).toString('base64url');
const jwt = (role) => {
  const body = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ role, iss: 'supabase', aud: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600 })}`;
  return `${body}.${createHmac('sha256', SECRET).update(body).digest('base64url')}`;
};
const ANON = jwt('anon');
const SERVICE = jwt('service_role');
const psql = (sql) => execFileSync('psql', ['-X', '-v', 'ON_ERROR_STOP=1', '-qAtc', sql], { encoding: 'utf8' }).trim();

// One address for both services, as the live gateway gives.
const gate = createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const up = req.url.startsWith('/auth/v1') ? AUTH + req.url.slice(8) : REST + req.url.slice(8);
  const headers = Object.fromEntries(Object.entries(req.headers).filter(([k]) => !['host', 'connection', 'content-length', 'accept-encoding'].includes(k)));
  const r = await fetch(up, { method: req.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined });
  res.writeHead(r.status, { 'content-type': 'application/json' });
  res.end(await r.text());
});
await new Promise((go) => gate.listen(0, '127.0.0.1', go));
const URL_ = `http://127.0.0.1:${gate.address().port}`;
const env = { SUPABASE_URL: URL_, SUPABASE_SERVICE_KEY: SERVICE };

const call = async (path, body, token = ANON) => {
  const r = await fetch(`${URL_}${path}`, {
    method: 'POST',
    headers: { apikey: ANON, authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await r.text();
  return { status: r.status, body: text ? JSON.parse(text) : null };
};
const idOf = (s) => (s && s.access_token ? JSON.parse(Buffer.from(s.access_token.split('.')[1], 'base64url')).sub : null);
const signUp = async (email, password) => (await call('/auth/v1/signup', { email, password })).body;
const byPassword = async (email, password) => (await call('/auth/v1/token?grant_type=password', { email, password })).body;
const refresh = async (s) => (await call('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh_token })).body;
const rpc = async (name, args, s) => (await call(`/rest/v1/rpc/${name}`, args, s.access_token)).body;
const door = async (body, s) => {
  const r = await onRequestPost({
    env,
    request: new Request('https://poetech.us/api/my-account', {
      method: 'POST',
      body: JSON.stringify(body),
      headers: s ? { authorization: `Bearer ${s.access_token}` } : {},
    }),
  });
  return { status: r.status, body: await r.json() };
};
// The app's own order: the old way first, then the new door (lib/supabase.js signInWithPhonePin).
const byPhone = async (phone, pin) => {
  const old = await byPassword(`1${phone}@phone.poetech.us`, pin);
  return old.access_token ? old : (await door({ do: 'phone-sign-in', phone, pin })).body;
};

let bad = 0;
const is = (what, got, want = true) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) bad += 1;
  console.log(`  ${ok ? 'PASS' : 'FAIL'} ${what}${ok ? '' : ` (got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)})`}`);
};

const PHONE = '5550100377';
const PIN = '482915';
const MAIL = 'one-account@test.local';
const PASS = 'a-real-password-1';
const phoneS = await signUp(`1${PHONE}@phone.poetech.us`, PIN);
const mailS = await signUp(MAIL, PASS);
const otherS = await signUp('neighbor@test.local', 'neighbor-password-1');
const [ph, em, ot] = [phoneS, mailS, otherS].map(idOf);
if (!ph || !em || !ot) throw new Error(`the sign-in service made no account: ${JSON.stringify([phoneS, mailS, otherS]).slice(0, 600)}`);
await rpc('set_user_pin', { pin: '4821' }, phoneS);
await rpc('set_user_pin', { pin: '7306' }, mailS);

console.log('before: two accounts, each with its own way in');
is('the phone and PIN open the phone account', idOf(await byPhone(PHONE, PIN)), ph);
is('the email and password open the email account', idOf(await byPassword(MAIL, PASS)), em);

console.log('a wrong password joins nothing and locks nobody out');
is('it is refused', (await door({ do: 'add-email', email: MAIL, password: 'not-the-password' }, phoneS)).body, { error: 'email-taken' });
is('the phone still opens', idOf(await byPhone(PHONE, PIN)), ph);
is('the email still opens', idOf(await byPassword(MAIL, PASS)), em);

const oneAccount = async (kept, retired, keptS, retiredS) => {
  is('the phone and PIN open the one account', idOf(await byPhone(PHONE, PIN)), kept);
  is('the email and password open the same one', idOf(await byPassword(MAIL, PASS)), kept);
  is('a link sent to the email would open the same one', idOf(await linkFor(MAIL)), kept);
  is('a device already signed in stays signed in', idOf(await refresh(keptS)), kept);
  const old = await refresh(retiredS);
  is('a device on the other account is not signed out', idOf(old), retired);
  is('and it moves to the one account by itself', idOf((await door({ do: 'come-home' }, old)).body), kept);
  const s = await byPhone(PHONE, PIN);
  is('the unlock PIN of the phone account opens the app', (await rpc('verify_user_pin', { pin: '4821' }, s)).ok, true);
  is('the unlock PIN of the email account opens it too', (await rpc('verify_user_pin', { pin: '7306' }, s)).ok, true);
  is('any other PIN does not', (await rpc('verify_user_pin', { pin: '1590' }, s)).ok, false);
  is('the account shows both', await rpc('my_ways_in', {}, s), { email: MAIL, emails: [], phones: [`1${PHONE}`], joined_into: null });
  is('a wrong sign-in PIN is refused', (await byPhone(PHONE, '000000')).error, 'no-match');
  is('a wrong password is refused', idOf(await byPassword(MAIL, 'not-the-password')), null);
  const either = async (who, secret) => idOf((await door({ do: 'sign-in', who, secret })).body);
  is('the email opens with the PIN', await either(MAIL, PIN), kept);
  is('the phone opens with the password', await either(PHONE, PASS), kept);
  is('the email does not open with another PIN', await either(MAIL, '000000'), null);
  is('a neighbor does not open with this PIN', await either('neighbor@test.local', PIN), null);
  is('this Wi-Fi is noted for the signed-in account', (await door({ do: 'here' }, s)).body, { noted: true });
  is('and for nobody who is not', (await door({ do: 'here' })).status, 401);
  is('a neighbor is untouched', idOf(await byPassword('neighbor@test.local', 'neighbor-password-1')), ot);
};
async function linkFor(email) {
  const g = (await call('/auth/v1/admin/generate_link', { type: 'magiclink', email }, SERVICE)).body;
  return (await call('/auth/v1/verify', { type: 'magiclink', token_hash: g.hashed_token })).body;
}

console.log('joined from the phone account, by adding the email');
is('they become one', (await door({ do: 'add-email', email: MAIL, password: PASS }, phoneS)).body, { added: true, joined: true });
await oneAccount(ph, em, await byPhone(PHONE, PIN), mailS);

console.log('taken apart: both are what they were');
psql('SELECT account_unjoin(id) FROM account_joins WHERE undone_at IS NULL');
is('the phone and PIN open the phone account', idOf(await byPhone(PHONE, PIN)), ph);
is('the email and password open the email account', idOf(await byPassword(MAIL, PASS)), em);

console.log('joined from the email account, by adding the phone');
const phoneAgain = await byPhone(PHONE, PIN);
const mailAgain = await byPassword(MAIL, PASS);
is('they become one', (await door({ do: 'add-phone', phone: PHONE, pin: PIN }, mailAgain)).body, { added: true, joined: true });
await oneAccount(em, ph, await byPassword(MAIL, PASS), phoneAgain);

console.log('a new password later');
const now = await byPassword(MAIL, PASS);
await fetch(`${URL_}/auth/v1/user`, {
  method: 'PUT',
  headers: { apikey: ANON, authorization: `Bearer ${now.access_token}`, 'content-type': 'application/json' },
  body: JSON.stringify({ password: 'a-newer-password-2' }),
});
is('the new password opens it', idOf(await byPassword(MAIL, 'a-newer-password-2')), em);
is('and the phone and PIN still do', idOf(await byPhone(PHONE, PIN)), em);

gate.close();
console.log(bad ? `ONE ACCOUNT E2E: ${bad} FAILED` : 'ONE ACCOUNT E2E: PASS');
process.exit(bad ? 1 : 0);
