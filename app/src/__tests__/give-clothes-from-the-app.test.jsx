// Give clothes from the app, and whoever runs the ministry says they came (DR-2608). Everybody here is made up.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ calls: [], up: [], removed: [], offer: { data: 'g1', error: null }, failUp: false }));
vi.mock('../lib/supabase.js', () => {
  const supabase = {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'me' } } } }) },
    storage: {
      from: () => ({
        upload: async (path) => (db.failUp && db.up.length ? { error: { message: 'x' } } : (db.up.push(path), { error: null })),
        remove: async (p) => (db.removed.push(...p), { error: null }),
        createSignedUrls: async () => ({ data: [] }),
      }),
    },
    rpc: async (fn, args) => (db.calls.push([fn, args]), fn === 'clothes_offer' ? db.offer : { data: true, error: null }),
  };
  return { default: supabase, supabase };
});
vi.mock('../lib/church-instance.js', () => ({ churchInstanceId: async () => 'church' }));
vi.mock('../lib/image.js', () => ({ compressImageToFile: async (f) => f }));
import ClothesMinistry from '../components/clothes/ClothesMinistry.jsx';
import GiveClothes from '../components/clothes/GiveClothes.jsx';
import { answerGift, offerClothes, whereItIs } from '../lib/clothes-giving.js';
import { messageWords } from '../../functions/api/rental-alert.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
let rang;
beforeEach(() => {
  rang = [];
  Object.assign(db, { calls: [], up: [], removed: [], offer: { data: 'g1', error: null }, failUp: false });
  vi.stubGlobal('fetch', async (u, i) => (rang.push(JSON.parse(i.body)), new Response('{}')));
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(async () => {
  await act(async () => root.unmount());
  box.remove();
  vi.unstubAllGlobals();
});
const button = (re) => [...box.querySelectorAll('button')].find((b) => re.test(b.textContent));
const press = (b) => act(async () => b.click());
const field = (words) => [...box.querySelectorAll('label')].find((l) => l.textContent.trim().startsWith(words)).querySelector('input, select');
const type = (el, value) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
const tick = () => new Promise((r) => setTimeout(r, 0));

describe('sending it', () => {
  it('puts the pictures in the giver’s own folder, then offers, then rings the ministry', async () => {
    expect((await offerClothes({ what: 'Coat', how_many: 2 }, ['a', 'b'])).ok).toBe(true);
    await tick();
    expect(db.up).toHaveLength(2);
    for (const p of db.up) expect(p).toMatch(/^church\/gifts\/me\/[0-9a-f-]{36}\.jpg$/);
    expect(db.calls[0]).toEqual(['clothes_offer', { p_instance: 'church', p_gift: { what: 'Coat', how_many: 2, pictures: db.up } }]);
    expect(rang).toEqual([{ kind: 'clothes', key: 'g1' }]);
  });
  it('a picture that does not go leaves nothing half sent', async () => {
    db.failUp = true;
    expect(await offerClothes({ what: 'Coat' }, ['a', 'b'])).toEqual({ ok: false, why: 'picture' });
    expect(db.removed).toEqual(db.up);
    expect(db.calls).toEqual([]);
    expect(rang).toEqual([]);
  });
  it('an offer that does not save takes its pictures down and rings nobody', async () => {
    db.offer = { data: null, error: { message: 'offline' } };
    expect((await offerClothes({ what: 'Coat' }, ['a'])).ok).toBe(false);
    await tick();
    expect(db.removed).toEqual(db.up);
    expect(rang).toEqual([]);
  });
  it('an answer rings the giver, and a lock screen says no name', async () => {
    await answerGift('g1', 'received', 2, 'Thanks');
    await tick();
    expect(rang).toEqual([
      { kind: 'clothes', key: 'g1' },
      { kind: 'clothes-chosen', key: 'g1' },
    ]);
    expect(messageWords({ side: 'clothes' }).url).toContain('sub=clothes');
    expect(messageWords({ side: 'clothescame' }).url).toContain('sub=ministries');
  });
});

describe('what the giver is told', () => {
  const g = { status: 'received', how_many: 3 };
  it('says where it is, and never who has it', () => {
    expect(whereItIs({ status: 'offered' })).toMatch(/Waiting/);
    expect(whereItIs({ ...g, came: 3, went: 0 })).toBe('It came. Thank you.');
    expect(whereItIs({ ...g, came: 2, went: 1 })).toBe('2 of 3 came. Thank you. 1 has gone to somebody who needed it.');
    expect(whereItIs({ ...g, came: 3, went: 2 })).toBe('It came. Thank you. 2 have gone to somebody who needed it.');
    expect(whereItIs({ ...g, came: 3, went: 3 })).toBe('It came. Thank you. All of it has gone to somebody who needed it.');
    expect(whereItIs({ ...g, came: null, went: 0 })).toBe('It came. Thank you.');
  });
  it('sends what was written, and asks somebody signed out to sign in', async () => {
    const sign = vi.fn();
    await act(async () => root.render(<GiveClothes signedIn={false} onSignIn={sign} />));
    await press(button(/Sign in/));
    expect(sign).toHaveBeenCalled();
    const io = {
      myGifts: async () => [{ id: 'g0', what: 'Hat', how_many: 1, status: 'offered', offered_at: '2026-12-31T18:00:00Z', pictures: [] }],
      lookAt: async () => ({}),
      offerClothes: vi.fn(async () => ({ ok: true })),
      takeGiftBack: vi.fn(async () => true),
    };
    await act(async () => root.render(<GiveClothes io={io} signedIn onSignIn={sign} />));
    expect(button(/I am giving this/).disabled).toBe(true);
    await type(field('What is it?'), ' Winter coat ');
    await type(field('How many?'), '2');
    await press(button(/I am giving this/));
    expect(io.offerClothes).toHaveBeenCalledWith(
      expect.objectContaining({
        what: 'Winter coat',
        who_for: 'anyone',
        size: '',
        colors: [],
        how_many: 2,
        how: 'dropped_off',
        shown: 'church-first',
        where: 'The church',
      }),
      [],
      expect.any(Function)
    );
    expect(io.offerClothes.mock.calls[0][0]).toMatchObject({ day: expect.stringMatching(/^\d{4}-\d\d-\d\d$/), clock: expect.stringMatching(/^\d\d:00$/) });
    expect(box.querySelector('[role=status]').textContent).toContain('Thank you');
    await press(button(/Take it back/));
    expect(io.takeGiftBack).toHaveBeenCalled();
  });
});

describe('whoever runs the ministry', () => {
  it('says how many came, and can follow a thing from who gave it to who got it', async () => {
    const thing = {
      id: 't1',
      what: 'Winter coat',
      who_for: 'men',
      size: 'L',
      how_many: 2,
      how_came: 'dropped_off',
      from_who: 'Pat Example',
      note: '',
      came_on: '2026-12-30',
      pictures: [],
    };
    const io = {
      readClothes: async () => ({
        ok: true,
        church: 'church',
        came: [thing],
        people: [{ id: 'n1', first_name: 'Ann', last_name: '', forgotten_at: null, met_on: '2026-12-30' }],
        given: [{ id: 'o1', neighbor_id: 'n1', thing_id: 't1', what: 'Winter coat', how_many: 1, given_on: '2026-12-31' }],
        gifts: [
          {
            id: 'g1',
            name: 'Mia Example',
            what: 'Boots',
            who_for: 'boys',
            size: '4',
            how_many: 3,
            how: 'picked_up',
            note: '',
            offered_at: '2026-12-31T18:00:00Z',
            pictures: [],
          },
        ],
      }),
      lookAt: async () => ({}),
      answerGift: vi.fn(async () => ({ ok: true })),
    };
    await act(async () => root.render(<ClothesMinistry io={io} now="2026-12-31" />));
    await press(button(/Being given \(1\)/));
    expect(box.textContent).toContain('Mia Example is giving Boots (3)');
    expect(box.textContent).toContain('Asks us to pick it up');
    await type(field('How many came?'), '2');
    await press(button(/Yes, we got it/));
    expect(io.answerGift).toHaveBeenCalledWith('g1', 'received', 2, '');
    expect(box.querySelector('[role=status]').textContent).toBe('Boots is on the shelf: 2. Mia Example is told.');
    await press(button(/What came in/));
    expect(box.textContent).toContain('From Pat Example');
    expect(box.textContent).toContain('Went to Ann (1, Dec 31, 2026)');
  });
});
