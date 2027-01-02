// =============================================================================
// /api/academy-reset-password — the Academy mails its own password link (DR-2709)
// =============================================================================
// POST {email}. Only an Academy student is mailed, once in two minutes, and the answer is the same whether or
// not the address is known. The link opens /academy/reset with a one-time token made by the sign-in server;
// nothing about the other PoeTech doors or their mail settings changes.
import { database } from './academy-checkout.js';
import { AGAIN_SECONDS } from './academy-verify-email.js';
import { sendMail } from '../_lib/smtp.js';
import { CONTACT_EMAIL } from '../../src/modules/academy/catalog.js';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function onRequestPost({ request, env = {}, send = sendMail }) {
  if (!env.SUPABASE_SERVICE_KEY || !env.SUPABASE_URL) return json({ error: 'not-open' }, 503);
  const from = String(env.ACADEMY_MAIL_ADDRESS || '').trim();
  const pass = String(env.ACADEMY_MAIL_APP_PASSWORD || '').replace(/\s/g, '');
  if (!from || !pass) return json({ error: 'mail-off' }, 503);
  const email = String((await request.json().catch(() => null))?.email || '')
    .trim()
    .toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 256) return json({ error: 'bad-email' }, 400);
  const db = database(env);
  const done = json({ ok: true });
  try {
    let made;
    try {
      made = await db('/auth/v1/admin/generate_link', { method: 'POST', body: JSON.stringify({ type: 'recovery', email }) });
    } catch (e) {
      // No such sign-in: said exactly as a sent link is. Anything else is a real fault and is reported as one.
      if (/database-(400|404|422)/.test(e?.message)) return done;
      throw e;
    }
    const id = made?.id || made?.user?.id;
    const token = made?.hashed_token || made?.properties?.hashed_token;
    if (!id || !token) return json({ error: 'unavailable' }, 502);
    const [row] = (await db(`/rest/v1/academy_customers?user_id=eq.${encodeURIComponent(id)}&select=user_id`)) || [];
    if (!row) return done;
    // Its own timer, kept where the person cannot write it, so a reset never delays the confirmation link.
    const last = (made.app_metadata || made.user?.app_metadata)?.academy_reset_at;
    if (last && Date.now() - Date.parse(last) < AGAIN_SECONDS * 1000) return done;
    await db(`/auth/v1/admin/users/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ app_metadata: { academy_reset_at: new Date().toISOString() } }),
    });
    const text = [
      'Open this link to choose a new password for Poe Properties Academy:',
      '',
      `${new URL(request.url).origin}/academy/reset?token_hash=${encodeURIComponent(token)}`,
      '',
      'It works once and for a short time. If you did not ask for it, you can ignore this message.',
      '',
      `Questions: ${CONTACT_EMAIL}`,
      '',
      'Poe Properties Academy',
    ].join('\n');
    await send({ user: from, pass, to: email, subject: 'Reset your Poe Properties Academy password', text });
    return done;
  } catch (e) {
    console.warn(`academy reset mail failed: ${e?.message}`);
    return json({ error: 'unavailable' }, 502);
  }
}
