import { describe, expect, it, vi } from 'vitest';
import * as A from '../modules/academy/account.js';
import { OPEN_PAGES, PAGES } from '../modules/academy/routes.js';

const origin = 'https://poetech.us';
const good = { name: 'Ada Student', email: 'ada@example.org', password: 'long enough', marketing: false };
const fake = ({ session = {}, error = null, row = null } = {}) => {
  const q = { eq: () => q, select: () => q, maybeSingle: async () => ({ data: row, error: null }), then: (f) => f({ data: [{ user_id: 'u' }] }) };
  return {
    auth: {
      signUp: vi.fn(async () => ({ data: { session }, error })),
      signInWithPassword: vi.fn(async () => ({ data: {}, error })),
      resetPasswordForEmail: vi.fn(async () => ({ data: {}, error })),
      updateUser: vi.fn(async () => ({ data: {}, error })),
    },
    rpc: vi.fn(async () => ({ data: 'u', error: null })),
    from: vi.fn(() => ({ select: () => q, update: () => q })),
  };
};

describe('registration is closed until launch', () => {
  it('lets only a steward register', () => {
    expect(A.REGISTRATION_OPEN).toBe(false);
    expect(A.mayRegister(null)).toBe(false);
    expect(A.mayRegister({ user: { email: 'ada@example.org' } })).toBe(false);
    expect(A.mayRegister({ user: { email: 'darrellpoe06@gmail.com' } })).toBe(true);
  });
  it('opens only the sign-in, reset and account pages to others', () => {
    expect(OPEN_PAGES).toEqual(['login', 'reset', 'account', 'dashboard', 'lesson', 'verify']);
    for (const p of [...OPEN_PAGES, 'register']) expect(PAGES).toContain(p);
  });
});

describe('register', () => {
  it('flags the sign-up as Academy and makes the student row', async () => {
    const c = fake();
    expect((await A.register(c, good, { origin })).ok).toBe(true);
    const sent = c.auth.signUp.mock.calls[0][0].options;
    expect(sent.data.signup).toBe('academy');
    expect(sent.emailRedirectTo).toBe(`${origin}/academy/account`);
    expect(c.rpc).toHaveBeenCalledWith('academy_register', { p_full_name: 'Ada Student', p_marketing: false });
  });
  it('sends the confirmation link with the student’s own sign-in, and stands even if the mail does not', async () => {
    const c = fake();
    c.auth.getSession = async () => ({ data: { session: { access_token: 'tok' } } });
    let asked;
    const r = await A.register(c, good, { origin, fetchImpl: async (url, init) => ((asked = [url, init]), { ok: true, json: async () => ({ ok: true }) }) });
    expect(asked[0]).toBe('/api/academy-verify-email');
    expect(asked[1].headers.authorization).toBe('Bearer tok');
    expect(r.message).toMatch(/Check your email/);
    const failed = await A.register(c, good, { origin, fetchImpl: async () => Promise.reject(new Error('down')) });
    expect(failed).toEqual({ ok: true, message: 'Your account is ready.' });
  });
  it('waits for the email when the server asks for confirmation', async () => {
    const c = fake({ session: null });
    expect((await A.register(c, good, { origin })).confirm).toBe(true);
    expect(c.rpc).not.toHaveBeenCalled();
  });
  it.each([{ name: '' }, { email: 'nope' }, { password: 'short' }])('refuses %o before calling the server', async (bad) => {
    const c = fake();
    expect((await A.register(c, { ...good, ...bad }, { origin })).ok).toBe(false);
    expect(c.auth.signUp).not.toHaveBeenCalled();
  });
  it('passes on the server’s refusal', async () => {
    const c = fake({ error: { message: 'User already registered' } });
    expect(await A.register(c, good, { origin })).toEqual({ ok: false, message: 'User already registered' });
  });
});

describe('passwords and silence', () => {
  it('gives up on a server that never answers', async () => {
    const c = fake();
    c.auth.signInWithPassword = () => new Promise(() => {});
    expect((await A.signIn(c, { email: good.email, password: 'x' }, { ms: 5 })).message).toMatch(/did not answer/);
  });
  it('asks the Academy’s own server for the reset link and does not say whether the address is known', async () => {
    const asked = [];
    const fetchImpl = async (url, init) => {
      asked.push([url, JSON.parse(init.body)]);
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    };
    const r = await A.requestReset(good.email, { fetchImpl });
    expect(asked).toEqual([['/api/academy-reset-password', { email: good.email }]]);
    expect(r.message).toMatch(/^If that address has an Academy account/);
    const off = async () => new Response(JSON.stringify({ error: 'mail-off' }), { status: 503 });
    expect((await A.requestReset(good.email, { fetchImpl: off })).message).toMatch(/not set up yet/);
  });
  it('opens the reset link only when the new password is good, and once', async () => {
    const c = fake();
    c.auth.verifyOtp = vi.fn(async () => ({ data: {}, error: null }));
    expect((await A.resetWithToken(c, 'tok', 'short', 'short')).ok).toBe(false);
    expect(c.auth.verifyOtp).not.toHaveBeenCalled();
    expect((await A.resetWithToken(c, 'tok', 'long enough', 'long enough')).ok).toBe(true);
    expect(c.auth.verifyOtp).toHaveBeenCalledWith({ type: 'recovery', token_hash: 'tok' });
    c.auth.verifyOtp = vi.fn(async () => ({ data: null, error: { message: 'expired' } }));
    expect((await A.resetWithToken(c, 'tok', 'long enough', 'long enough')).message).toMatch(/old or already used/);
  });
  it('needs the new password twice', async () => {
    const c = fake();
    expect((await A.setPassword(c, 'long enough', 'long enougH')).ok).toBe(false);
    expect((await A.setPassword(c, 'long enough', 'long enough')).ok).toBe(true);
  });
});

describe('the profile', () => {
  it('makes no row for a sign-in that did not come from the Academy', async () => {
    const c = fake();
    expect(await A.loadProfile(c, { id: 'u', user_metadata: {} })).toEqual({ ok: true, profile: null });
    expect(c.rpc).not.toHaveBeenCalled();
  });
  it('finishes registration for one that did', async () => {
    const c = fake();
    await A.loadProfile(c, { id: 'u', user_metadata: { signup: 'academy', name: 'Ada' } });
    expect(c.rpc).toHaveBeenCalledWith('academy_register', { p_full_name: 'Ada', p_marketing: false });
  });
});

describe('an existing sign-in becomes a student', () => {
  it('registers with a name through the database’s own function', async () => {
    const calls = [];
    const client = { rpc: async (...a) => (calls.push(a), { data: 'u', error: null }) };
    const { becomeStudent } = await import('../modules/academy/account.js');
    expect((await becomeStudent(client, { name: ' Ada ', marketing: false })).ok).toBe(true);
    expect(calls).toEqual([['academy_register', { p_full_name: 'Ada', p_marketing: false }]]);
    expect((await becomeStudent(client, { name: '  ' })).ok).toBe(false);
  });
});
