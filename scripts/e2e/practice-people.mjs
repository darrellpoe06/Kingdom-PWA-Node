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
const FROM = 'full_db_ci'; // the whole database, built from its real chain by full-db-ci.sh
const DB = 'practice_people_ci'; // a new copy of it for each run, so nobody from the last one is still there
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

/** The one sign-up form every app shares: name, cell, email, a PIN. */
async function fillProfile(page, { email, name, cell }) {
  const fill = (label, v) => page.getByLabel(label).locator('visible=true').first().fill(v);
  await fill(/first name/i, name.split(' ')[0]);
  await fill(/last name/i, name.split(' ')[1]);
  await fill(/cell phone/i, cell);
  await fill(/^email/i, email);
  await fill(/choose a 6-digit pin/i, PIN);
  await fill(/confirm your pin/i, PIN);
  await page.getByRole('button', { name: /create profile/i }).locator('visible=true').first().click();
}
/** A tenant with no account, from the front page to signed in, as a person does it. */
async function newTenant({ page, step }, { email, name, cell, card = /^\s*I live here\s*$/i, called = '"I Live Here"' }) {
  await step(`opens Poe Properties and taps ${called}`, async () => {
    await page.goto(`${BASE}/properties/app/`, { waitUntil: 'domcontentloaded' });
    await page.getByText(card).locator('visible=true').first().click({ timeout: 20000 });
  });
  await step('makes a profile with their own email', async () => {
    await tap(page, /sign in \/ create a profile/i);
    await tap(page, /new here\? create a profile/i);
    await fillProfile(page, { email, name, cell });
    await until(() => sql(`SELECT count(*) FROM auth.users WHERE email = ${q(email)}`), '1');
  });
}
/** An owner's invitation, written as the People tab writes it. */
const invite = (role, email, name, { tenancy = null, scope = '*', can = [] } = {}) =>
  sql(`INSERT INTO property_access_invites (instance_id, email, role_label, tenancy_id, scope_ref, capabilities, display_name, invited_by)
       VALUES ('${PLACE()}', ${q(email)}, ${q(role)}, ${tenancy ? q(tenancy) : 'NULL'}, ${q(scope)}, ARRAY[${can.map(q).join(',')}]::text[], ${q(name)}, '${OWNER}')`);
/** Somebody who already works in one of the other apps: an account and a seat, as they have today. */
function staff(n, email, name, slug, type, role) {
  const id = `00000000-0000-4000-a000-0000000${n}2509`;
  sql(`INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at) VALUES ('00000000-0000-0000-0000-000000000000', '${id}', 'authenticated', 'authenticated', ${q(email)}, '', now(), now());
       INSERT INTO instances (slug, display_name, instance_type) SELECT ${q(slug)}, ${q(slug)}, ${q(type)} WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = ${q(slug)});
       INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ((SELECT id FROM instances WHERE slug = ${q(slug)}), '${id}', ${q(role)}, ${q(name)}) ON CONFLICT DO NOTHING`);
  people.set(email, { id, email, meta: { name } });
  return id;
}
/** The church app's own sign-in, by email and PIN. */
async function intoChurch(page, path, email) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' });
  await page.getByText(/^\s*sign in\s*$/i).locator('visible=true').first().click();
  await tap(page, /already have a profile\? sign in/i);
  await tap(page, /use email instead/i);
  await page.locator('input[type=email]:visible').first().fill(email);
  await page.locator('input[type=password]:visible').first().fill(PIN);
  await page.locator('button[type=submit]:visible').first().click();
}
/** Somebody who has an account comes back. */
async function signIn({ page, step }, email, card, called) {
  await step(`opens Poe Properties, taps ${called} and signs in`, async () => {
    await page.goto(`${BASE}/properties/app/`, { waitUntil: 'domcontentloaded' });
    await page.getByText(card).locator('visible=true').first().click({ timeout: 20000 });
    await tap(page, /sign in \/ create a profile/i);
    await page.locator('input[type=email]:visible').first().fill(email);
    await page.locator('input[type=password]:visible').first().fill(PIN);
    await tap(page, /^sign in/i);
    await sees(page, /sign out of poe properties/i);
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
        await sees(page, /Is this right\? Cell phone \(217\) 555-0199/);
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
            (
              await fetch('/api/my-account', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ do: 'phone-sign-in', phone: who, pin: secret }),
              })
            ).status,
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
  roommate: {
    who: 'somebody who lives with the tenant, invited by an owner',
    walk: async (x) => {
      const { page, step } = x;
      const t = home('14 Practice Lane', 'Dan Rowe', { email: 'dan.rowe@practice.test' });
      sql(
        `INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body, sent_at) VALUES ('${PLACE()}', '${t}', '${OWNER}', 'landlord', 'The plumber comes at noon', now() - interval '1 hour')`
      );
      invite('household', 'lena.rowe@practice.test', 'Lena Rowe', { tenancy: t, scope: '14 Practice Lane' });
      await newTenant(x, {
        email: 'lena.rowe@practice.test',
        name: 'Lena Rowe',
        cell: '2175550144',
        card: /I live here with my family/i,
        called: '"I Live Here with My Family"',
      });
      await step('is in the same home, and is not the tenant on it', async () => {
        await sees(page, /14 Practice Lane/);
        await until(() => sql(`SELECT count(*) FROM tenancy_household WHERE tenancy_id = '${t}' AND active`), '1');
        if (sql(`SELECT tenant_user_id IS NULL FROM rental_tenancies WHERE id = '${t}'`) !== 't') throw new Error('she was made the tenant');
      });
      await step('reads the message about the plumber', async () => {
        await tab(page, 'Messages');
        await sees(page, 'The plumber comes at noon');
      });
      await step('gives her own cell and email, and sees none of the tenant\u2019s', async () => {
        await page.goto(`${BASE}/properties/app/`, { waitUntil: 'domcontentloaded' });
        const add = page.getByTestId('change-how-to-reach-me');
        await add.waitFor({ timeout: 20000 });
        await add.click();
        const cell = page.getByTestId('my-cell');
        for (let i = 0; i < 40 && !(await cell.inputValue()); i += 1) await page.waitForTimeout(250);
        if ((await cell.inputValue()) !== '(217) 555-0144') throw new Error(`the cell box holds "${await cell.inputValue()}"`);
        await page.getByTestId('save-how-to-reach-me').click();
        await sees(page, /Is this right/);
        await page.getByTestId('save-how-to-reach-me').click();
        await until(() => sql(`SELECT phone || ' ' || email FROM household_told_us WHERE tenancy_id = '${t}'`), '2175550144 lena.rowe@practice.test');
        await sees(page, /Saved. Thank you/);
        await page.screenshot({ path: join(SHOTS, 'roommate-reach.png') });
        if (await page.getByText(/dan\.rowe@/).count()) throw new Error('the tenant\u2019s email is on her screen');
      });
      await step('sees everything she has sent, and only hers', async () => {
        sql(`INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body, sent_at) SELECT '${PLACE()}', '${t}', id, 'tenant', 'The sink is fixed, thank you', now() FROM auth.users WHERE email = 'lena.rowe@practice.test'`);
        const list = page.getByTestId('everything-i-sent');
        await list.locator('summary').click();
        await list.getByText('The sink is fixed, thank you').waitFor({ timeout: 15000 });
        if (await list.getByText(/plumber/).count()) throw new Error('the landlord\u2019s message is in her list');
      });
    },
  },
  worker: {
    who: 'a 1099 worker, invited by an owner to one home',
    walk: async (x) => {
      const { page, step } = x;
      home('16 Practice Lane', 'Ann Lee');
      invite('field_worker', 'paul.dean@practice.test', 'Paul Dean', { scope: '16 Practice Lane', can: ['property.history', 'docs.add'] });
      await newTenant(x, {
        email: 'paul.dean@practice.test',
        name: 'Paul Dean',
        cell: '2175550145',
        card: /I (do the work|fix|work)/i,
        called: 'the worker\u2019s card',
      });
      await step('sees the home he is sent to, and no other', async () => {
        await sees(page, /16 Practice Lane/);
        if (await page.getByText(/1[24] Practice Lane/).count()) throw new Error('he sees a home he is not sent to');
      });
    },
  },
  manager: {
    who: 'a manager, invited to every home',
    walk: async (x) => {
      const { page, step } = x;
      const t = home('18 Practice Lane', 'Joy Hill', { email: 'joy.hill@practice.test' });
      invite('manager', 'mary.stone@practice.test', 'Mary Stone', {
        can: ['request.manage', 'message.tenant', 'notice.post', 'rentroll.view', 'rent.confirm', 'application.review'],
      });
      await newTenant(x, {
        email: 'mary.stone@practice.test',
        name: 'Mary Stone',
        cell: '2175550146',
        card: /I manage properties/i,
        called: '"I Manage Properties"',
      });
      await step('sees the homes', async () => sees(page, /18 Practice Lane/));
      await step('writes to the tenant', async () => {
        await page.locator('select:visible').filter({ hasText: '18 Practice Lane' }).first().selectOption({ label: '18 Practice Lane' });
        await tab(page, 'Messages');
        await page.locator('textarea:visible').first().fill('Welcome, Joy');
        await tap(page, /^send/i);
        await until(() => sql(`SELECT count(*) FROM tenant_messages WHERE tenancy_id = '${t}' AND body = 'Welcome, Joy'`), '1');
      });
    },
  },
  applicant: {
    who: 'somebody looking for a home, with no account',
    walk: async (x) => {
      const { page, step, shot, device } = x;
      sql(`INSERT INTO rentals (instance_id, slug, display_name, address, city, state, status, monthly_rent, listed_at, created_by)
           VALUES ('${PLACE()}', '22 Practice Lane', '22 Practice Lane', '22 Practice Lane', 'Champaign', 'Illinois', 'vacant', 950, now(), '${OWNER}')`);
      await step('opens Poe Properties and finds the home', async () => {
        await page.goto(`${BASE}/properties/app/`, { waitUntil: 'domcontentloaded' });
        await page
          .getByText(/looking for a place/i)
          .locator('visible=true')
          .first()
          .click({ timeout: 20000 });
        await page.getByTestId('vacancy-apply').first().click({ timeout: 20000 });
        await page.getByTestId('apply-form').waitFor();
      });
      await step('answers every question and sends it, with no account', async () => {
        const SAY = { firstName: 'Tess', lastName: 'Bell', cellPhone: '2175550149', email: 'tess.bell@practice.test' };
        for (let round = 0; round < 4; round += 1) {
          for (const el of await page.locator('[data-testid=apply-form] [data-field]:visible').all()) {
            const f = await el.evaluate((e) => ({
              tag: e.tagName,
              type: e.type,
              value: e.value,
              key: e.dataset.field,
              opts: e.options ? [...e.options].map((o) => o.value).filter(Boolean) : [],
            }));
            if (f.type === 'checkbox' || f.value) continue;
            if (f.tag === 'SELECT') await el.selectOption(f.opts[0]);
            else if (['INPUT', 'TEXTAREA'].includes(f.tag))
              await el.fill(
                f.key.startsWith('applicant.') && SAY[f.key.split('.')[1]]
                  ? SAY[f.key.split('.')[1]]
                  : { date: '1990-01-15', month: '2024-01', number: '2', email: 'a.friend@practice.test', tel: '2175550150' }[f.type] ||
                      (/zip/i.test(f.key) ? '61820' : /income|rent|amount|monthly/i.test(f.key) ? '3000' : 'Practice')
              );
          }
        }
        await page.locator('[data-field="sign.yes"]').first().check();
        await shot('filled');
        await tap(page, /^send my application$/i);
        const anyway = page
          .getByRole('button', { name: /send it/i })
          .locator('visible=true')
          .first();
        await Promise.race([page.getByTestId('apply-sent').waitFor({ timeout: 15000 }), anyway.waitFor({ timeout: 15000 }).then(() => anyway.click())]);
        await page.getByTestId('apply-sent').waitFor({ timeout: 15000 });
        await until(
          () => sql(`SELECT count(*) FROM rental_applications WHERE applicant_name = 'Tess Bell' AND applicant_email = 'tess.bell@practice.test'`),
          '1'
        );
      });
      await step('sees where it stands', async () => {
        const to = new URL(
          await page
            .getByRole('link', { name: /see where it stands/i })
            .first()
            .getAttribute('href')
        );
        await page.goto(`${BASE}${to.pathname}${to.search}`, { waitUntil: 'domcontentloaded' }); // the link names the live site; this is the practice one
        await sees(page, 'We have it');
        await shot('stands');
      });
      await step('and the owner reads it, on his own phone', async () => {
        const his = await device();
        await signIn({ page: his, step: (_w, go) => go() }, 'owner@practice.test', /I own properties/i, '');
        await tab(his, 'Applications');
        await sees(his, /Tess Bell/);
      });
    },
  },
  landlord: {
    who: 'somebody else\u2019s landlord, who wants it for their own homes',
    walk: async (x) => {
      const { page, step, shot } = x;
      await newTenant(x, {
        email: 'omar.price@practice.test',
        name: 'Omar Price',
        cell: '2175550151',
        card: /I own properties/i,
        called: '"I Own Properties"',
      });
      await step('gets a space of their own, named after them', async () => {
        await page.locator('[data-testid=own-space-chooser] [data-path=properties]').click({ timeout: 20000 });
        await until(
          () =>
            sql(
              `SELECT m.role FROM instance_members m JOIN auth.users u ON u.id = m.user_id JOIN instances i ON i.id = m.instance_id WHERE u.email = 'omar.price@practice.test' AND i.instance_type = 'landlord'`
            ),
          'owner'
        );
        const named = sql(
          `SELECT i.display_name FROM instance_members m JOIN auth.users u ON u.id = m.user_id JOIN instances i ON i.id = m.instance_id WHERE u.email = 'omar.price@practice.test' AND i.instance_type = 'landlord'`
        );
        if (!/Omar Price/.test(named)) throw new Error(`it is named ${named}`);
      });
      await step('sees none of Poe Properties\u2019 homes, people or messages', async () => {
        await sees(page, /landlord/i);
        await page.waitForTimeout(3000);
        await shot('own-space');
        if (await page.getByText(/Practice Lane/).count()) throw new Error('another landlord\u2019s home is on the screen');
      });
      await step('adds a first home', async () => {
        await page
          .getByLabel(/street address/i)
          .first()
          .fill('5 Other Street');
        await shot('add');
        await tap(page, /^add this door$/i);
        await until(() => sql(`SELECT count(*) FROM rentals WHERE address = '5 Other Street'`), '1');
        await sees(page, /5 Other Street/);
      });
    },
  },
  visitor: {
    who: 'somebody new at The Love Corner, and the church office',
    walk: async (x) => {
      const { page, step, shot, device } = x;
      const office = '00000000-0000-4000-a000-0000000b2508';
      sql(`INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at) VALUES ('00000000-0000-0000-0000-000000000000', '${office}', 'authenticated', 'authenticated', 'office@practice.test', '', now(), now());
           INSERT INTO instances (slug, display_name, instance_type) SELECT 'colg', 'The Church', 'church' WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = 'colg');
           INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ((SELECT id FROM instances WHERE slug = 'colg'), '${office}', 'admin', 'Lena Ford') ON CONFLICT DO NOTHING`);
      people.set('office@practice.test', { id: office, email: 'office@practice.test', meta: { name: 'Lena Ford' } });
      const seat = () => sql(`SELECT coalesce(max(m.display_name || ' ' || m.role), 'none') FROM instance_members m JOIN auth.users u ON u.id = m.user_id JOIN instances i ON i.id = m.instance_id WHERE u.email = 'nora.field@practice.test' AND i.slug = 'colg'`);
      await step('opens The Love Corner and makes a profile', async () => {
        await page.goto(`${BASE}/lovecorner/app/`, { waitUntil: 'domcontentloaded' });
        await page.getByText(/^\s*sign in\s*$/i).locator('visible=true').first().click();
        await fillProfile(page, { email: 'nora.field@practice.test', name: 'Nora Field', cell: '2175550161' });
        await until(() => sql(`SELECT count(*) > 0 FROM usage_events e JOIN auth.users u ON u.id = e.owner WHERE u.email = 'nora.field@practice.test' AND e.door = 'lovecorner'`), 't');
      });
      await step('is not in the church by signing in', async () => {
        await page.waitForTimeout(3000);
        if (seat() !== 'none') throw new Error(`already seated: ${seat()}`);
        await shot('came');
      });
      const theirs = await device();
      await step('the office opens Members and sees who came', async () => {
        await theirs.goto(`${BASE}/lovecorner/app/?view=church&sub=members`, { waitUntil: 'domcontentloaded' });
        await theirs.getByText(/^\s*sign in\s*$/i).locator('visible=true').first().click();
        await tap(theirs, /already have a profile\? sign in/i);
        await tap(theirs, /use email instead/i);
        await theirs.locator('input[type=email]:visible').first().fill('office@practice.test');
        await theirs.locator('input[type=password]:visible').first().fill(PIN);
        await theirs.locator('button[type=submit]:visible').first().click();
        await sees(theirs, /Nora Field/);
        await theirs.screenshot({ path: join(SHOTS, 'visitor-office.png') });
      });
      await step('and brings her in with one tap', async () => {
        await tap(theirs, /Bring Nora Field in as a member/);
        await until(seat, 'Nora Field member');
        await sees(theirs, /Nora Field is in/);
      });
      await step('and says hello, which reaches her', async () => {
        await theirs.getByRole('link', { name: /Say hello to Nora Field/ }).click();
        const box = theirs.locator('textarea:visible').first();
        await box.waitFor({ timeout: 20000 }).catch(async (e) => {
          await theirs.screenshot({ path: join(SHOTS, 'visitor-hello-stopped.png') });
          throw new Error(`${e.message}\n${theirs.url()}\n${(await theirs.innerText('body')).slice(0, 600)}`);
        });
        await box.fill('Welcome, Nora. We are glad you came.');
        await theirs.screenshot({ path: join(SHOTS, 'visitor-hello.png') });
        await theirs.getByRole('button', { name: /^send/i }).locator('visible=true').first().click();
        await until(() => sql(`SELECT count(*) FROM direct_messages m JOIN auth.users u ON u.id = m.recipient_user_id WHERE u.email = 'nora.field@practice.test'`), '1');
      });
      await step('she opens the app again as a member, and cannot see who came', async () => {
        await page.goto(`${BASE}/lovecorner/app/?view=church&sub=members`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(6000);
        await shot('member');
        if (await page.locator('[data-who-came]').count()) throw new Error('a member is shown who came');
      });
    },
  },
  rider: {
    who: 'somebody who needs a ride to church, and the bus coordinator',
    walk: async (x) => {
      const { page, step, shot, device } = x;
      const lead = staff('c', 'bus@practice.test', 'Hank Moss', 'colg', 'church', 'member');
      sql(`INSERT INTO bus_drivers (instance_id, user_id, display_name, driver_role) VALUES ((SELECT id FROM instances WHERE slug = 'colg'), '${lead}', 'Hank Moss', 'coordinator')`);
      const bus = '/lovecorner/app/?view=church&sub=bus';
      const ride = () => sql(`SELECT coalesce(max(rider_name || ' ' || right(regexp_replace(rider_phone, '[^0-9]', '', 'g'), 10) || ' ' || status), 'none') FROM bus_ride_requests`);
      await step('opens the bus page and makes a profile', async () => {
        await page.goto(`${BASE}${bus}`, { waitUntil: 'domcontentloaded' });
        await page.getByText(/^\s*sign in\s*$/i).locator('visible=true').first().click();
        await fillProfile(page, { email: 'ida.reed@practice.test', name: 'Ida Reed', cell: '2175550171' });
        await sees(page, /Need a ride to church/i);
      });
      await step('is not asked again for the name and cell she just gave', async () => {
        const box = page.getByPlaceholder('First and last');
        for (let i = 0; i < 60 && !(await page.getByPlaceholder('217-555-0100').inputValue()); i += 1) await page.waitForTimeout(250);
        const got = `${await box.inputValue()} ${await page.getByPlaceholder('217-555-0100').inputValue()}`;
        await shot('form');
        if (got !== 'Ida Reed (217) 555-0171') throw new Error(`the boxes hold "${got}"`);
      });
      await step('asks for a ride', async () => {
        await page.locator('label', { hasText: /^Pickup address/i }).locator('xpath=following-sibling::input').fill('9 Practice Lane');
        await page.getByText(/The regular van/i).click();
        await tap(page, /^send ride request$/i);
        await until(ride, 'Ida Reed 2175550171 new');
      });
      const theirs = await device();
      await step('the coordinator sees it and says the ride is set', async () => {
        await intoChurch(theirs, bus, 'bus@practice.test');
        await theirs.getByRole('tab', { name: /ride requests/i }).first().click({ timeout: 20000 });
        await sees(theirs, /Ida Reed/);
        await tap(theirs, /^ride set|^scheduled/i);
        await until(ride, 'Ida Reed 2175550171 scheduled');
        await theirs.screenshot({ path: join(SHOTS, 'rider-coordinator.png') });
      });
      await step('she reads it in her own requests', async () => {
        await page.goto(`${BASE}${bus}`, { waitUntil: 'domcontentloaded' });
        await sees(page, /your ride requests/i);
        await page.getByText(/^(ride set|scheduled)$/i).locator('visible=true').first().waitFor({ timeout: 20000 });
        await shot('set');
      });
    },
  },
  customer: {
    who: 'somebody who wants something made at Moore Divahs, and the shop',
    walk: async (x) => {
      const { page, step, shot, device } = x;
      staff('d', 'shop@practice.test', 'June Park', 'moore-divahs', 'business', 'owner');
      await step('signs up from My orders without leaving the shop\u2019s app', async () => {
        await page.goto(`${BASE}/moore/app/`, { waitUntil: 'domcontentloaded' });
        await tap(page, /^sign in$/i);
        await tap(page, /new here\? create a profile/i);
        if (!page.url().includes('/moore/app/')) throw new Error(`she was taken to ${page.url()}`);
        await fillProfile(page, { email: 'tia.cole@practice.test', name: 'Tia Cole', cell: '2175550181' });
        await sees(page, /Signed in as/i);
      });
      await step('sends an order inquiry with her name and email already there', async () => {
        const box = page.getByLabel('Your name', { exact: true });
        for (let i = 0; i < 40 && !(await box.inputValue()); i += 1) await page.waitForTimeout(250);
        const got = `${await box.inputValue()} ${await page.getByLabel('Your email or handle').inputValue()}`;
        if (got !== 'Tia Cole tia.cole@practice.test') throw new Error(`the boxes hold "${got}"`);
        await page.getByLabel('Details').fill('A blue dress for Easter');
        await tap(page, /^send my order inquiry$/i);
        await sees(page, /\u2713/);
        await shot('sent');
      });
      await step('and writes to the shop', async () => {
        await page.getByLabel(/^Message Shay$/).fill('Do you have it in blue?');
        await tap(page, /^send$/i);
        await sees(page, /Do you have it in blue/);
      });
      const theirs = await device();
      await step('the shop signs in and sees both', async () => {
        await theirs.goto(`${BASE}/moore/app/`, { waitUntil: 'domcontentloaded' });
        await tap(theirs, /^admin login$/i);
        if (await theirs.getByRole('button', { name: /use email instead/i }).count()) await tap(theirs, /use email instead/i);
        await theirs.locator('input[type=email]:visible').first().fill('shop@practice.test');
        await theirs.locator('input[type=password]:visible').first().fill(PIN);
        await theirs.locator('button[type=submit]:visible').first().click();
        await sees(theirs, /Signed in as the shop/i);
        await theirs.waitForTimeout(3000);
        await theirs.screenshot({ path: join(SHOTS, 'customer-shop.png'), fullPage: true });
        await sees(theirs, /Tia Cole/);
        await sees(theirs, /A blue dress for Easter/);
        const told = await theirs.evaluate(() => {
          const a = window.__ptArrivals || {};
          return [...(a.items || []), ...(a.waiting || [])].filter((i) => i.kind === 'shop-new').length;
        });
        if (told < 2) throw new Error(`the shop's app is told of ${told} of 2 things waiting`);
        await tap(theirs, /^Start the order for Tia Cole$/);
        await until(() => sql(`SELECT o.customer_name || ' ' || o.description || ' ' || l.stage FROM custom_orders o, crm_leads l WHERE l.name = 'Tia Cole' AND o.customer_name = l.name`), 'Tia Cole A blue dress for Easter booked');
        await theirs.getByRole('tab', { name: /messages/i }).first().click();
        await theirs.locator('button', { hasText: /Tia Cole.*needs reply/ }).first().click({ timeout: 15000 });
        await theirs.getByLabel('Reply to customer').fill('Yes, I have the blue');
        await theirs.getByLabel('Reply to customer').locator('xpath=following-sibling::button').click();
        await until(() => sql(`SELECT count(*) FROM business_messages WHERE sender = 'steward'`), '1');
      });
      await step('the customer reads the answer and sees her order', async () => {
        await page.goto(`${BASE}/moore/app/`, { waitUntil: 'domcontentloaded' });
        await sees(page, /Yes, I have the blue/);
        await sees(page, /A blue dress for Easter/);
        await shot('order');
      });
      await step('and sees the class seat the shop wrote down for her', async () => {
        const shop = `(SELECT id FROM instances WHERE slug = 'moore-divahs')`;
        const by = `(SELECT id FROM auth.users WHERE email = 'shop@practice.test')`;
        sql(`INSERT INTO class_sessions (instance_id, created_by, slug, format, project, date_iso, location, price_cents, seat_cap) VALUES (${shop}, ${by}, 'practice-class', 'group', 'Apron', now() + interval '9 days', 'The studio', 4500, 10);
             INSERT INTO class_signups (instance_id, created_by, slug, session_slug, student_name, contact_value, paid_at) VALUES (${shop}, ${by}, 'practice-seat', 'practice-class', 'Tia Cole', 'tia.cole@practice.test', now())`);
        await page.goto(`${BASE}/moore/app/`, { waitUntil: 'domcontentloaded' });
        await sees(page, /for Tia Cole · your seat is held/);
        await shot('seat');
      });
      await step('another customer sees none of it', async () => {
        const other = await device();
        await other.goto(`${BASE}/moore/app/`, { waitUntil: 'domcontentloaded' });
        await tap(other, /^user login$/i);
        await tap(other, /new here\? create a profile/i);
        await fillProfile(other, { email: 'bea.lyon@practice.test', name: 'Bea Lyon', cell: '2175550182' });
        await sees(other, /Signed in as/i);
        await other.waitForTimeout(3000);
        if (await other.getByText(/Tia Cole|in blue|your seat is held/).count()) throw new Error('one customer reads another');
      });
    },
  },
  technician: {
    who: 'somebody brought in to the church’s IT department in one tap, and the AI department after',
    walk: async (x) => {
      const { page, step, shot, device } = x;
      staff('6', 'desk@practice.test', 'Lena Ford', 'colg', 'church', 'admin');
      const at = (sub) => `${BASE}/lovecorner/app/?view=church&sub=${sub}`;
      await step('makes a profile, and the church does not know him yet', async () => {
        await page.goto(`${BASE}/lovecorner/app/`, { waitUntil: 'domcontentloaded' });
        await page.getByText(/^\s*sign in\s*$/i).locator('visible=true').first().click();
        await fillProfile(page, { email: 'cal.reed@practice.test', name: 'Cal Reed', cell: '2175550187' });
        await until(() => sql(`SELECT count(*) > 0 FROM usage_events e JOIN auth.users u ON u.id = e.owner WHERE u.email = 'cal.reed@practice.test' AND e.door = 'lovecorner'`), 't');
      });
      sql(`INSERT INTO choir_members (instance_id, display_name, section, choir_role) SELECT id, 'Cal Reed', 'other', 'media' FROM instances WHERE slug = 'colg'`);
      const theirs = await device();
      await step('the office brings him in to the IT department with one tap', async () => {
        await intoChurch(theirs, '/lovecorner/app/?view=church&sub=members', 'desk@practice.test');
        await sees(theirs, /Cal Reed/);
        await theirs.screenshot({ path: join(SHOTS, 'technician-office.png') });
        await tap(theirs, /Bring Cal Reed in to the IT department/);
        await until(() => sql(`SELECT m.role || ' ' || string_agg(c.capability, ',' ORDER BY c.capability) FROM instance_members m JOIN auth.users u ON u.id = m.user_id JOIN member_capabilities c ON c.user_id = u.id AND c.instance_id = m.instance_id WHERE u.email = 'cal.reed@practice.test' GROUP BY m.role`), 'member write:it,write:projects');
        await sees(theirs, /Cal Reed is in the IT department/);
      });
      await step('the office says the Cal Reed on the choir list is the same person, and it is tied to him', async () => {
        await sees(theirs, /is this the same person/);
        await theirs.screenshot({ path: join(SHOTS, 'technician-same.png') });
        await tap(theirs, /Cal Reed is the same person as/);
        await until(() => sql(`SELECT count(*) FROM choir_members c JOIN auth.users u ON u.id = c.user_id WHERE u.email = 'cal.reed@practice.test' AND c.choir_role = 'media'`), '1');
        await sees(theirs, /The Choir list is tied to Cal Reed/);
      });
      for (const [sub, words] of [['videowall', /wall/i], ['devices', /device/i], ['infra-plan', /Security cameras/], ['program', /order of service/i]])
        await step(`he opens ${sub}, and it is not locked`, async () => {
          await page.goto(at(sub), { waitUntil: 'domcontentloaded' });
          await sees(page, words);
          await page.waitForTimeout(3500);
          await shot(sub);
          if (await page.getByText(/Not open to you yet|Ask a steward/i).count()) throw new Error(`${sub} is locked to him`);
          const over = await page.evaluate(() => Math.max(0, ...[...document.querySelectorAll('main p, main h1, main h2, main h3')].map((e) => e.getBoundingClientRect().right)) - window.innerWidth);
          if (over > 2) throw new Error(`${sub} runs ${Math.round(over)} pixels off the side of a phone`);
        });
      await step('he adds a project to the church board', async () => {
        await page.goto(at('projects'), { waitUntil: 'domcontentloaded' });
        await page.getByLabel('Project title').first().fill('Second camera');
        await page.getByRole('button', { name: /^add project$/i }).click();
        await until(() => sql(`SELECT count(*) FROM church_projects WHERE title = 'Second camera'`), '1');
        await shot('project');
      });
      await step('the AI part stays shut until the office opens that department, and then opens', async () => {
        await page.goto(at('infra-plan'), { waitUntil: 'domcontentloaded' });
        await sees(page, /Security cameras/);
        if (await page.getByText(/Sovereign compute rig/).count()) throw new Error('the AI part is on his screen already');
        sql(`INSERT INTO member_capabilities (instance_id, user_id, capability) SELECT m.instance_id, m.user_id, 'write:ai' FROM instance_members m JOIN auth.users u ON u.id = m.user_id WHERE u.email = 'cal.reed@practice.test'`);
        await page.reload({ waitUntil: 'domcontentloaded' });
        await sees(page, /Sovereign compute rig/);
        await shot('ai');
      });
      await step('and never sees the giving book or anybody\u2019s record', async () => {
        await page.goto(at('giving-book'), { waitUntil: 'domcontentloaded' });
        await sees(page, /Not open to you yet/i);
      });
    },
  },
  wall: {
    who: 'the church\u2019s wall, the technician who runs it from a phone, the office, and a plain member',
    walk: async (x) => {
      const { page, step, shot, device } = x;
      const desk = staff('1', 'wall.desk@practice.test', 'Vera Lane', 'colg', 'church', 'admin');
      const tech = staff('2', 'wall.tech@practice.test', 'Ned Hale', 'colg', 'church', 'member');
      sql(`INSERT INTO member_capabilities (instance_id, user_id, capability) SELECT id, '${tech}'::uuid, 'write:it' FROM instances WHERE slug = 'colg' UNION ALL SELECT id, '${desk}', 'see:church-staff' FROM instances WHERE slug = 'colg'`);
      const wall = await device(await x.wide());
      const on = (kind) => until(() => sql(`SELECT showing->>'kind' FROM church_walls`), kind);
      await step('the church computer becomes the wall in two taps, and shows the welcome screen', async () => {
        await intoChurch(wall, '/lovecorner/app/?view=church&sub=videowall', 'wall.desk@practice.test');
        await tap(wall, /^Make this computer the wall$/);
        await tap(wall, /^Start the wall$/);
        await wall.getByTestId('wall-screen').waitFor({ timeout: 15000 });
        await wall.waitForTimeout(1500);
        await wall.screenshot({ path: join(SHOTS, 'wall-welcome.png') });
      });
      await step('he can get out of the wall at that computer, and open it again', async () => {
        await wall.keyboard.press('Escape');
        if (!(await wall.getByRole('dialog').count())) await wall.keyboard.press('Escape'); // the first one only left full screen
        await wall.screenshot({ path: join(SHOTS, 'wall-leave.png') });
        await tap(wall, /^Go back to the church app$/);
        await wall.getByText('The computer that feeds the wall').click();
        await wall.getByRole('link', { name: /^Open the wall on this computer$/ }).click();
        await tap(wall, /^Start the wall$/);
        await wall.getByTestId('wall-screen').waitFor({ timeout: 15000 });
      });
      await step('from his phone he puts words on it, and the wall shows them', async () => {
        await intoChurch(page, '/lovecorner/app/?view=church&sub=videowall', 'wall.tech@practice.test');
        await sees(page, /The wall is connected/);
        await tap(page, /^Your words$/);
        await page.getByLabel('Big line').fill('Welcome to Watch Night');
        await page.getByLabel('The rest').fill('We are glad you are here');
        await tap(page, /^Use these words$/);
        await shot('wall-next');
        if ((await wall.getByText(/Watch Night/).count()) > 0) throw new Error('choosing it put it on the wall before he said so');
        await tap(page, /^Put it on the wall$/);
        await on('words');
        await sees(wall, /Welcome to Watch Night/);
        await wall.waitForTimeout(3000);
        await wall.screenshot({ path: join(SHOTS, 'wall-words.png') });
        await shot('wall-now');
      });
      await step('he counts down, puts up the Word and a picture of his own, and each is on the wall', async () => {
        await tap(page, /^Countdown$/);
        await page.getByLabel('Line above it').fill('Happy New Year in');
        await tap(page, /^Use this countdown$/);
        await tap(page, /^Put it on the wall$/);
        await sees(wall, /Happy New Year in/);
        await wall.screenshot({ path: join(SHOTS, 'wall-countdown.png') });
        await tap(page, /^The Word$/);
        await shot('wall-word');
        await tap(page, /^Flyers and pictures$/);
        await page.getByLabel('Pictures from this device').setInputFiles(join(SHOTS, 'wall-welcome.png'));
        await sees(page, /Next: wall-welcome/);
        await tap(page, /^Put it on the wall$/);
        await on('picture');
        await wall.locator('[data-testid=wall-screen] img').first().waitFor({ timeout: 15000 });
        await wall.waitForTimeout(1500);
        await wall.screenshot({ path: join(SHOTS, 'wall-picture.png') });
      });
      await step('he plans the next service ahead: his words on the first part, a second part that follows by itself', async () => {
        await tap(page, /^Plan ahead$/);
        await tap(page, /^Start a blank one$/);
        await page.getByTestId('plan-ahead').waitFor({ timeout: 15000 });
        await page.getByLabel('Name', { exact: true }).fill('Watch Night practice');
        await tap(page, /^Add a part$/);
        await page.getByLabel(/^Minutes/).last().fill('1');
        await tap(page, /^Your words$/);
        await page.getByLabel('Big line').fill('Praise Him');
        await tap(page, /^Use these words$/);
        await sees(page, /On the wall: /);
        await shot('plan-part');
        await until(() => sql(`SELECT name FROM church_wall_plans`), 'Watch Night practice');
      });
      await step('he presses Play and watches it before the day, and nothing goes on the wall', async () => {
        const was = sql(`SELECT showing->>'kind' FROM church_walls`);
        await tap(page, /^Play it and watch$/);
        await page.getByTestId('watch-stage').waitFor({ timeout: 10000 });
        await tap(page, /^60 times faster$/);
        await page.waitForTimeout(2500);
        await shot('plan-watch');
        if (sql(`SELECT showing->>'kind' FROM church_walls`) !== was) throw new Error('watching it changed the wall');
        await page.getByRole('region', { name: 'Watch it before the day' }).getByRole('button', { name: 'Close' }).click();
      });
      await step('he starts it, moves it along with one button, and the wall follows; with the internet gone the wall keeps what it has', async () => {
        await tap(page, /^Start it on the wall now$/);
        await page.getByRole('region', { name: 'The service on the wall' }).waitFor({ timeout: 15000 });
        await sees(page, /Now: Welcome \(1 of 2\)/);
        await shot('plan-running');
        await wall.waitForTimeout(4000);
        await wall.context().setOffline(true);
        await wall.waitForTimeout(5000);
        await wall.getByTestId('wall-screen').waitFor({ timeout: 5000 });
        await wall.screenshot({ path: join(SHOTS, 'wall-no-internet.png') });
        await wall.context().setOffline(false);
        await page.getByRole('region', { name: 'The service on the wall' }).getByRole('button', { name: /^Next: / }).click(); // the clock below it has one too (DR-2576)
        await sees(page, /\(2 of 2\)/);
        await tap(page, /^End the plan, leave this up$/);
      });
      await step('the wall is opened again after a restart, and has what was on it', async () => {
        await wall.reload({ waitUntil: 'domcontentloaded' });
        await tap(wall, /^Start the wall$/);
        await sees(wall, /Praise Him/); // the last part of the plan he ran
      });
      await step('a plain member is not shown the controls, and the database refuses them', async () => {
        const id = staff('3', 'plain@practice.test', 'Ira Moss', 'colg', 'church', 'member');
        const got = sql(`SELECT set_config('request.jwt.claims', '{"sub":"${id}","role":"authenticated"}', false); SELECT runs_the_wall((SELECT id FROM instances WHERE slug = 'colg'))`);
        if (!/f$/.test(String(got).trim())) throw new Error(`a plain member may run the wall: ${got}`);
        const plain = await device();
        await intoChurch(plain, '/lovecorner/app/?view=church&sub=videowall', 'plain@practice.test');
        await plain.waitForTimeout(3000);
        if (await plain.getByText(/Put it on the wall/).count()) throw new Error('a plain member is shown the controls');
      });
      await step('the office takes the computer off, and it shows nothing more', async () => {
        const theirs = await device();
        await intoChurch(theirs, '/lovecorner/app/?view=church&sub=videowall', 'wall.desk@practice.test');
        await theirs.getByText('The computer that feeds the wall').click();
        await tap(theirs, /^Take .* off the wall$/);
        await until(() => sql(`SELECT count(*) FROM church_wall_screens`), '0');
        await wall.getByTestId('wall-not-connected').waitFor({ timeout: 40000 });
      });
    },
  },
  teacher: {
    who: 'a class teacher at the church, a second teacher, and a plain member',
    walk: async (x) => {
      const { page, step, shot, device } = x;
      const cls = '/lovecorner/app/?view=church&sub=classes';
      const one = staff('e', 'teach@practice.test', 'Opal West', 'colg', 'church', 'member');
      const two = staff('f', 'other@practice.test', 'Neil Shaw', 'colg', 'church', 'member');
      staff('9', 'member@practice.test', 'Faye Dunn', 'colg', 'church', 'member');
      const make = (name, who, by) =>
        sql(`WITH c AS (INSERT INTO church_classes (instance_id, name, age_band, meets, created_by) VALUES ((SELECT id FROM instances WHERE slug = 'colg'), ${q(name)}, 'child', 'Sundays', '${who}') RETURNING id)
             INSERT INTO church_class_teachers (class_id, user_id, display_name) SELECT id, '${who}', ${q(by)} FROM c`);
      make('Lambs', one, 'Opal West');
      make('Rivers', two, 'Neil Shaw');
      await step('signs in and sees her own class only', async () => {
        await intoChurch(page, cls, 'teach@practice.test');
        await sees(page, /Lambs/);
        await page.waitForTimeout(2000);
        if (await page.getByText(/Rivers/).count()) throw new Error('she sees another teacher\u2019s class');
      });
      await step('adds a child by first name', async () => {
        if (!(await page.getByLabel(/The child.s first name/).count())) await tap(page, /add a child/i);
        await page.getByLabel(/The child.s first name/).fill('Zoe');
        await shot('adding');
        await tap(page, /^(add|save)/i);
        await until(() => sql(`SELECT count(*) FROM church_class_students WHERE first_name = 'Zoe'`), '1');
      });
      await step('marks the child here', async () => {
        await page.locator('button[aria-pressed]:visible', { hasText: 'Zoe' }).first().click({ timeout: 15000 });
        await until(() => sql(`SELECT (count(*) > 0)::text FROM church_class_marks m JOIN church_class_students s ON s.id = m.student_id WHERE s.first_name = 'Zoe'`), 'true');
        await shot('here');
      });
      for (const [who, mail] of [['the second teacher', 'other@practice.test'], ['a plain member', 'member@practice.test']])
        await step(`${who} never sees that child`, async () => {
          const theirs = await device();
          await intoChurch(theirs, cls, mail);
          await theirs.waitForTimeout(6000);
          if (await theirs.getByText(/Zoe|Lambs/).count()) throw new Error('a child\u2019s name is on their screen');
        });
    },
  },
  colleague: {
    who: 'a new colleague at TLC, and the office',
    walk: async (x) => {
      const { page, step, shot, device } = x;
      const office = staff('7', 'office.tlc@practice.test', 'Vera Hale', 'tlc', 'therapy-practice', 'owner');
      const made = sql(`BEGIN; SET LOCAL role authenticated; SET LOCAL request.jwt.claims = '{"sub":"${office}","role":"authenticated","email":"office.tlc@practice.test"}'; SELECT 'made ' || (tlc_onboarding_invite('kay.ross@practice.test') ->> 'token'); COMMIT`);
      const link = (made.match(/made (\S+)/) || [])[1];
      await step('opens the link the office sent and makes a profile', async () => {
        if (!link) throw new Error(`the office could not invite: ${made}`);
        await page.goto(`${BASE}/tlc/app/?tlc=1&onboard=${link}`, { waitUntil: 'domcontentloaded' });
        await sees(page, /You have been invited to onboard/i);
        await shot('invited');
        await fillProfile(page, { email: 'kay.ross@practice.test', name: 'Kay Ross', cell: '2175550197' });
        await until(() => sql(`SELECT count(*) FROM tlc_onboarding_packets WHERE applicant_email = 'kay.ross@practice.test'`), '1');
        await page.waitForTimeout(2500);
        await shot('packet');
      });
      await step('somebody else cannot open that link', async () => {
        const other = await device();
        await other.goto(`${BASE}/tlc/app/?tlc=1&onboard=${link}`, { waitUntil: 'domcontentloaded' });
        await other.waitForTimeout(1500);
        await fillProfile(other, { email: 'pat.low@practice.test', name: 'Pat Low', cell: '2175550198' });
        await other.waitForTimeout(5000);
        const n = sql(`SELECT count(*) FROM tlc_onboarding_packets p JOIN auth.users u ON u.id = p.applicant_user_id WHERE u.email = 'pat.low@practice.test'`);
        if (n !== '0') throw new Error('a stranger got the packet');
      });
    },
  },
  counseling: {
    who: 'somebody who signs up at TLC Therapy Solutions',
    walk: async (x) => {
      const { page, step, shot } = x;
      await step('makes a profile in the TLC app and is greeted by name', async () => {
        await page.goto(`${BASE}/tlc/app/`, { waitUntil: 'domcontentloaded' });
        await page.getByText(/^\s*sign in\s*$/i).locator('visible=true').first().click();
        await tap(page, /new here\? create a profile/i);
        await fillProfile(page, { email: 'dana.frost@practice.test', name: 'Dana Frost', cell: '2175550191' });
        await sees(page, /Good (morning|afternoon|evening), Dana Frost/);
        await shot('home');
      });
      await step('is given no seat with the practice and sees no staff page', async () => {
        await page.waitForTimeout(3000);
        const seats = sql(`SELECT count(*) FROM instance_members m JOIN auth.users u ON u.id = m.user_id JOIN instances i ON i.id = m.instance_id WHERE u.email = 'dana.frost@practice.test' AND i.instance_type = 'therapy-practice'`);
        if (seats !== '0') throw new Error('she has a seat with the practice');
        if (await page.getByText(/office queue|new colleague packets|who has access/i).count()) throw new Error('a staff page is on her screen');
      });
    },
  },
  family: {
    who: 'somebody invited into a family at PoeTech, and the parent who invited them',
    walk: async (x) => {
      const { page, step, shot, device } = x;
      const link = ['practice', 'family', 'link'].join('-'); // made up, and only ever in the practice copy
      const theirs = `claim_token = ${q(link)}`;
      const parent = staff('8', 'parent@practice.test', 'Ruth Lane', 'lane-family', 'family', 'owner');
      sql(`INSERT INTO instance_invites (instance_id, email, role, invited_by, claim_token) VALUES ((SELECT id FROM instances WHERE slug = 'lane-family'), 'joel.lane@practice.test', 'member', '${parent}', ${q(link)})`);
      const seat = () => sql(`SELECT coalesce(max(m.display_name || ' ' || m.role), 'none') FROM instance_members m JOIN auth.users u ON u.id = m.user_id JOIN instances i ON i.id = m.instance_id WHERE u.email = 'joel.lane@practice.test' AND i.slug = 'lane-family'`);
      await step('opens the link the parent sent and makes a profile', async () => {
        await page.goto(`${BASE}/?join=${link}`, { waitUntil: 'domcontentloaded' });
        await sees(page, /You have a family invite/i);
        await shot('invited');
        await page.waitForTimeout(1500);
        await shot('door');
        await fillProfile(page, { email: 'joel.lane@practice.test', name: 'Joel Lane', cell: '2175550195' });
      });
      await step('claims it without opening the link again', async () => {
        await tap(page, /^claim my invite$/i);
        await until(() => sql(`SELECT claimed_email FROM instance_invites WHERE ${theirs}`), 'joel.lane@practice.test');
        if (seat() !== 'none') throw new Error('in before the parent said yes');
        await shot('claimed');
      });
      await step('the parent is told, opens it from the bell and approves', async () => {
        const hers = await device();
        await hers.goto(`${BASE}/?login=1`, { waitUntil: 'domcontentloaded' });
        await tap(hers, /already have a profile\? sign in/i);
        await tap(hers, /use email instead/i);
        await hers.locator('input[type=email]:visible').first().fill('parent@practice.test');
        await hers.locator('input[type=password]:visible').first().fill(PIN);
        await hers.locator('button[type=submit]:visible').first().click();
        await hers.waitForTimeout(4000);
        await hers.goto(`${BASE}/poetech-app/`, { waitUntil: 'domcontentloaded' });
        await hers.waitForFunction(() => [...(window.__ptArrivals?.items || []), ...(window.__ptArrivals?.waiting || [])].some((i) => i.kind === 'claim-new'), null, { timeout: 30000 });
        await hers.goto(`${BASE}/poetech-app/?view=admin&open=invites`, { waitUntil: 'domcontentloaded' });
        await tap(hers, /don.t show again/i);
        await tap(hers, /get started/i);
        await hers.waitForTimeout(1500);
        await hers.screenshot({ path: join(SHOTS, 'family-parent.png') });
        await hers.getByRole('button', { name: /^approve$/i }).locator('visible=true').first().click({ timeout: 20000 });
        await until(seat, 'Joel Lane member');
      });
    },
  },
  owner: {
    who: 'an owner with an account',
    walk: async (x) => {
      const { page, step, shot } = x;
      const t = home('20 Practice Lane', 'Eve Marsh', { email: 'eve.marsh@practice.test', phone: '2175550147' });
      await signIn(x, 'owner@practice.test', /I own properties/i, '"I Own Properties"');
      await step('sees who is in the app and who is not', async () => {
        await page.locator('select:visible').filter({ hasText: 'Every property' }).first().selectOption({ label: 'Every property' });
        await page.getByText('Tenants in the app').locator('visible=true').first().click({ timeout: 15000 });
        await sees(page, /Eve Marsh/);
        await shot('who-is-in');
      });
      await step('corrects a tenant\u2019s contact information', async () => {
        await page.locator('select:visible').filter({ hasText: '20 Practice Lane' }).first().selectOption({ label: '20 Practice Lane' });
        await tab(page, 'People');
        await tap(page, /^edit contact information$/i);
        await page.getByTestId('who-phone').fill('217-555-0148');
        await page.getByTestId('who-otherEmail').fill('eve.other@practice.test');
        await page.getByTestId('who-save').click();
        await until(() => sql(`SELECT right(regexp_replace(tenant_phone, '[^0-9]', '', 'g'), 10) FROM rental_tenancies WHERE id = '${t}'`), '2175550148');
        await until(() => sql(`SELECT details ->> 'otherEmail' FROM tenancy_details WHERE tenancy_id = '${t}'`), 'eve.other@practice.test');
      });
      await step('reads the first number and the latest, and puts the first one back', async () => {
        await page.getByText('Everything we have been told, first to latest').first().click(); // the tenant's own; people on the door have theirs
        const cell = page.getByTestId('story-cell');
        await cell.getByText(/Latest: .*0148/).waitFor({ timeout: 15000 });
        await cell.getByText(/First: .*0147/).waitFor();
        await shot('first-to-latest');
        await cell.getByRole('button', { name: /put this one back/i }).click();
        await until(() => sql(`SELECT right(regexp_replace(tenant_phone, '[^0-9]', '', 'g'), 10) FROM rental_tenancies WHERE id = '${t}'`), '2175550147');
        await until(() => sql(`SELECT count(*) FROM tenancy_details_changes WHERE tenancy_id = '${t}' AND changes ? 'cell'`), '3');
      });
      await step('reads the first and the latest of a worker the same way', async () => {
        sql(`INSERT INTO property_access_invites (id, instance_id, tenancy_id, email, role_label, display_name, invited_by, capabilities) VALUES ('00000000-0000-4000-a000-00000000e518', (SELECT id FROM instances WHERE slug = 'poe-properties'), '${t}', 'paul.dean@practice.test', 'field_worker', 'Paul Dean', '${OWNER}', '{}');
             UPDATE property_access_invites SET display_name = 'Paul Deane' WHERE id = '00000000-0000-4000-a000-00000000e518'`);
        await page.reload();
        await page.locator('select:visible').filter({ hasText: '20 Practice Lane' }).first().selectOption({ label: '20 Practice Lane' });
        await tab(page, 'People');
        const paul = page.getByTestId('door-person').filter({ hasText: 'Paul Deane' });
        await paul.getByText('Everything we have been told, first to latest').click();
        await paul.getByText(/Latest: Paul Deane/).waitFor({ timeout: 15000 });
        await paul.getByText(/First: Paul Dean$/).or(paul.getByText(/First: Paul Dean/)).first().waitFor();
        await shot('worker-first-to-latest');
      });
    },
  },
};

/** A new practice copy. The names are fixed here, so it can never be pointed at another database. */
function fresh() {
  const run = (text) => execFileSync('psql', ['-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qAt', '-c', text], { encoding: 'utf8' });
  run(`DROP DATABASE IF EXISTS ${DB} WITH (FORCE)`);
  run(`CREATE DATABASE ${DB} TEMPLATE ${FROM}`);
}
/** Each fix, taken away: the walk must stop, or it proves nothing. */
const BREAKS = {
  'let-in': `CREATE OR REPLACE FUNCTION public.come_home(p_user uuid, p_mine text[]) RETURNS integer LANGUAGE sql AS 'SELECT 0'`,
};

const PHONE = { viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, timezoneId: 'America/Chicago' }; // a phone, as they hold it
async function main() {
  const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright-core');
  fresh();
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
      const ctx = await browser.newContext(PHONE);
      const device = async (on = null) => {
        const c = on || (await browser.newContext(PHONE));
        await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
        // While the church is really live (Wednesday 1 PM) its small player stands over the page; it is put away, as a person would (DR-2529).
        await c.addInitScript(() => sessionStorage.setItem('poe.liveWorshipBar.collapsedSession', '1'));
        return c.newPage();
      };
      const wide = () => browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 }); // the church's LED wall
      const page = await device(ctx);
      const noise = [];
      page.on('pageerror', (e) => noise.push(`${e.message} ${String(e.stack).split('\n').slice(1, 5).join(' ')}`));
      page.on('response', (r) => r.status() >= 400 && r.url().includes('/sb/rest/') && noise.push(`${r.status()} ${r.url().split('/v1/')[1]}`));
      const shot = (n) => page.screenshot({ path: join(SHOTS, `${key}-${n}.png`), fullPage: true });
      let at = '';
      const step = async (words, go) => {
        at = words;
        await go();
        console.log(`  ok  ${words}`);
      };
      try {
        await person.walk({ page, step, shot, device, wide });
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
        for (const c of browser.contexts()) for (const [n, p] of c.pages().entries()) if (p !== page) await p.screenshot({ path: join(SHOTS, `${key}-stopped-${browser.contexts().indexOf(c)}-${n}.png`) }).catch(() => {});
        await shot('stopped').catch(() => {});
      }
      await ctx.close();
    }
  } finally {
    await browser?.close();
    server.close();
    rest.kill();
  }
  console.log(failed.length ? `\npractice-people: ${failed.length} stopped\n  ${failed.join('\n  ')}` : '\npractice-people: everyone got through');
  process.exit(failed.length ? 1 : 0);
}
if (process.argv[1] === import.meta.filename) main();
