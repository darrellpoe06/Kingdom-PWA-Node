// =============================================================================
// /api/academy-verify-email — the Academy's own proof that a student's address is theirs
// =============================================================================
// The Academy alone asks for this, before a first purchase. Sign-in for every other door is untouched.
//   POST {}        signed in: mail a link to the signed-in address (one every two minutes)
//   POST {token}   the link's own proof: record that address on the student's profile
// The link is signed by this server, lasts 48 hours, and counts only while the address is still theirs.
import { database } from './academy-checkout.js';
import { sendMail } from '../_lib/smtp.js';

export const LINK_HOURS = 48;
export const AGAIN_SECONDS = 120;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const low = (v) =>
  String(v || '')
    .trim()
    .toLowerCase();

const enc = new TextEncoder();
const toText = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const fromText = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
async function sign(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(`academy-verify:${secret}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

export async function makeToken(secret, { userId, email }, now = Date.now()) {
  const body = toText(enc.encode(JSON.stringify({ u: userId, e: email, x: now + LINK_HOURS * 3600000 })));
  return `${body}.${toText(await sign(secret, body))}`;
}

/** The claims of a true, unexpired link; otherwise null. */
export async function readToken(secret, token, now = Date.now()) {
  const [body, mark, extra] = String(token || '').split('.');
  if (!body || !mark || extra !== undefined) return null;
  try {
    const want = await sign(secret, body);
    const got = fromText(mark);
    if (got.length !== want.length) return null;
    let differs = 0;
    for (let i = 0; i < want.length; i += 1) differs |= got[i] ^ want[i];
    if (differs) return null;
    const claims = JSON.parse(new TextDecoder().decode(fromText(body)));
    return claims.x > now && UUID.test(claims.u) && claims.e ? claims : null;
  } catch {
    return null;
  }
}

export async function onRequestPost({ request, env = {}, send = sendMail }) {
  const secret = String(env.SUPABASE_SERVICE_KEY || '').trim();
  if (!secret || !env.SUPABASE_URL) return json({ error: 'not-open' }, 503);
  const asked = await request.json().catch(() => null);
  const db = database(env);
  const profile = (id) => `/rest/v1/academy_customers?user_id=eq.${encodeURIComponent(id)}`;
  const write = (id, patch) => db(profile(id), { method: 'PATCH', body: JSON.stringify(patch) });
  try {
    if (asked?.token) {
      const claims = await readToken(secret, asked.token);
      if (!claims) return json({ error: 'bad-link' }, 400);
      const user = await db(`/auth/v1/admin/users/${claims.u}`);
      if (low(user?.email) !== claims.e) return json({ error: 'bad-link' }, 400);
      await write(claims.u, { verified_email: claims.e });
      return json({ ok: true });
    }
    const token = String(request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    if (!token) return json({ error: 'sign-in-required' }, 401);
    let user;
    try {
      user = await db('/auth/v1/user', { token });
    } catch {
      return json({ error: 'sign-in-required' }, 401);
    }
    if (!user?.id || !user.email) return json({ error: 'sign-in-required' }, 401);
    const [row] = (await db(`${profile(user.id)}&select=verified_email,verify_sent_at`)) || [];
    if (!row) return json({ error: 'register-first' }, 409);
    if (low(row.verified_email) === low(user.email)) return json({ ok: true, already: true });
    if (row.verify_sent_at && Date.now() - Date.parse(row.verify_sent_at) < AGAIN_SECONDS * 1000) return json({ error: 'wait' }, 429);
    const from = String(env.ACADEMY_MAIL_ADDRESS || '').trim();
    const pass = String(env.ACADEMY_MAIL_APP_PASSWORD || '').replace(/\s/g, '');
    if (!from || !pass) return json({ error: 'mail-off' }, 503);
    await write(user.id, { verify_sent_at: new Date().toISOString() });
    const link = `${new URL(request.url).origin}/academy/account?verify=${await makeToken(secret, { userId: user.id, email: low(user.email) })}`;
    const text = [
      'Open this link to confirm your email address for Poe Properties Academy:',
      '',
      link,
      '',
      `It works for ${LINK_HOURS} hours. If you did not ask for it, you can ignore this message.`,
      '',
      'Poe Properties Academy',
    ].join('\n');
    try {
      await send({ user: from, pass, to: user.email, subject: 'Confirm your email for Poe Properties Academy', text });
    } catch (e) {
      console.warn(`academy verify mail failed: ${e?.message}`);
      return json({ error: 'mail-failed' }, 502);
    }
    return json({ ok: true });
  } catch {
    return json({ error: 'unavailable' }, 502);
  }
}
