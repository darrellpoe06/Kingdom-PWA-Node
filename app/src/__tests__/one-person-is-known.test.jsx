// DR-2669: somebody already here is known, in the office's list and by their own PIN. Made-up people.
import { afterEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

const db = vi.hoisted(() => ({ calls: [], answers: {} }));
vi.mock('../lib/supabase.js', () => ({
  supabase: {
    rpc: async (name, args) => {
      db.calls.push([name, args]);
      const a = db.answers[name];
      return { data: typeof a === 'function' ? a(args) : (a ?? []), error: null };
    },
    auth: { getSession: async () => ({ data: { session: { access_token: 't' } } }) },
  },
  onAuthChange: () => () => {},
  readPersistedSession: () => ({ user: { id: 'me', user_metadata: { name: 'Quill Zebrano' } } }),
}));
vi.mock('../components/WaysIn.jsx', () => ({ default: () => <p>ways in</p> }));
const { default: WhoCame } = await import('../components/WhoCame.jsx');
const { default: BeenHere } = await import('../components/BeenHere.jsx');
const { LATER, watchBeenHere } = await import('../lib/been-here-boot.js');
const { onRequestPost } = await import('../../functions/api/my-account.js');

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box, root;
const settle = () =>
  act(async () => {
    for (let i = 0; i < 12; i += 1) await Promise.resolve();
  });
const show = async (ui) => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(ui));
  await settle();
};
const press = async (words) => {
  await act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent.trim() === words).click());
  await settle();
};
const type = async (n, value) => {
  const el = box.querySelectorAll('input')[n];
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
};
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  box?.remove();
  root = null;
  db.calls = [];
  db.answers = {};
  window.sessionStorage.clear();
  vi.unstubAllGlobals();
});

const came = {
  instance_id: 'c',
  user_id: 'new',
  name: 'Quill Zebrano',
  first_at: '2027-01-01T23:33:00Z',
  last_at: '2027-01-01T23:33:00Z',
  written: [],
  visitor: false,
};
const known = {
  user_id: 'new',
  name: 'Quill Zebrano',
  waiting: true,
  member_id: 'old',
  member_name: 'Bro Quill Zebrano',
  serves: ['it:leader', 'choir'],
  mine_to_join: true,
};

describe('the office', () => {
  it('is told he is already in the church and what he leads, and is not offered to bring him in twice', async () => {
    db.answers = { church_newcomers: [came], church_already_here: [known], admin_same_person: { joined: 'j1' }, admin_not_same_person: true };
    await show(<WhoCame />);
    expect(box.textContent).toMatch(/Bro Quill Zebrano is already in the church\..*\(leader\), Choir/);
    expect(box.textContent).not.toContain('Bring in');
    await press('Same person: make them one');
    expect(db.calls.find(([n]) => n === 'admin_same_person')[1]).toEqual({ p_one: 'new', p_two: 'old' });
    await press('Undo');
    expect(db.calls.find(([n]) => n === 'admin_not_same_person')[1]).toEqual({ p_join: 'j1' });
  });
  it('says two people, and then may bring the new one in', async () => {
    db.answers = {
      church_newcomers: [came],
      church_already_here: [known],
      church_say_two_people: () => {
        db.answers.church_already_here = [];
        return true;
      },
    };
    await show(<WhoCame />);
    await press('No, two different people');
    expect(box.textContent).toContain('Bring in as a member');
  });
  it('sees two seats of one name with nobody waiting; an office that does not own the app is told how it is done', async () => {
    db.answers = { church_newcomers: [], church_already_here: [{ ...known, waiting: false, mine_to_join: false }] };
    await show(<WhoCame />);
    expect(box.textContent).toContain('in the church twice');
    expect(box.textContent).toContain('cell number and PIN they used before');
    expect(box.textContent).not.toContain('make them one account');
  });
});

describe('the person', () => {
  it('is never told another account was found, and proves it with their own PIN', async () => {
    const sent = vi.fn(async () => ({ ok: true, json: async () => ({ joined: true }) }));
    vi.stubGlobal('fetch', sent);
    const reload = vi.fn();
    const onClose = vi.fn();
    await show(<BeenHere onClose={onClose} reload={reload} />);
    expect(box.textContent).toContain('have you been here before?');
    expect(box.textContent).not.toMatch(/found|already|ending in/i);
    await press('Yes, with my cell number and PIN');
    await type(0, '217-555-0506');
    await type(1, '246810');
    await act(async () => box.querySelector('form').requestSubmit());
    await settle();
    expect(JSON.parse(sent.mock.calls[0][1].body)).toEqual({ do: 'been-here', who: '217-555-0506', secret: '246810' });
    expect(box.textContent).toMatch(/Everything you had is here.*ways in/);
    await press('That is right');
    expect(onClose).toHaveBeenCalled();
    expect(reload).toHaveBeenCalled();
  });
  it('a wrong PIN changes nothing and says who can help; a first time is kept, and shows what we have', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, json: async () => ({ error: 'no-match' }) }))
    );
    await show(<BeenHere onClose={() => {}} />);
    await press('Yes, with my cell number and PIN');
    await type(0, '2175550506');
    await type(1, '111111');
    await act(async () => box.querySelector('form').requestSubmit());
    await settle();
    expect(box.querySelector('[role="alert"]').textContent).toMatch(/do not match.*make them one for you/);
    await press('Back');
    await press('No, this is my first time');
    expect(db.calls).toContainEqual(['say_been_here', { p_said: 'new' }]);
    expect(box.textContent).toContain('ways in');
  });
  it('is asked only when the database says so, once, and not again after "later"', async () => {
    const load = vi.fn(async () => {});
    let change;
    const rpc = vi.fn(async () => ({ data: true }));
    const watch = () =>
      watchBeenHere({
        client: { rpc },
        onChange: (f) => {
          change = f;
        },
        free: (f) => f(),
        load,
      });
    watch();
    await change({ user: { id: 'me' } });
    await change({ user: { id: 'me' } });
    expect(load).toHaveBeenCalledTimes(1);
    rpc.mockResolvedValue({ data: false });
    await change({ user: { id: 'other' } });
    expect(load).toHaveBeenCalledTimes(1);
    window.sessionStorage.setItem(LATER, 'me');
    watch();
    rpc.mockResolvedValue({ data: true });
    await change({ user: { id: 'me' } });
    expect(load).toHaveBeenCalledTimes(1);
  });
  it('the server asks for a sign-in first, and never adds a number nobody has', async () => {
    const calls = [];
    vi.stubGlobal('fetch', async (url, init) => {
      calls.push([String(url), init?.body]);
      const body = String(url).includes('/auth/v1/user') ? { id: 'me' } : { reason: 'no-match' };
      return new Response(JSON.stringify(body), { status: 200 });
    });
    const env = { SUPABASE_URL: 'https://x.test', SUPABASE_SERVICE_KEY: 'k' };
    const ask = (headers) =>
      onRequestPost({
        env,
        request: new Request('https://x.test/api/my-account', {
          method: 'POST',
          headers,
          body: JSON.stringify({ do: 'been-here', who: '(217) 555-0506', secret: '246810' }),
        }),
      });
    expect((await ask({})).status).toBe(401);
    expect((await ask({ authorization: 'Bearer t' })).status).toBe(401);
    expect(JSON.parse(calls.find(([u]) => u.includes('account_been_here'))[1])).toMatchObject({ p_user: 'me', p_who: '12175550506' });
    expect(calls.some(([u]) => u.includes('account_add'))).toBe(false);
  });
});
