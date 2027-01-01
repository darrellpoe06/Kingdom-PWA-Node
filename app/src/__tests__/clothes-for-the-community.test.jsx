// The clothes ministry (DR-2586): what came in, who it went to, and how it is spread. Everybody here is made up.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ClothesMinistry from '../components/clothes/ClothesMinistry.jsx';
import { churchSubTabs } from '../lib/church-tabs.jsx';
import { findPeople, howItIsSpread, longestWait, onTheShelf, plainWhy, withHistory } from '../lib/clothes-ministry.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const NOW = '2026-12-31';
const thing = (id, what, how_many, came_on, more = {}) => ({
  id,
  what,
  how_many,
  came_on,
  who_for: 'men',
  size: 'L',
  how_came: 'dropped_off',
  from_who: '',
  note: '',
  pictures: [],
  ...more,
});
const human = (id, first_name, more = {}) => ({
  id,
  first_name,
  last_name: '',
  reach: '',
  staying: 'unknown',
  place: '',
  how_known: '',
  sizes: '',
  met_on: '2026-12-01',
  forgotten_at: null,
  ...more,
});
const gave = (id, neighbor_id, thing_id, what, how_many, given_on) => ({ id, neighbor_id, thing_id, what, how_many, given_on });
const had = () => ({
  ok: true,
  church: 'c1',
  came: [thing('coat', 'Winter coat', 3, '2026-12-20'), thing('gloves', 'Gloves', 2, '2026-10-01', { who_for: 'anyone' })],
  people: [
    human('ann', 'Ann', { place: 'The shelter downtown' }),
    human('ben', 'Ben', { last_name: 'Example' }),
    human('cy', 'Cy'),
    human('gone', 'Not kept', { forgotten_at: '2026-12-02' }),
  ],
  given: [
    gave('g1', 'ann', 'coat', 'Winter coat', 1, '2026-12-28'),
    gave('g2', 'ann', 'gloves', 'Gloves', 2, '2026-10-02'),
    gave('g3', 'ben', null, 'Socks', 4, '2026-12-10'),
  ],
});
let box, root;
beforeEach(() => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});
const button = (words) => [...box.querySelectorAll('button')].find((b) => b.textContent.trim() === words || b.getAttribute('aria-label') === words);
const press = (b) => act(async () => b.click());
const field = (words) => [...box.querySelectorAll('label')].find((l) => l.textContent.trim().startsWith(words)).querySelector('input, select');
const type = (el, value) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
const io = (more = {}) => ({ readClothes: vi.fn(async () => had()), lookAt: async () => ({}), ...more });
const mine = { myGifts: async () => [], lookAt: async () => ({}) };
/** The page opens on giving something of your own (DR-2617); the table is one tap away. */
const show = async (api) => {
  await act(async () => root.render(<ClothesMinistry io={api} mine={mine} now={NOW} />));
  await press(button('Hand something out'));
};

describe('the counts', () => {
  it('what is left is what came less what went, and a thing never written down counts against nothing', () => {
    const { came, given } = had();
    expect(onTheShelf(came, given).map((t) => [t.id, t.left])).toEqual([
      ['coat', 2],
      ['gloves', 0],
    ]);
  });
  it('whoever has waited longest is first, and somebody who asked not to be kept is not listed', () => {
    const { people, given } = had();
    const all = longestWait(withHistory(people, given, NOW));
    expect(all.map((p) => p.first_name)).toEqual(['Cy', 'Ben', 'Ann']);
    expect(all[2]).toMatchObject({ all: 3, month: 1, last: '2026-12-28', days: ['2026-12-28', '2026-10-02'] });
    expect(findPeople(all, 'shelter').map((p) => p.id)).toEqual(['ann']);
  });
  it('the last 30 days are the last 30 days, and a person helped twice is one person', () => {
    expect(howItIsSpread(had(), 30, NOW)).toMatchObject({ in: 3, out: 5, helped: 2, leftAll: 2, topThree: null });
    expect(howItIsSpread(had(), 90, NOW).out).toBe(5);
    expect(howItIsSpread(had(), 365, NOW)).toMatchObject({ in: 5, out: 7, helped: 2 });
  });
});

describe('who opens it', () => {
  const ids = (who) => churchSubTabs({ signedIn: true, ...who }).map(([id]) => id);
  it('whoever was given it and the office, and not staff, a member or somebody looking round', () => {
    expect(ids({ capabilities: ['write:clothes'] })).toContain('clothes');
    expect(ids({ officeRole: 'owner' })).toContain('clothes');
    expect(ids({ isChurchStaff: true, capabilities: ['write:bus'] })).not.toContain('clothes');
    expect(ids({ capabilities: ['write:clothes'], reviewerMode: true })).not.toContain('clothes');
  });
});

describe('at the table', () => {
  it('gives somebody two things, one from the shelf and one that was never written down', async () => {
    const give = vi.fn(async () => ({ ok: true, data: 3 }));
    const api = io({ give });
    await show(api);
    await press([...box.querySelectorAll('li button')].find((b) => b.textContent.startsWith('Ann')));
    expect(box.textContent).toContain('Last here 3 days ago · 1 thing in the last 30 days');
    expect(box.textContent).not.toContain('Gloves'); // none left
    await press(button('One more Winter coat'));
    await press(button('One more Winter coat'));
    expect(button('One more Winter coat').disabled).toBe(true); // two were left
    await type(field('Something that is not on the list'), 'Socks');
    await press(button('Add it'));
    await press(button('Give Ann 3 things'));
    expect(give).toHaveBeenCalledWith(
      'ann',
      [
        { thing: 'coat', what: 'Winter coat', how_many: 2 },
        { thing: null, what: 'Socks', how_many: 1 },
      ],
      NOW
    );
    expect(box.querySelector('[role="status"]').textContent).toBe('Ann was given 3 things.');
    expect(api.readClothes).toHaveBeenCalledTimes(2);
  });
  it('keeps what was chosen when it does not go through, and says why', async () => {
    await show(io({ give: async () => ({ ok: false, why: 'left: Winter coat' }) }));
    await press([...box.querySelectorAll('li button')].find((b) => b.textContent.startsWith('Ben')));
    await press(button('One more Winter coat'));
    await press(button('Give Ben 1 thing'));
    expect(box.querySelector('[role="status"]').textContent).toContain('There are not that many left: Winter coat');
    expect(button('Give Ben 1 thing')).toBeTruthy();
  });
  it('a first name is enough for somebody new', async () => {
    const addPerson = vi.fn(async () => ({ ok: true, data: { id: 'cy' } }));
    await show(io({ addPerson }));
    await press(button('Somebody new'));
    expect(button('Save and choose clothes').disabled).toBe(true);
    await type(field('First name'), ' Cy ');
    await press(button('Save and choose clothes'));
    expect(addPerson.mock.calls[0][1]).toMatchObject({ first_name: 'Cy', last_name: '', nickname: '', phone: '', street: '', staying: 'unknown', from_church: false });
    expect(box.textContent).toContain('What is Cy taking?');
  });
  it('writes down what came in, and the next bag starts with who brought it', async () => {
    const addThing = vi.fn(async () => ({ ok: true }));
    await show(io({ addThing }));
    await press(button('What came in'));
    await type(field('What is it?'), 'Boots');
    await type(field('How many?'), '6');
    await type(field('From whom'), 'A store');
    await press(button('Put it on the shelf'));
    expect(addThing.mock.calls[0][1]).toMatchObject({ what: 'Boots', how_many: 6, from_who: 'A store', came_on: NOW, how_came: 'dropped_off' });
    expect(field('What is it?').value).toBe('');
    expect(field('From whom').value).toBe('A store');
  });
  it('taking a name off asks first', async () => {
    const forget = vi.fn(async () => ({ ok: true }));
    await show(io({ forget }));
    await press(button('People'));
    await press([...box.querySelectorAll('li button')].find((b) => b.textContent.startsWith('Ben')));
    await press(button('They asked not to be on the list'));
    expect(forget).not.toHaveBeenCalled();
    await press(button('Yes, take them off'));
    expect(forget).toHaveBeenCalledWith('ben');
  });
  it('says so when the list cannot be reached, and tries again', async () => {
    const readClothes = vi.fn(async () => ({ ok: false, why: 'offline' }));
    await show(io({ readClothes }));
    expect(box.textContent).toContain('The list is not open yet. We could not reach it.');
    readClothes.mockResolvedValue(had());
    await press(button('Try again'));
    expect(box.textContent).toContain('Who is it for?');
  });
  it('every refusal is said in plain words', () => {
    for (const w of ['left: Coat', 'fewer: x', 'day: x', 'who: x', 'what: x', 'picture', 'new row violates row-level security policy', 'anything'])
      expect(plainWhy(w)).not.toMatch(/row-level|violates|:\s*x/);
  });
});
