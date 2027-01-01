// The clothing store with no prices (DR-2610): the church first, then the community. Everybody here is made up.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ answer: { id: 'k1' }, calls: [] }));
vi.mock('../lib/supabase.js', () => {
  const supabase = {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'me' } } } }) },
    storage: { from: () => ({ remove: async () => ({}) }) },
    rpc: async (fn, args) => (db.calls.push([fn, args]), { data: fn === 'clothes_want' ? db.answer : true, error: null }),
  };
  return { default: supabase, supabase };
});
vi.mock('../lib/church-instance.js', () => ({ churchInstanceId: async () => 'church' }));
import ClothesMinistry from '../components/clothes/ClothesMinistry.jsx';
import ClothesStore from '../components/clothes/ClothesStore.jsx';
import GiveClothes from '../components/clothes/GiveClothes.jsx';
import { whereItIs } from '../lib/clothes-giving.js';
import { onTheShelf } from '../lib/clothes-ministry.js';
import { lookFor, want, whereMineIs } from '../lib/clothes-store.js';
import { messageWords } from '../../functions/api/rental-alert.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
let rang;
beforeEach(() => {
  rang = [];
  Object.assign(db, { answer: { id: 'k1' }, calls: [] });
  vi.stubGlobal('fetch', async (u, i) => (rang.push(JSON.parse(i.body)), new Response('{}')));
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(async () => {
  await act(async () => root.unmount());
  box.remove();
  vi.unstubAllGlobals();
});
const button = (re) => [...box.querySelectorAll('button')].find((b) => re.test(b.getAttribute('aria-label') || b.textContent));
const press = (b) => act(async () => b.click());
const item = (id, what, more = {}) => ({
  id,
  what,
  who_for: 'men',
  size: 'L',
  pictures: [],
  left: 1,
  here: false,
  church_first: true,
  church_until: '2027-01-14T18:00:00Z',
  mine: false,
  ...more,
});

describe('shopping', () => {
  const things = [
    item('a', 'Winter coat', { left: 3 }),
    item('b', 'Dress', { who_for: 'women', size: '10' }),
    item('c', 'Socks', { who_for: 'anyone', size: '' }),
    item('d', 'Boots', { mine: true }),
  ];
  const io = (more = {}) => ({
    readStore: vi.fn(async () => ({ things, chosen: [{ id: 'k0', what: 'Hat', how_many: 1, status: 'wants', here: true, pictures: [] }] })),
    lookAt: async () => ({}),
    want: vi.fn(async () => ({ ok: true })),
    letGo: vi.fn(async () => ({ ok: true })),
    ...more,
  });
  it('shows what is there with no price, and keeps what is chosen', async () => {
    const s = io();
    await act(async () => root.render(<ClothesStore io={s} signedIn />));
    expect(box.textContent).toContain('Everything here is free');
    expect(box.textContent).toContain('The church chooses first until Jan 14, 2027');
    expect(box.textContent).toContain('It is at the church, kept for you.');
    expect(button(/I would like this: Boots/)).toBeUndefined();
    const many = box.querySelector('ul.grid select');
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(many, '2');
      many.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await press(button(/I would like this: Winter coat/));
    expect(s.want).toHaveBeenCalledWith('a', 2);
    expect(box.querySelector('[role=status]').textContent).toBe('Winter coat is kept for you. The clothes ministry is told.');
    await press(button(/Let go of Hat/));
    expect(s.letGo).toHaveBeenCalledWith('k0');
  });
  it('says so when somebody chose the last one first', async () => {
    await act(async () => root.render(<ClothesStore io={io({ want: async () => ({ why: 'gone' }) })} signedIn />));
    await press(button(/I would like this: Dress/));
    expect(box.querySelector('[role=status]').textContent).toContain('Somebody just chose the last one');
  });
  it('is found by who it is for, a word or a size, and what is for anyone is always there', () => {
    expect(lookFor(things, { who: 'women' }).map((t) => t.id)).toEqual(['b', 'c']);
    expect(lookFor(things, { words: 'size 10' }).map((t) => t.id)).toEqual(['b']);
    expect(whereMineIs({ status: 'wants', here: false })).toContain('not at the church yet');
  });
  it('rings when it is kept, and not when it was gone', async () => {
    expect(await want('a', 1)).toEqual({ ok: true });
    db.answer = { why: 'gone' };
    expect(await want('a', 1)).toEqual({ why: 'gone' });
    await new Promise((r) => setTimeout(r, 0));
    expect(rang).toEqual([{ kind: 'clothes-chosen', key: 'k1' }]);
    for (const side of ['clotheschosen', 'clothesbring', 'clothesgone']) expect(messageWords({ side }).url).toContain('/lovecorner/app/');
  });
});

describe('giving to the store', () => {
  it('is the church first unless the giver says otherwise', async () => {
    const g = { myGifts: async () => [], lookAt: async () => ({}), offerClothes: vi.fn(async () => ({ ok: true })) };
    await act(async () => root.render(<GiveClothes io={g} signedIn />));
    const [church, ministry] = box.querySelectorAll('input[type=radio]');
    expect([church.value, church.checked]).toEqual(['church-first', true]);
    await press(ministry);
    const what = [...box.querySelectorAll('label')].find((l) => l.textContent.startsWith('What is it?')).querySelector('input');
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(what, 'Coat');
      what.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await press(button(/I am giving this/));
    expect(g.offerClothes.mock.calls[0][0]).toMatchObject({ what: 'Coat', shown: 'ministry' });
    expect(whereItIs({ status: 'offered', how_many: 1, chosen: 1 })).toBe('Somebody chose it. Please bring it to the church.');
  });
});

describe('whoever runs the ministry', () => {
  it('sees who gave and who chose, hands it over only when it is here, and what is kept is not left on the shelf', async () => {
    const coat = {
      id: 't1',
      what: 'Coat',
      who_for: 'men',
      size: 'L',
      how_many: 3,
      how_came: 'dropped_off',
      from_who: 'Gail Example',
      note: '',
      came_on: '2026-12-30',
      pictures: [],
    };
    const take = (id, more) => ({
      id,
      gift: 'g1',
      thing: 't1',
      what: 'Coat',
      size: 'L',
      who_for: 'men',
      how_many: 1,
      status: 'wants',
      asked_at: '2026-12-31T18:00:00Z',
      done_at: null,
      here: true,
      pictures: [],
      name: 'Mia Example',
      from: 'Gail Example',
      ...more,
    });
    const takes = [
      take('k1'),
      take('k2', { here: false, name: 'Ned Example', thing: null, what: 'Boots' }),
      take('k3', { status: 'has-it', done_at: '2026-12-31T19:00:00Z', name: 'Lee Example' }),
    ];
    const io = {
      readClothes: async () => ({
        ok: true,
        church: 'church',
        came: [coat],
        people: [],
        given: [],
        gifts: [],
        takes,
        firsts: [{ gift: 'g1', thing: 't1', church_until: '2027-01-14T18:00:00Z' }],
      }),
      lookAt: async () => ({}),
      handed: vi.fn(async () => ({ ok: true })),
      openNow: vi.fn(async () => ({ ok: true })),
      letGo: vi.fn(),
    };
    expect(onTheShelf([coat], [], takes)[0].left).toBe(1);
    await act(async () => root.render(<ClothesMinistry io={io} now="2026-12-31" />));
    await press(button(/^Chosen \(2\)/));
    expect(box.textContent).toContain('Keep Coat (1), size L for Mia Example');
    const [here, not] = [...box.querySelectorAll('button')].filter((b) => /They have it/.test(b.textContent));
    expect([here.disabled, not.disabled]).toEqual([false, true]);
    await press(here);
    expect(io.handed).toHaveBeenCalledWith('k1');
    await press(button(/^What came in/));
    expect(box.textContent).toContain('1 left of 3');
    expect(box.textContent).toContain('Kept for Mia Example (1)');
    expect(box.textContent).toContain('Went to Lee Example (1, chose it in the store)');
    await press(button(/Open it to the community now/));
    expect(io.openNow).toHaveBeenCalledWith('g1');
  });
});
