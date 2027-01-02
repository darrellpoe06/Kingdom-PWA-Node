// =============================================================================
// /api/my-account — one account, opened by an email or by a cell phone (DR-2377)
// =============================================================================
// Darrell 2026-12-25: "I have an email address and a cell phone, and I have to have 2
// separate accounts... all of our data to be able to be in one user account."
//
// The sign-in service holds one password per account, so the phone and its PIN are
// kept beside it (migration 0393) and checked here. Four things, each its own word:
//   phone-sign-in  { phone, pin }       number and PIN -> a session on that account
//   sign-in        { who, secret }      a phone with the password, or an email with the PIN
//   here           {}                   signed in: this account is open on this Wi-Fi
//   add-phone      { phone, pin }       signed in: this phone opens my account too
//   add-email      { email, password }  signed in: this email opens my account too
//   been-here      { who, secret }      signed in: the account this already opens and mine become one; it adds nothing
//   come-home      {}                   a device still on an account that was joined
//                                       into another moves to the one that was kept
// The service key never leaves this function, and no PIN or password is logged,
// echoed or stored here. The session is minted as /api/device-link does (DR-0658):
// a one-time token, no mail sent.
import { normalizePhone } from '../../src/lib/phone-number.js';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
const asStr = (v) => (typeof v === 'string' ? v.trim() : '');
const LIMIT_MS = 12000;

async function sha256(text) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function server(env) {
  const url = asStr(env && env.SUPABASE_URL).replace(/\/+$/, '');
  const key = asStr(env && env.SUPABASE_SERVICE_KEY);
  if (!url || !key) return null;
  const headers = { apikey: key, Authorization: `Bearer ${key}`, 'content-type': 'application/json' };
  const ask = async (path, init = {}) => {
    const res = await fetch(`${url}${path}`, { headers, signal: AbortSignal.timeout(LIMIT_MS), ...init });
    return { ok: res.ok, status: res.status, body: await res.json().catch(() => null) };
  };
  return {
    rpc: (name, args) => ask(`/rest/v1/rpc/${name}`, { method: 'POST', body: JSON.stringify(args) }),
    whoIs: async (token) => {
      if (!token) return null;
      const r = await ask('/auth/v1/user', { headers: { apikey: key, Authorization: `Bearer ${token}` } });
      return r.ok && r.body && r.body.id ? r.body.id : null;
    },
    keptFor: async (userId) => {
      const r = await ask(`/rest/v1/account_joins?retired=eq.${encodeURIComponent(userId)}&undone_at=is.null&select=kept`);
      return r.ok && Array.isArray(r.body) && r.body[0] ? r.body[0].kept : null;
    },
    session: async (userId) => {
      const u = await ask(`/auth/v1/admin/users/${encodeURIComponent(userId)}`);
      const email = asStr(u.body && (u.body.email || (u.body.user && u.body.user.email)));
      if (!u.ok || !email) return null;
      const g = await ask('/auth/v1/admin/generate_link', { method: 'POST', body: JSON.stringify({ type: 'magiclink', email }) });
      const hash = asStr(g.body && (g.body.hashed_token || (g.body.properties && g.body.properties.hashed_token)));
      if (!g.ok || !hash) return null;
      const s = await ask('/auth/v1/verify', {
        method: 'POST',
        headers: { apikey: key, 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'magiclink', token_hash: hash }),
      });
      return s.ok && s.body && s.body.access_token && s.body.refresh_token ? { access_token: s.body.access_token, refresh_token: s.body.refresh_token } : null;
    },
    ready: async () => {
      const r = await ask('/rest/v1/rpc/phone_sign_in_check', { method: 'POST', body: JSON.stringify({ p_phone: '', p_pin: '', p_from: '' }) });
      return r.ok && !!r.body && r.body.reason === 'bad-input';
    },
  };
}

/** Is it switched on? Yes or no only, for the live check after a deploy. */
export async function onRequestGet({ env }) {
  const s = server(env);
  let ready = false;
  try {
    ready = !!s && (await s.ready());
  } catch {
    /* not ready */
  }
  return json({ ok: true, ready });
}

const STATUS = { 'no-match': 401, wait: 429, 'bad-input': 400 };

export async function onRequestPost({ request, env }) {
  const s = server(env);
  if (!s) return json({ error: 'not-configured' }, 503);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad-json' }, 400);
  }
  const what = asStr(body && body.do);
  const from = await sha256(`from:${request.headers.get('cf-connecting-ip') || ''}`);
  const refuse = (reason) => json({ error: reason || 'unreachable' }, STATUS[reason] || (reason ? 409 : 502));
  try {
    if (what === 'phone-sign-in') {
      const r = await s.rpc('phone_sign_in_check', { p_phone: normalizePhone(body.phone), p_pin: asStr(body.pin), p_from: from });
      if (!r.ok || !r.body) return refuse();
      if (!r.body.user_id) return refuse(r.body.reason);
      const session = await s.session(r.body.user_id);
      return session ? json(session) : refuse();
    }
    // Both ways (Darrell 2026-12-25). Asked only after the way that always worked said no.
    if (what === 'sign-in') {
      const who = asStr(body.who);
      const r = await s.rpc('either_way_sign_in_check', {
        p_who: who.includes('@') ? who : normalizePhone(who),
        p_secret: typeof body.secret === 'string' ? body.secret : '',
        p_from: from,
      });
      if (!r.ok || !r.body) return refuse();
      if (!r.body.user_id) return refuse(r.body.reason);
      const session = await s.session(r.body.user_id);
      return session ? json(session) : refuse();
    }

    // Everything below is done to the account you are in, so you must be in it.
    const me = await s.whoIs(asStr(request.headers.get('authorization')).replace(/^Bearer\s+/i, ''));
    if (!me) return json({ error: 'sign-in-required' }, 401);

    if (what === 'here') {
      const r = await s.rpc('account_here', { p_user: me, p_from: from });
      return r.ok ? json({ noted: true }) : refuse();
    }
    if (what === 'come-home') {
      const kept = await s.keptFor(me);
      if (!kept) return json({ home: true });
      const session = await s.session(kept);
      return session ? json(session) : refuse();
    }
    if (what === 'been-here') {
      const who = asStr(body.who);
      const r = await s.rpc('account_been_here', {
        p_user: me,
        p_who: who.includes('@') ? who : normalizePhone(who),
        p_secret: typeof body.secret === 'string' ? body.secret : '',
        p_from: from,
      });
      if (!r.ok || !r.body) return refuse();
      return r.body.joined ? json({ joined: true }) : refuse(r.body.reason);
    }
    if (what === 'add-phone' || what === 'add-email') {
      const r =
        what === 'add-phone'
          ? await s.rpc('account_add_phone', { p_user: me, p_phone: normalizePhone(body.phone), p_pin: asStr(body.pin), p_from: from })
          : await s.rpc('account_add_email', {
              p_user: me,
              p_email: asStr(body.email),
              p_password: typeof body.password === 'string' ? body.password : '',
              p_from: from,
            });
      if (!r.ok || !r.body) return refuse();
      if (r.body.added || r.body.joined) return json({ added: true, joined: !!r.body.joined });
      return refuse(r.body.reason);
    }
    return json({ error: 'unknown' }, 400);
  } catch {
    return refuse();
  }
}
