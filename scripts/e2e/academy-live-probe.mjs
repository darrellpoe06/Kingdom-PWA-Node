// Reads the live site from outside, with only what any visitor's browser is given: are the Academy tables there,
// are the protected ones closed, and how is sign-up set. Prints statuses and yes/no answers, never a key.
import { resolveMx, resolveNs } from 'node:dns/promises';

const SITE = process.env.SITE || 'https://poetech.us';
const get = async (url, headers = {}) => {
  const r = await fetch(url, { headers, redirect: 'follow', signal: AbortSignal.timeout(30000) });
  return { status: r.status, text: await r.text() };
};

const page = await get(`${SITE}/academy/`);
const scripts = [...page.text.matchAll(/(?:src|href)="([^"]+\.js)"/g)].map((m) => new URL(m[1], `${SITE}/academy/`).href);
let key = '';
const doors = new Set();
let loader = false;
// The administration screen is loaded only when opened, so the files the page's own files name are read too.
for (let i = 0; i < scripts.length && i < 200; i += 1) {
  const url = scripts[i];
  const js = (await get(url)).text;
  loader ||= js.includes('Load the whole book');
  for (const m of js.matchAll(/["'`](?:\.\/|assets\/|\/poetech-app\/assets\/)([\w.-]+\.js)["'`]/g)) {
    const next = new URL(m[1], url).href;
    if (!scripts.includes(next)) scripts.push(next);
  }
  key ||= (js.match(/eyJ[\w-]+\.eyJ[\w-]+\.[\w-]+/g) || []).find((t) => Buffer.from(t.split('.')[1], 'base64url').toString().includes('"role":"anon"')) || '';
  for (const m of js.matchAll(/https:\/\/[\w.-]+\/sb\b/g)) doors.add(m[0]);
}
doors.add(`${SITE}/sb`);
console.log(`the one-step book loader is on the live site: ${loader}`);
if (!key) throw new Error('The live page did not carry a public key.');
console.log(`::add-mask::${key}`);

const headers = { apikey: key, authorization: `Bearer ${key}` };
let door = '';
for (const d of doors) {
  const r = await get(`${d}/auth/v1/settings`, headers).catch(() => ({ status: 0 }));
  console.log(`door ${new URL(d).host}: sign-in settings answer ${r.status}`);
  if (r.status === 200) {
    door = d;
    const s = JSON.parse(r.text);
    console.log(`new sign-ups allowed by the server: ${!s.disable_signup}`);
    console.log(`an email must be confirmed before sign-in: ${!s.mailer_autoconfirm}`);
    break;
  }
}
if (!door) throw new Error('No door answered.');

// The Academy's support address is only as good as its mail records (DR-2709): without an MX, mail to it bounces.
const mx = await resolveMx('poetech.us').catch((e) => e.code || 'failed');
console.log(`mail to poetech.us is received by: ${Array.isArray(mx) ? mx.map((r) => r.exchange).join(', ') || 'NOBODY (no MX record)' : `NOBODY (${mx})`}`);

console.log(`poetech.us is managed at: ${(await resolveNs('poetech.us').catch((e) => [e.code])).join(', ')}`);

let missing = 0;
for (const table of ['products', 'lessons', 'quizzes', 'quiz_keys', 'customers', 'orders', 'entitlements', 'product_files', 'media']) {
  const r = await get(`${door}/rest/v1/academy_${table}?select=*&limit=50`, headers);
  const there = !(r.status === 404 || /PGRST205|does not exist/.test(r.text));
  let rows = '';
  if (r.status === 200) rows = `, a visitor sees ${JSON.parse(r.text).length} rows`;
  if (!there) missing += 1;
  console.log(`academy_${table}: ${there ? 'present' : 'MISSING'} (${r.status}${rows})`);
}
process.exit(missing ? 1 : 0);
