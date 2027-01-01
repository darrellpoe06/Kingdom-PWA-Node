// Give something of mine, plan the day and place, and write to whoever runs the ministry (DR-2617). Everybody here is made up.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ calls: [], data: true }));
const dm = vi.hoisted(() => ({ props: null }));
vi.mock('../lib/supabase.js', () => {
  const supabase = {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'me' } } } }) },
    storage: { from: () => ({ remove: async () => ({}) }) },
    rpc: async (fn, args) => (db.calls.push([fn, args]), { data: db.data, error: null }),
  };
  return { default: supabase, supabase };
});
vi.mock('../lib/church-instance.js', () => ({ churchInstanceId: async () => 'church' }));
vi.mock('../components/DirectMessages.jsx', () => ({ default: (p) => ((dm.props = p), (<div>THE MESSAGES</div>)) }));
import ClothesMinistry from '../components/clothes/ClothesMinistry.jsx';
import GiveClothes from '../components/clothes/GiveClothes.jsx';
import { planWords, sayItWorks, setMeet, whoToWrite } from '../lib/clothes-giving.js';
import { messageWords } from '../../functions/api/rental-alert.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
let rang;
beforeEach(() => {
  rang = [];
  dm.props = null;
  Object.assign(db, { calls: [], data: true });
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
const field = (words) => [...box.querySelectorAll('label')].find((l) => l.textContent.trim().startsWith(words)).querySelector('input, select, textarea');
const type = (el, value) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
const coat = (more = {}) => ({
  id: 'g1',
  what: 'Winter coat',
  size: 'L',
  how_many: 1,
  how: 'dropped_off',
  note: 'Black and warm',
  who_for: 'men',
  status: 'offered',
  offered_at: '2026-12-31T22:40:00Z',
  pictures: [],
  meet_where: '',
  ...more,
});
const AT = '2027-01-02T16:00:00Z'; // Saturday, 10:00 AM at the church
const cal = { church: 'church', people: [{ id: 'cal', name: 'Clothes Cal' }] };
const giver = (more) => ({ lookAt: async () => ({}), whoToWrite: async () => cal, takeGiftBack: vi.fn(async () => true), ...more });

describe('Give something', () => {
  it('opens the form for giving my own, first, on the ministry’s page; handing out has its own button', async () => {
    const io = { readClothes: async () => ({ ok: true, church: 'church', came: [], people: [], given: [], gifts: [], takes: [] }), lookAt: async () => ({}) };
    await act(async () => root.render(<ClothesMinistry io={io} mine={giver({ myGifts: async () => [] })} now="2026-12-31" />));
    expect(button(/^Give something$/).getAttribute('aria-pressed')).toBe('true');
    expect(box.textContent).toContain('Take a picture');
    expect(box.textContent).not.toContain('Who is it for? Find them');
    expect(field('What is it?')).toBeTruthy();
    await press(button(/^Hand something out$/));
    expect(box.textContent).toContain('Find them by name, phone or where they are staying');
  });
  it('sends the size, my own words, and when and where I will bring it', async () => {
    const io = giver({ myGifts: async () => [], offerClothes: vi.fn(async () => ({ ok: true })) });
    await act(async () => root.render(<GiveClothes io={io} signedIn />));
    await type(field('What is it?'), 'Winter coat');
    await type(field('Size'), 'L');
    await type(field('Tell us about it'), 'Black and warm');
    await type(field('Bring it which day?'), '2027-01-02');
    await type(field('What time?'), '');
    expect(button(/I am giving this/).disabled).toBe(true); // a day with no time is half a plan
    await type(field('What time?'), '10:00');
    await type(field('Where will you bring it?'), ' The side door ');
    await press(button(/I am giving this/));
    expect(io.offerClothes.mock.calls[0][0]).toMatchObject({ size: 'L', note: 'Black and warm', day: '2027-01-02', clock: '10:00', where: 'The side door' });
  });
  it('shows the day and time I put it in, the plan, and messages the person who runs it', async () => {
    const io = giver({
      myGifts: async () => [coat({ pickup_at: AT, meet_where: 'The church office', mine_to_say: true })],
      sayItWorks: vi.fn(async () => ({ ok: true })),
      setMeet: vi.fn(async () => ({ ok: true })),
    });
    await act(async () => root.render(<GiveClothes io={io} signedIn />));
    expect(box.textContent).toContain('You put it in Thursday, December 31 at 4:40 PM');
    expect(box.textContent).toContain(
      'Drop-off: Saturday, January 2 at 10:00 AM, The church office. The clothes ministry asked for this. Does it work for you?'
    );
    await press(button(/That works/));
    expect(io.sayItWorks).toHaveBeenCalled();
    expect(box.querySelector('[role=status]').textContent).toBe('Good. The clothes ministry is told.');
    await press(button(/Choose another day or place/));
    const plan = box.querySelector('[data-testid=meet-plan]');
    const [day, clock] = plan.querySelectorAll('input');
    await type(day, '2027-01-03');
    await type(clock, '13:00');
    await press(button(/Ask if that works/));
    expect(io.setMeet).toHaveBeenCalledWith('g1', { day: '2027-01-03', clock: '13:00', where: 'The church office' });
    await press(button(/Message Clothes Cal/));
    await act(async () => new Promise((r) => setTimeout(r, 20)));
    expect(box.textContent).toContain('THE MESSAGES');
    expect(dm.props).toMatchObject({
      openWithUserId: 'cal',
      startWith: 'About the Winter coat I am giving: ',
      roster: [{ userId: 'cal', displayName: 'Clothes Cal', instanceId: 'church' }],
    });
  });
});

describe('whoever runs the ministry', () => {
  it('sees when it was put in, says the day works, and writes back to the giver', async () => {
    const io = {
      readClothes: async () => ({
        ok: true,
        church: 'church',
        came: [],
        people: [],
        given: [],
        takes: [],
        gifts: [coat({ giver: 'mia', name: 'Mia Example', pickup_at: AT, meet_where: 'The side door', mine_to_say: true })],
      }),
      lookAt: async () => ({}),
      sayItWorks: vi.fn(async () => ({ ok: true })),
    };
    await act(async () => root.render(<ClothesMinistry io={io} mine={giver({ myGifts: async () => [] })} now="2026-12-31" />));
    await press(button(/Being given \(1\)/));
    expect(box.textContent).toContain('Put in Thursday, December 31 at 4:40 PM');
    expect(box.textContent).toContain('Mia Example asked for this. Does it work for you?');
    await press(button(/That works/));
    expect(io.sayItWorks).toHaveBeenCalled();
    await press(button(/Message Mia Example/));
    await act(async () => new Promise((r) => setTimeout(r, 20)));
    expect(dm.props.openWithUserId).toBe('mia');
  });
});

describe('the roads', () => {
  it('a plan and a yes go to the database and ring; a yes to a time that moved says so', async () => {
    await setMeet('g1', { day: '2027-01-02', clock: '10:00', where: 'Here' });
    await sayItWorks({ id: 'g1', pickup_at: AT });
    expect(db.calls).toEqual([
      ['clothes_meet', { p_gift: 'g1', p_day: '2027-01-02', p_clock: '10:00', p_where: 'Here' }],
      ['clothes_meet_ok', { p_gift: 'g1', p_at: AT }],
    ]);
    await new Promise((r) => setTimeout(r, 0));
    expect(rang).toEqual([
      { kind: 'clothes', key: 'g1' },
      { kind: 'clothes', key: 'g1' },
    ]);
    db.data = false;
    expect(await sayItWorks({ id: 'g1', pickup_at: AT })).toEqual({ ok: false, why: 'plan-moved' });
    expect(await whoToWrite()).toEqual({ church: 'church', people: [] });
  });
  it('says the plan plainly, whoever is looking', () => {
    expect(planWords(coat())).toBe('No day yet for the drop-off.');
    expect(planWords(coat({ pickup_at: AT }))).toBe('Drop-off: Saturday, January 2 at 10:00 AM. Waiting for the clothes ministry to say that works.');
    expect(planWords(coat({ pickup_at: AT, how: 'picked_up', meet_ok_at: AT }))).toBe('Pickup: Saturday, January 2 at 10:00 AM. You both said yes.');
  });
  it('a lock screen says there is news, never a name', () => {
    for (const side of ['clotheswhen', 'clothesok', 'clothesplan', 'clothesyes']) expect(messageWords({ side }).url).toContain('/lovecorner/app/');
  });
});
