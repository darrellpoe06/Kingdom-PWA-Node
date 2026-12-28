// @vitest-environment jsdom
// =============================================================================
// An email and a cell phone open the same account (DR-2377)
// =============================================================================
// Darrell, 2026-12-25: "make sure... I do not get locked out of my own stuff." The
// database half is infra/supabase/tests/0393-one-account-smoke.sql, on every table.
// Every number, address and PIN below is made up.
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const H = vi.hoisted(() => ({ ways: null, session: { access_token: 'mine', user: { id: 'u1', email: 'a@b.co' } }, set: [], password: null, signUp: null }));
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: {
      getSession: async () => ({ data: { session: H.session } }),
      setSession: async (t) => {
        H.set.push(t);
        return { data: { session: { ...t, user: { id: 'kept' } } }, error: null };
      },
      onAuthStateChange: (cb) => {
        cb('SIGNED_IN', H.session);
        return { data: { subscription: { unsubscribe() {} } } };
      },
      signInWithPassword: async (x) => H.password(x),
      signUp: async (x) => H.signUp(x),
    },
    rpc: async (name) => (name === 'my_ways_in' ? { data: H.ways, error: null } : { data: null, error: { message: 'no' } }),
  }),
}));
vi.stubEnv('VITE_SUPABASE_URL', 'http://127.0.0.1:9');
vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'x');
const S = await import('../lib/supabase.js');
const A = await import('../lib/one-account.js');
const { default: WaysIn } = await import('../components/WaysIn.jsx');
const { onRequestPost, onRequestGet } = await import('../../functions/api/my-account.js');
const { ensureDmKeypair, sealForDevices, openSealed, sealedAccountOnDevice, heldDmKeypair } = await import('../lib/dm-encryption.js');

const reply = (status, body) => new Response(JSON.stringify(body), { status });
const NO = { data: { session: null }, error: { message: 'Invalid login credentials' } };
let calls;
beforeEach(() => {
  calls = [];
  H.set = [];
  H.ways = null;
  H.password = () => NO;
  A.resetSettledAccount();
  sessionStorage.clear();
});

describe('signing in with a phone and PIN', () => {
  it('the way that has always worked goes first, and the new door is not even asked', async () => {
    H.password = () => ({ data: { session: { user: { id: 'old' } } }, error: null });
    globalThis.fetch = async () => {
      calls.push(1);
      return reply(500, {});
    };
    expect((await S.signInWithPhonePin('(555) 010-0393', '111222')).data.session.user.id).toBe('old');
    expect(calls).toHaveLength(0);
  });
  it('an account that also has an email opens by its phone and PIN', async () => {
    globalThis.fetch = async (u, i) => {
      calls.push([u, JSON.parse(i.body)]);
      return reply(200, { access_token: 'a', refresh_token: 'r' });
    };
    const r = await S.signInWithPhonePin('(555) 010-0393', '111222');
    expect(r.error).toBeNull();
    expect(calls[0]).toEqual(['/api/my-account', { do: 'phone-sign-in', phone: '(555) 010-0393', pin: '111222' }]);
    expect(H.set).toEqual([{ access_token: 'a', refresh_token: 'r' }]);
  });
  it('the new door being down changes nothing about the old answer', async () => {
    globalThis.fetch = async () => {
      throw new Error('down');
    };
    expect((await S.signInWithPhonePin('5550100393', '111222')).error.message).toBe('Invalid login credentials');
  });
  it('signing up again on a number that has an account opens that account, never a second', async () => {
    H.signUp = () => ({ data: {}, error: { message: 'Database error saving new user' } });
    globalThis.fetch = async () => reply(200, { access_token: 'a', refresh_token: 'r' });
    expect((await S.signUpWithPhonePin('5550100393', '111222', 'Smoke')).error).toBeNull();
    globalThis.fetch = async () => reply(401, { error: 'no-match' });
    expect((await S.signUpWithPhonePin('5550100393', '999999', 'Smoke')).error.message).toMatch(/already has an account/);
  });
});

describe('both ways: a phone or an email, with the PIN or the password', () => {
  const answer = (status, body) => {
    globalThis.fetch = async (u, i) => {
      calls.push(JSON.parse(i.body));
      return reply(status, body);
    };
  };
  it('an email opens with the PIN, and only after the password way said no', async () => {
    answer(200, { access_token: 'a', refresh_token: 'r' });
    expect((await S.signInWithPassword('a@b.co', '111222')).error).toBeNull();
    expect(calls).toEqual([{ do: 'sign-in', who: 'a@b.co', secret: '111222' }]);
    H.password = () => ({ data: { session: { user: { id: 'old' } } }, error: null });
    expect((await S.signInWithPassword('a@b.co', '111222')).data.session.user.id).toBe('old');
    expect(calls).toHaveLength(1);
  });
  it('a wrong password is a wrong password: a second email is looked for once (0427), and the answer is as it was', async () => {
    answer(500, {});
    expect((await S.signInWithPassword('a@b.co', 'not-the-one')).error.message).toBe('Invalid login credentials');
    expect(calls).toHaveLength(1);
  });
  it('a phone opens with the password', async () => {
    answer(200, { access_token: 'a', refresh_token: 'r' });
    expect((await S.signInWithPhonePassword('(555) 010-0393', 'a-real-password')).error).toBeNull();
    expect(calls).toEqual([{ do: 'sign-in', who: '(555) 010-0393', secret: 'a-real-password' }]);
  });
  it('too many tries names the ways that still work, and the door being down changes nothing', async () => {
    answer(429, { error: 'wait' });
    expect((await S.signInWithPassword('a@b.co', '111222')).error.message).toMatch(/phone number with its PIN.*still work/);
    globalThis.fetch = async () => {
      throw new Error('down');
    };
    expect((await S.signInWithPassword('a@b.co', '111222')).error.message).toBe('Invalid login credentials');
  });
  it('this Wi-Fi is noted once a day, for the signed-in account only', async () => {
    const held = new Map();
    const storage = { getItem: (k) => held.get(k) ?? null, setItem: (k, v) => held.set(k, v) };
    answer(200, { noted: true });
    expect(await A.noteHere(S.supabase, { storage, now: 1e12 })).toBe(true);
    expect(await A.noteHere(S.supabase, { storage, now: 1e12 + 3600000 })).toBe(false);
    expect(await A.noteHere(S.supabase, { storage, now: 1e12 + 90000000 })).toBe(true);
    expect(calls).toEqual([{ do: 'here' }, { do: 'here' }]);
  });
});

describe('a device still on the account that moved', () => {
  it('moves home by itself, and stays exactly as it is when anything is unsure', async () => {
    globalThis.fetch = async (u, i) => {
      calls.push(i);
      return reply(200, { access_token: 'k', refresh_token: 'k2' });
    };
    expect(await A.comeHome(S.supabase, { joinedInto: 'kept' })).toBe(true);
    expect(calls[0].headers.authorization).toBe('Bearer mine');
    H.set = [];
    globalThis.fetch = async () => reply(502, {});
    expect(await A.comeHome(S.supabase, { joinedInto: 'kept' })).toBe(false);
    expect(await A.comeHome(S.supabase, { joinedInto: null })).toBe(false);
    expect(await A.comeHome(S.supabase, null)).toBe(false);
    expect(H.set).toHaveLength(0);
  });
  it('a server that never answers does not hold the app closed', async () => {
    vi.useFakeTimers();
    const p = A.settleAccountOnce({ rpc: () => new Promise(() => {}) });
    await vi.advanceTimersByTimeAsync(4000);
    vi.useRealTimers();
    expect(await p).toBe(false);
  });
  it('a private message sealed to this device under the earlier account still opens', async () => {
    const store = new Map();
    const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
    const mine = await ensureDmKeypair('earlier', { storage });
    const theirs = await ensureDmKeypair('friend', { storage: { getItem: () => null, setItem() {} } });
    const body = await sealForDevices('peace to this house', {
      myPrivateJwk: theirs.privateJwk,
      from: { userId: 'friend', deviceId: 'd9' },
      devices: [{ userId: 'earlier', deviceId: 'd1', publicJwk: mine.publicJwk }],
    });
    expect(sealedAccountOnDevice(body, 'kept', 'd1', { storage })).toBe('earlier');
    expect(sealedAccountOnDevice(body, 'kept', 'another-device', { storage })).toBeNull();
    expect(
      await openSealed(body, {
        myPrivateJwk: heldDmKeypair('earlier', { storage }).privateJwk,
        me: { userId: 'earlier', deviceId: 'd1' },
        senderPublicJwk: theirs.publicJwk,
      })
    ).toBe('peace to this house');
  });
});

describe('the server door', () => {
  const env = { SUPABASE_URL: 'http://db', SUPABASE_SERVICE_KEY: 'the-service-key' };
  const post = (body, token) =>
    onRequestPost({
      env,
      request: new Request('https://poetech.us/api/my-account', {
        method: 'POST',
        body: JSON.stringify(body),
        headers: token ? { authorization: `Bearer ${token}` } : {},
      }),
    });
  const server = (over = {}) => {
    globalThis.fetch = async (u, i = {}) => {
      const path = String(u).replace('http://db', '');
      calls.push([path, i]);
      for (const k of Object.keys(over)) if (path.includes(k)) return over[k](i);
      if (path.includes('/admin/users/')) return reply(200, { email: 'a@b.co' });
      if (path.includes('generate_link')) return reply(200, { hashed_token: 'one-time' });
      if (path.includes('/verify')) return reply(200, { access_token: 'A', refresh_token: 'R', user: {} });
      if (path.includes('/auth/v1/user')) return i.headers.Authorization === 'Bearer good' ? reply(200, { id: 'me' }) : reply(401, {});
      return reply(404, {});
    };
  };
  it('a right PIN gets a session and nothing else; a wrong one gets a plain no', async () => {
    server({ phone_sign_in_check: () => reply(200, { user_id: 'u' }) });
    const ok = await post({ do: 'phone-sign-in', phone: '(555) 010-0393', pin: '111222' });
    expect(await ok.json()).toEqual({ access_token: 'A', refresh_token: 'R' });
    expect(JSON.parse(calls[0][1].body).p_phone).toBe('15550100393');
    server({ phone_sign_in_check: () => reply(200, { reason: 'no-match' }) });
    const no = await post({ do: 'phone-sign-in', phone: '5550100393', pin: '000000' });
    expect([no.status, await no.json()]).toEqual([401, { error: 'no-match' }]);
    server({ phone_sign_in_check: () => reply(200, { reason: 'wait' }) });
    expect((await post({ do: 'phone-sign-in', phone: '5550100393', pin: '000000' })).status).toBe(429);
  });
  it('adding or moving is only ever done to the account the caller is signed in to', async () => {
    server({ account_add_phone: () => reply(200, { added: true }) });
    for (const what of ['add-phone', 'add-email', 'come-home'])
      expect((await post({ do: what, p_user: 'someone-else', phone: '5550100393', pin: '111222' }, 'bad')).status).toBe(401);
    expect(calls.some(([p]) => p.includes('/rpc/account_'))).toBe(false);
    expect(await (await post({ do: 'add-phone', phone: '5550100393', pin: '111222', p_user: 'someone-else' }, 'good')).json()).toEqual({
      added: true,
      joined: false,
    });
    expect(JSON.parse(calls.find(([p]) => p.includes('account_add_phone'))[1].body).p_user).toBe('me');
  });
  it('says no key, PIN or password back, and answers plainly when it is not set up', async () => {
    server({ account_add_email: () => reply(200, { reason: 'email-taken' }) });
    const r = await post({ do: 'add-email', email: 'x@y.co', password: 'a-secret-one' }, 'good');
    const text = await r.text();
    expect([r.status, text]).toEqual([409, '{"error":"email-taken"}']);
    expect((await onRequestPost({ env: {}, request: new Request('https://poetech.us/x', { method: 'POST', body: '{}' }) })).status).toBe(503);
    expect(await (await onRequestGet({ env: {} })).json()).toEqual({ ok: true, ready: false });
  });
});

describe('what a person sees', () => {
  let root;
  let box;
  afterEach(() => {
    act(() => root.unmount());
    box.remove();
  });
  const show = async (props) => {
    box = document.createElement('div');
    document.body.append(box);
    root = createRoot(box);
    await act(async () => {
      root.render(createElement(WaysIn, props));
    });
    await act(async () => {});
  };
  const press = (words) =>
    act(async () => {
      [...box.querySelectorAll('button')].find((b) => b.textContent.includes(words)).click();
    });
  const type = (id, v) =>
    act(async () => {
      const el = box.querySelector(id);
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
  it('both are there: both are shown and nothing is asked', async () => {
    H.ways = { email: 'a@b.co', phones: ['15550100393'], joined_into: null };
    await show();
    expect(box.textContent).toContain('a@b.co');
    expect(box.textContent).toContain('(555) 010-0393');
    expect(box.textContent).not.toMatch(/Add (email|phone)/);
    act(() => root.unmount());
    box.remove();
    await show({ missingOnly: true });
    expect(box.textContent).toBe('');
  });
  it('a person with no email is asked once, may say so, and is left alone', async () => {
    H.ways = { email: null, phones: ['15550100393'], joined_into: null };
    await show({ missingOnly: true });
    expect(box.textContent).toMatch(/reach you both ways/);
    await press('I have no email');
    expect(box.textContent).toBe('');
  });
  it('adding the phone says so in words, and a refusal says nothing was lost', async () => {
    H.ways = { email: 'a@b.co', phones: [], joined_into: null };
    await show();
    await press('Add phone');
    await type('#ways-phone', '5550100393');
    await type('#ways-phone-1', '111222');
    await type('#ways-phone-2', '111223');
    globalThis.fetch = async () => {
      calls.push(1);
      return reply(409, { error: 'phone-taken' });
    };
    await press('Add my phone');
    expect(box.textContent).toMatch(/do not match/);
    expect(calls).toHaveLength(0);
    await type('#ways-phone-2', '111222');
    await press('Add my phone');
    expect(box.textContent).toMatch(/already opens another account/);
    globalThis.fetch = async () => reply(200, { added: true, joined: true });
    await press('Add my phone');
    expect(box.textContent).toMatch(/two accounts are one now/);
  });
});

describe('two copies of the same note, one from each account', () => {
  it('the newest is the one shown, whichever the server lists first', async () => {
    const { mergeStudy, newestLast } = await import('../lib/study-sync.js');
    const row = (body, at) => ({ id: 'n1', doc: { id: 'n1', kind: 'note', title: body, updatedAt: at }, deleted: false, updated_at: at });
    const older = row('older', '2026-12-01T00:00:00Z');
    const newer = row('newer', '2026-12-20T00:00:00Z');
    for (const rows of [[older, newer], [newer, older]]) {
      const text = JSON.stringify(mergeStudy({ entries: [] }, { rows: newestLast(rows) }));
      expect(text).toContain('newer');
      expect(text).not.toContain('older');
    }
  });
});

describe('the people list', () => {
  it('shows the phone beside the email, masked when asked, and a phone account once', async () => {
    const { signupRowView } = await import('../lib/signup-metrics.js');
    const both = { user_id: 'u', email: 'a@b.co', phones: ['15550100393'], created_at: '2026-12-01T00:00:00Z' };
    expect(signupRowView(both, Date.now())).toMatchObject({ email: 'a@b.co', cells: ['(555) 010-0393'], phone: '15550100393' });
    expect(signupRowView(both, Date.now(), true).cells).toEqual(['phone ending 0393']);
    expect(signupRowView({ ...both, email: '15550100393@phone.poetech.us' }, Date.now()).cells).toEqual([]);
    expect(signupRowView({ ...both, phones: undefined }, Date.now()).cells).toEqual([]);
  });
  it('an account that has an email is no longer a phone-only one', async () => {
    const was = { login_method: 'phone-pin', phone: '15550100393' };
    expect(S.isPhoneLoginSession({ user: { email: 'a@b.co', user_metadata: was } })).toBe(false);
    expect(S.identityLabel({ user: { email: 'a@b.co', user_metadata: was } })).toBe('a@b.co');
    expect(S.isPhoneLoginSession({ user: { email: '15550100393@phone.poetech.us', user_metadata: was } })).toBe(true);
  });
});
