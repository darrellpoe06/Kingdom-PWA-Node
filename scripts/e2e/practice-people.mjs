#!/usr/bin/env node
// Practice people: one of each kind of person, walked through the real app click by click (DR-2499).
//
// Darrell, 2026-12-28, after a real tenant found what every check had missed: "Moving forward, we got to be able to create some sort of
// fake users... And then now we know all parts because we literally tested all parts."
//
// REAL: the built app, Chrome, PostgREST at production's version, and the whole database from every migration (full-db-ci.sh).
// STOOD IN: only the sign-in server. It makes the account the person asks for and gives back the same kind of pass production does.
// Everything else is typed and tapped. A practice person is never in the live database.
//
//   PGHOST=.. PGUSER=.. E2E_POSTGREST=.. node scripts/e2e/practice-people.mjs app/dist            every person
//   ... --only=new-tenant        one person        ... --break=let-in    take the fix away; passes only when the walk stops
import { createServer, request } from 'node:http';
import { execFileSync, spawn } from 'node:child_process';
import { createHmac, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { onRequestPost as myAccount } from '../../app/functions/api/my-account.js';

const DIST = process.argv[2] || 'app/dist';
const arg = (k) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const PORT = 4173;
const REST = 3997;
const BASE = `http://127.0.0.1:${PORT}`;
const SHOTS = process.env.E2E_SHOTS || 'e2e-shots';
const DB = process.env.PRACTICE_DB || 'full_db_ci';
const SECRET = 'e2e-door-journeys-throwaway-secret-0123456789abcdef'; // the throwaway one the test build's public key is made with
const FAR = Math.floor(Date.now() / 1000) + 3600 * 24 * 365;
mkdirSync(SHOTS, { recursive: true });

const sql = (text) => execFileSync('psql', ['-d', DB, '-v', 'ON_ERROR_STOP=1', '-qAt', '-c', text], { encoding: 'utf8' }).trim();
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const b64 = (s) => Buffer.from(s).toString('base64url');
const signed = (claims) => {
  const body = `${b64('{"alg":"HS256","typ":"JWT"}')}.${b64(JSON.stringify({ ...claims, exp: FAR }))}`;
  return `${body}.${createHmac('sha256', SECRET).update(body).digest('base64url')}`;
};
const pass = (user) => signed({ sub: user.id, role: 'authenticated', aud: 'authenticated', email: user.email });
const SERVICE = signed({ role: 'service_role' });
const asUser = (u) => ({
  id: u.id,
  aud: 'authenticated',
  role: 'authenticated',
  email: u.email,
  email_confirmed_at: '2026-01-01T00:00:00Z',
  app_metadata: { provider: 'email' },
  user_metadata: u.meta || {},
  identities: [{ id: u.id }],
  created_at: '2026-01-01T00:00:00Z',
});
const session = (u) => ({
  access_token: pass(u),
  token_type: 'bearer',
  expires_in: 3600 * 24 * 365,
  expires_at: FAR,
  refresh_token: 'practice',
  user: asUser(u),
});

/** An account, made the way the sign-in server makes one. */
export function makeAccount(email, meta = {}) {
  const u = { id: randomUUID(), email: email.toLowerCase(), meta };
  sql(`INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, email_confirmed_at, last_sign_in_at, created_at, updated_at)
       VALUES ('00000000-0000-0000-0000-000000000000', ${q(u.id)}, 'authenticated', 'authenticated', ${q(u.email)}, '', ${q(JSON.stringify(meta))}, now(), now(), now(), now())`);
  return u;
}
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
};
const people = new Map(); // email -> the account, for signing in again

function site() {
  const json = (res, code, body) => {
    res.writeHead(code, { 'content-type': 'application/json' });
    res.end(JSON.stringify(body));
  };
  const read = (req) =>
    new Promise((r) => {
      let s = '';
      req.on('data', (c) => (s += c));
      req.on('end', () => r(s ? JSON.parse(s) : {}));
    });
  return createServer(async (req, res) => {
    const url = new URL(req.url, BASE);
    if (url.pathname.startsWith('/sb/rest/v1/')) {
      const up = request(
        {
          host: '127.0.0.1',
          port: REST,
          path: url.pathname.slice(11) + url.search,
          method: req.method,
          headers: { ...req.headers, host: `127.0.0.1:${REST}` },
        },
        (r) => {
          res.writeHead(r.statusCode || 502, r.headers);
          r.pipe(res);
        }
      );
      up.on('error', () => json(res, 502, {}));
      return req.pipe(up);
    }
    // The real server part that puts a cell phone on the account, run here as it runs live.
    if (url.pathname === '/api/my-account' && req.method === 'POST') {
      const body = JSON.stringify(await read(req));
      const headers = { 'content-type': 'application/json', authorization: req.headers.authorization || '', 'cf-connecting-ip': '127.0.0.1' };
      const r = await myAccount({
        request: new Request(url, { method: 'POST', headers, body }),
        env: { SUPABASE_URL: `${BASE}/sb`, SUPABASE_SERVICE_KEY: SERVICE },
      });
      return json(res, r.status, await r.json());
    }
    const theOne = [...people.values()].find((u) => url.pathname === `/sb/auth/v1/admin/users/${u.id}`);
    if (theOne) return json(res, 200, asUser(theOne));
    if (url.pathname === '/sb/auth/v1/admin/generate_link') return json(res, 200, { hashed_token: (await read(req)).email });
    if (url.pathname === '/sb/auth/v1/verify') {
      const u = people.get((await read(req)).token_hash);
      return u ? json(res, 200, session(u)) : json(res, 403, {});
    }
    if (url.pathname === '/sb/auth/v1/signup') {
      const b = await read(req);
      if (people.has(b.email.toLowerCase())) return json(res, 422, { code: 422, error_code: 'user_already_exists', msg: 'User already registered' });
      const u = makeAccount(b.email, b.data || {});
      people.set(u.email, u);
      return json(res, 200, session(u));
    }
    if (url.pathname === '/sb/auth/v1/token') {
      const u = people.get(String((await read(req)).email || '').toLowerCase());
      return u ? json(res, 200, session(u)) : json(res, 400, { error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
    }
    if (url.pathname === '/sb/auth/v1/user') {
      const t = (req.headers.authorization || '').split('.')[1];
      const c = t ? JSON.parse(Buffer.from(t, 'base64url').toString()) : {};
      const u = people.get(c.email);
      return u ? json(res, 200, asUser(u)) : json(res, 401, {});
    }
    if (url.pathname.startsWith('/sb/') || url.pathname.startsWith('/api/')) return json(res, 404, {});
    if (url.pathname.endsWith('/sw.js')) return json(res, 404, {});
    const rel = url.pathname.replace(/^\/poetech-app\//, '/');
    let file = normalize(join(DIST, decodeURIComponent(rel)));
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) {
      if (rel !== url.pathname && extname(rel)) return json(res, 404, {});
      file = join(DIST, url.pathname.startsWith('/properties/') ? 'properties/app/index.html' : 'index.html');
    }
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(readFileSync(file));
  });
}
const until = async (ask, want, ms = 15000) => {
  const end = Date.now() + ms;
  let got;
  while (Date.now() < end) {
    got = ask();
    if (got === want) return;
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`the database never said ${JSON.stringify(want)}; it said ${JSON.stringify(got)}`);
};

// ---- the landlord they all belong to ------------------------------------------------------------------------------------------
const OWNER = '00000000-0000-4000-a000-0000000a2499';
const PLACE = () => sql(`SELECT id FROM instances WHERE slug = 'poe-properties'`);
function landlord() {
  sql(`INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at) VALUES ('00000000-0000-0000-0000-000000000000', '${OWNER}', 'authenticated', 'authenticated', 'owner@practice.test', '', now(), now()) ON CONFLICT DO NOTHING;
       INSERT INTO instances (slug, display_name, instance_type) SELECT 'poe-properties', 'Poe Properties', 'landlord' WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = 'poe-properties');
       INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ((SELECT id FROM instances WHERE slug = 'poe-properties'), '${OWNER}', 'owner', 'Amos Field') ON CONFLICT DO NOTHING`);
  people.set('owner@practice.test', { id: OWNER, email: 'owner@practice.test', meta: { name: 'Amos Field' } });
}
/** A home with somebody written on it, as an owner writes one. */
function home(slug, who, { email = null, phone = null } = {}) {
  sql(
    `INSERT INTO rentals (instance_id, slug, display_name, address, city, state, status, created_by) VALUES ('${PLACE()}', ${q(slug)}, ${q(slug)}, ${q(slug)}, 'Champaign', 'Illinois', 'paying', '${OWNER}')`
  );
  return sql(
    `INSERT INTO rental_tenancies (instance_id, created_by, rental_ref, property_label, tenant_name, tenant_email, tenant_phone, monthly_rent, status, created_at) VALUES ('${PLACE()}', '${OWNER}', ${q(slug)}, ${q(slug)}, ${q(who)}, ${email ? q(email) : 'NULL'}, ${phone ? q(phone) : 'NULL'}, 900, 'active', now() - interval '4 days') RETURNING id`
  );
}

// ---- the people ----------------------------------------------------------------------------------------------------------------
const tap = (page, name) => page.getByRole('button', { name }).locator('visible=true').first().click({ timeout: 15000 });
const sees = (page, words, ms = 20000) => page.getByText(words).locator('visible=true').first().waitFor({ timeout: ms });
const PIN = '249924';

/** A tenant with no account, from the front page to signed in, as a person does it. */
async function newTenant({ page, step }, { email, name, cell }) {
  await step('opens Poe Properties and taps "I Live Here"', async () => {
    await page.goto(`${BASE}/properties/app/`, { waitUntil: 'domcontentloaded' });
    await page
      .getByText(/I live here/i)
      .locator('visible=true')
      .first()
      .click({ timeout: 20000 });
  });
  await step('makes a profile with their own email', async () => {
    await tap(page, /sign in \/ create a profile/i);
    await tap(page, /new here\? create a profile/i);
    const fill = (label, v) => page.getByLabel(label).locator('visible=true').first().fill(v);
    await fill(/first name/i, name.split(' ')[0]);
    await fill(/last name/i, name.split(' ')[1]);
    await fill(/cell phone/i, cell);
    await fill(/^email/i, email);
    await fill(/choose a 6-digit pin/i, PIN);
    await fill(/confirm your pin/i, PIN);
    await page.locator('button[type=submit]:visible').first().click();
    await until(() => sql(`SELECT count(*) FROM auth.users WHERE email = ${q(email)}`), '1');
  });
}
const tab = (page, name) => tap(page, new RegExp(`^${name}$`, 'i'));

export const PEOPLE = {
  'new-tenant': {
    who: 'a tenant already written on a home, who has never opened the app',
    walk: async (x) => {
      const { page, step, shot } = x;
      const t = home('12 Practice Lane', 'Ruth Cole', { email: ' Ruth.Cole@Practice.test ' });
      sql(
        `INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body, sent_at) VALUES ('${PLACE()}', '${t}', '${OWNER}', 'landlord', 'Welcome home, Ruth', now() - interval '1 hour')`
      );
      await newTenant(x, { email: 'ruth.cole@practice.test', name: 'Ruth Cole', cell: '2175550143' });
      await step('is in her own home, and nobody added her', async () => {
        await until(() => sql(`SELECT tenant_user_id IS NOT NULL FROM rental_tenancies WHERE id = '${t}'`), 't');
        await sees(page, /12 Practice Lane/);
        await shot('home');
      });
      await step('is not asked again for the name, cell phone or email she just typed', async () => {
        await until(() => sql(`SELECT count(*) FROM account_phones p JOIN auth.users u ON u.id = p.user_id WHERE u.email = 'ruth.cole@practice.test'`), '1');
        await page.reload({ waitUntil: 'domcontentloaded' });
        await sees(page, /^Add my /);
        const asked = await page.getByTestId('add-my-details').innerText();
        if (asked !== 'Add my picture') throw new Error(`it asks: ${asked}`);
      });
      await step('reads the message that was sent before she came', async () => {
        await tab(page, 'Messages');
        await sees(page, 'Welcome home, Ruth');
      });
      await step('answers it', async () => {
        await page.locator('textarea:visible').first().fill('Thank you, we love it');
        await tap(page, /^send/i);
        await until(
          () => sql(`SELECT count(*) FROM tenant_messages WHERE tenancy_id = '${t}' AND from_role = 'tenant' AND body = 'Thank you, we love it'`),
          '1'
        );
        await shot('answered');
      });
      await step('sends in a repair', async () => {
        await tab(page, 'Work orders');
        await page.locator('input[type=text]:visible, input:not([type]):visible').first().fill('Kitchen sink drips');
        await shot('repair');
        await page
          .getByRole('button', { name: /^file it$/i })
          .locator('visible=true')
          .first()
          .click({ timeout: 10000 });
        await until(() => sql(`SELECT count(*) FROM tenant_maintenance_requests WHERE tenancy_id = '${t}' AND title = 'Kitchen sink drips'`), '1');
      });
      await step('updates her cell, emergency contact and pets, and sees what she told us with its day', async () => {
        await tab(page, 'My place');
        await tap(page, /^update my information$/i);
        await page.getByTestId('mine-cell').fill('217-555-0199');
        await page.getByTestId('mine-emergencyName').fill('Naomi Cole');
        await page.getByTestId('mine-pets').fill('One cat');
        await shot('update');
        await page.getByTestId('save-my-information').click();
        await until(() => sql(`SELECT tenant_phone FROM rental_tenancies WHERE id = '${t}'`), '2175550199');
        await until(() => sql(`SELECT details ->> 'pets' FROM tenancy_details WHERE tenancy_id = '${t}'`), 'One cat');
        await page.getByText('What I told you, and when').click();
        await sees(page, /Cell phone: 2175550199/);
        await sees(page, /Pets: One cat/);
        await shot('told');
      });
      await step('still signs in with the cell and PIN she chose', async () => {
        const r = await page.evaluate(
          async ([who, secret]) =>
            (await fetch('/api/my-account', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ do: 'phone-sign-in', phone: who, pin: secret }) })).status,
          ['2175550143', PIN]
        );
        if (r !== 200) throw new Error(`signing in by cell answered ${r}`);
      });
      await step('opens it again another day and is still home', async () => {
        await page.goto(`${BASE}/properties/app/`, { waitUntil: 'domcontentloaded' });
        await sees(page, /12 Practice Lane/);
      });
    },
  },
};

/** Everybody from the last walk is gone before the next. Only ever a throwaway copy: the name is checked. */
function clean() {
  if (!/_ci$/.test(DB)) throw new Error(`${DB} is not a practice copy`);
  const homes = `SELECT id FROM rental_tenancies WHERE rental_ref ~ 'Practice'`;
  sql(`DELETE FROM tenant_messages WHERE tenancy_id IN (${homes}); DELETE FROM tenant_maintenance_requests WHERE tenancy_id IN (${homes});
       DELETE FROM property_access_invites WHERE scope_ref ~ 'Practice'; DELETE FROM rental_tenancies WHERE rental_ref ~ 'Practice';
       DELETE FROM rentals WHERE slug ~ 'Practice'; DELETE FROM auth.users WHERE email LIKE '%@practice.test' AND id <> '${OWNER}'`);
}
/** Each fix, taken away: the walk must stop, or it proves nothing. */
const BREAKS = {
  'let-in': `CREATE OR REPLACE FUNCTION public.come_home(p_user uuid, p_mine text[]) RETURNS integer LANGUAGE sql AS 'SELECT 0'`,
};

async function main() {
  const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright-core');
  clean();
  const was = arg('break') && sql(`SELECT pg_get_functiondef('public.come_home(uuid,text[])'::regprocedure)`);
  if (arg('break')) sql(BREAKS[arg('break')]);
  landlord();
  const rest = spawn(process.env.E2E_POSTGREST || 'postgrest', [], {
    env: {
      ...process.env,
      PGRST_DB_URI: process.env.PRACTICE_URI || `postgres:///${DB}`,
      PGRST_DB_SCHEMAS: 'public',
      PGRST_DB_ANON_ROLE: 'anon',
      PGRST_JWT_SECRET: SECRET,
      PGRST_SERVER_PORT: String(REST),
      PGRST_LOG_LEVEL: 'crit',
    },
    stdio: 'inherit',
  });
  const server = site().listen(PORT);
  const failed = [];
  let browser;
  try {
    await new Promise((r) => setTimeout(r, 2500));
    browser = await chromium.launch({ headless: true, channel: 'chrome', args: ['--no-sandbox'] });
    for (const [key, person] of Object.entries(PEOPLE)) {
      if (arg('only') && arg('only') !== key) continue;
      console.log(`\n${key}: ${person.who}`);
      const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, timezoneId: 'America/Chicago' }); // a phone, as they hold
      await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
      const page = await ctx.newPage();
      const noise = [];
      page.on('pageerror', (e) => noise.push(e.message));
      page.on('response', (r) => r.status() >= 400 && r.url().includes('/sb/rest/') && noise.push(`${r.status()} ${r.url().split('/v1/')[1]}`));
      const shot = (n) => page.screenshot({ path: join(SHOTS, `${key}-${n}.png`), fullPage: true });
      let at = '';
      const step = async (words, go) => {
        at = words;
        await go();
        console.log(`  ok  ${words}`);
      };
      try {
        await person.walk({ page, step, shot, ctx, browser });
      } catch (e) {
        failed.push(`${key}: ${at}`);
        console.log(
          `  STOPPED  ${at}\n    ${String(e.message).split('\n')[0]}\n    the page: ${(
            await page
              .locator('body')
              .innerText()
              .catch(() => '')
          )
            .replace(/\s+/g, ' ')
            .slice(0, 700)}\n    ${noise.slice(-6).join('\n    ')}`
        );
        await shot('stopped').catch(() => {});
      }
      await ctx.close();
    }
  } finally {
    await browser?.close();
    server.close();
    rest.kill();
    if (was) sql(was);
  }
  console.log(failed.length ? `\npractice-people: ${failed.length} stopped\n  ${failed.join('\n  ')}` : '\npractice-people: everyone got through');
  process.exit(failed.length ? 1 : 0);
}
if (process.argv[1] === import.meta.filename) main();
