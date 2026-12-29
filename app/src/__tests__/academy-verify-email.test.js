// @vitest-environment node
// The Academy's own proof that a student's address is theirs. Sign-in for every other door is untouched.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { makeToken, readToken, onRequestPost, LINK_HOURS } from '../../functions/api/academy-verify-email.js';

const env = { SUPABASE_URL: 'https://db.test', SUPABASE_SERVICE_KEY: 'service', ACADEMY_MAIL_ADDRESS: 'a@x.test', ACADEMY_MAIL_APP_PASSWORD: 'p' };
const ID = '11111111-2222-3333-4444-555555555555';
const calls = [];
const sent = [];
function world({ row = { verified_email: null, verify_sent_at: null }, email = 'Student@x.test', signedIn = true } = {}) {
  calls.length = 0;
  sent.length = 0;
  vi.stubGlobal('fetch', async (url, init = {}) => {
    calls.push({ url, method: init.method || 'GET', body: init.body ? JSON.parse(init.body) : null });
    const answer = (data, ok = true) => ({ ok, status: ok ? 200 : 401, json: async () => data });
    if (url.endsWith('/auth/v1/user')) return answer({ id: ID, email }, signedIn);
    if (url.includes('/auth/v1/admin/users/')) return answer({ id: ID, email });
    if (url.includes('academy_customers')) return answer(row ? [row] : []);
    return answer(null);
  });
}
afterEach(() => vi.unstubAllGlobals());
const post = (body, { auth = 'Bearer user', e = env, send = async (m) => sent.push(m) } = {}) =>
  onRequestPost({
    env: e,
    send,
    request: new Request('https://poetech.test/api/academy-verify-email', {
      method: 'POST',
      headers: auth ? { authorization: auth } : {},
      body: JSON.stringify(body),
    }),
  });
const patches = () => calls.filter((c) => c.method === 'PATCH').map((c) => c.body);

describe('the link', () => {
  it('names the person and the address, and cannot be altered or outlive its time', async () => {
    const t = await makeToken('secret', { userId: ID, email: 's@x.test' }, 0);
    expect(await readToken('secret', t, 1)).toMatchObject({ u: ID, e: 's@x.test' });
    expect(await readToken('other', t, 1)).toBeNull();
    const [body, sig] = t.split('.');
    expect(await readToken('secret', `${body}x.${sig}`, 1)).toBeNull();
    expect(await readToken('secret', t, LINK_HOURS * 3600000 + 1)).toBeNull();
    expect(await readToken('secret', 'junk', 1)).toBeNull();
  });
});

describe('sending', () => {
  it('mails the signed-in student their own address, with a link on this site', async () => {
    world();
    const r = await post({});
    expect(await r.json()).toEqual({ ok: true });
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe('Student@x.test');
    expect(sent[0].text).toMatch(/https:\/\/poetech\.test\/academy\/account\?verify=[\w.-]+/);
    expect(patches()[0]).toHaveProperty('verify_sent_at');
  });
  it('refuses a stranger, someone with no student profile, and a second message at once', async () => {
    world({ signedIn: false });
    expect((await post({})).status).toBe(401);
    world({ row: null });
    expect((await post({})).status).toBe(409);
    world({ row: { verified_email: null, verify_sent_at: new Date().toISOString() } });
    expect((await post({})).status).toBe(429);
    expect(sent).toHaveLength(0);
  });
  it('sends nothing to a proved address, and says so when mail is not set up or fails', async () => {
    world({ row: { verified_email: 'student@x.test' } });
    expect(await (await post({})).json()).toEqual({ ok: true, already: true });
    world();
    expect((await post({}, { e: { ...env, ACADEMY_MAIL_APP_PASSWORD: '' } })).status).toBe(503);
    world();
    const r = await post({}, { send: async () => Promise.reject(new Error('down')) });
    expect(r.status).toBe(502);
  });
});

describe('confirming', () => {
  it('records the address only for a true link whose address still stands', async () => {
    world();
    const token = await makeToken('service', { userId: ID, email: 'student@x.test' });
    expect(await (await post({ token }, { auth: null })).json()).toEqual({ ok: true });
    expect(patches()).toEqual([{ verified_email: 'student@x.test' }]);
    world({ email: 'changed@x.test' });
    expect((await post({ token }, { auth: null })).status).toBe(400);
    expect(patches()).toEqual([]);
    world();
    expect((await post({ token: `${token}x` }, { auth: null })).status).toBe(400);
    expect(patches()).toEqual([]);
  });
});
