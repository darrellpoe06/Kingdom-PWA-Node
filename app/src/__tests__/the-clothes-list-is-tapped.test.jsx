// DR-2639 — tap what it is and its size; the ministry changes the list itself. Everybody here is made up.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { START, readChoices, sizesFor, thingsLike, withSize, withThing, withoutSize, withoutThing } from '../lib/clothes-choices.js';
import GiveClothes from '../components/clothes/GiveClothes.jsx';
import CameIn from '../components/clothes/CameIn.jsx';
import TheList from '../components/clothes/TheList.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box, root;
beforeEach(() => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(async () => {
  await act(async () => root.unmount());
  box.remove();
});
const show = (el) => act(async () => root.render(el));
const button = (words) => [...box.querySelectorAll('button')].find((b) => b.textContent === words || b.getAttribute('aria-label') === words);
const press = (words) => act(async () => button(words).click());
const field = (words) => [...box.querySelectorAll('label')].find((l) => l.textContent.trim().startsWith(words)).querySelector('input, select, textarea');
const type = (words, value) =>
  act(async () => {
    const el = field(words);
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });

describe('the list', () => {
  it('goes by what it is and who it is for', () => {
    expect(sizesFor(START, 'Winter coat', 'men')).toContain('2XL');
    expect(sizesFor(START, 'jeans', 'men')).toContain('34');
    expect(sizesFor(START, 'Jeans', 'girls')).toEqual(sizesFor(START, 'Jeans', 'boys'));
    expect(sizesFor(START, 'Pajamas', 'baby')).toContain('2T');
    expect(sizesFor(START, 'Scarf', 'women')).toEqual([]);
    expect(sizesFor(START, 'Something nobody listed', 'anyone')).toContain('L');
  });
  it('what is typed narrows it; adding, taking off and doubles', () => {
    expect(thingsLike(START, 'coat').map((x) => x.w)).toEqual(['Winter coat']);
    const c = withThing(START, '  Choir   robe ', 'clothes');
    expect(c.things.at(-1)).toEqual({ w: 'Choir robe', s: 'clothes' });
    expect(withThing(c, 'choir robe', 'one')).toBe(c);
    expect(withoutThing(c, 'Choir robe').things).toEqual(START.things);
    expect(withoutThing({ ...c, things: [c.things[0]] }, 'Winter coat').things).toHaveLength(1);
    const s = withSize(START, 'clothes.men', '6XL');
    expect(s.sizes['clothes.men'].at(-1)).toBe('6XL');
    expect(withoutSize(s, 'clothes.men', '6XL')).toEqual(START);
  });
  it('a list that cannot be used never leaves the screen empty', () => {
    for (const bad of [null, {}, { things: 'x' }, { things: [{ w: ' ' }] }]) expect(readChoices(bad)).toBe(START);
    expect(readChoices({ things: [{ w: 'Robe', s: 'nonsense' }, { w: 'robe' }] }).things).toEqual([{ w: 'Robe', s: 'clothes' }]);
  });
});

const load = async () => ({ ok: true, choices: START, at: null, church: 'c' });
describe('giving, with no typing', () => {
  it('two taps fill what it is and the size, and they are what is sent', async () => {
    const offerClothes = vi.fn(async () => ({ ok: true }));
    await show(<GiveClothes signedIn io={{ loadChoices: load, myGifts: async () => [], lookAt: async () => ({}), offerClothes }} />);
    await press('Winter coat');
    await type('Who is it for?', 'men');
    await press('2XL');
    expect([field('What is it?').value, field('Size').value]).toEqual(['Winter coat', '2XL']);
    await press('I am giving this');
    expect(offerClothes.mock.calls[0][0]).toMatchObject({ what: 'Winter coat', size: '2XL', who_for: 'men', how_many: 1 });
  });
  it('a size that the new choice does not come in is cleared; one that was typed stays', async () => {
    await show(<GiveClothes signedIn io={{ loadChoices: load, myGifts: async () => [], lookAt: async () => ({}) }} />);
    await press('Winter coat');
    await press('2XL');
    await press('Jeans');
    expect(field('Size').value).toBe('');
    await type('Size', '33 long');
    await type('Who is it for?', 'women');
    expect(field('Size').value).toBe('33 long');
  });
  it('the whole list opens, and typing what is not on it still works', async () => {
    await show(<GiveClothes signedIn io={{ loadChoices: load, myGifts: async () => [], lookAt: async () => ({}) }} />);
    expect(button('Blanket')).toBeUndefined();
    await press(`Show all ${START.things.length}`);
    await press('Blanket');
    expect(box.querySelector('[aria-label="Tap the size"]')).toBeNull();
    await type('What is it?', 'Wedding veil');
    expect(field('What is it?').value).toBe('Wedding veil');
  });
});

describe('the ministry', () => {
  it('writes down what came in the same way', async () => {
    const addThing = vi.fn(async () => ({ ok: true }));
    await show(<CameIn io={{ addThing, lookAt: async () => ({}) }} now="2027-01-02" church="c" shelf={[]} run={(go) => go()} />);
    await press('Hoodie');
    await press('L');
    await press('Put it on the shelf');
    expect(addThing.mock.calls[0][1]).toMatchObject({ what: 'Hoodie', size: 'L' });
  });
  it('adds to the list and takes off, kept each time from the newest look', async () => {
    let n = 0;
    const keepChoices = vi.fn(async () => ({ ok: true, at: `t${++n}` }));
    await show(<TheList io={{ loadChoices: load, keepChoices }} />);
    await type('Add to the list', 'Choir robe');
    await press('Add it');
    expect(keepChoices.mock.calls[0][0]).toMatchObject({ church: 'c', at: null });
    expect(keepChoices.mock.calls[0][0].choices.things.at(-1)).toEqual({ w: 'Choir robe', s: 'clothes' });
    await press('Take Purse off the list');
    await press('Yes, take it off');
    expect(keepChoices.mock.calls[1][0].at).toBe('t1');
    expect(box.querySelector('[role="status"]').textContent).toBe('Purse is off the list. It is kept under Taken off.');
    expect(button('Take Purse off the list')).toBeUndefined();
  });
  it('somebody else changed it first: theirs shows, and nothing is written over', async () => {
    const theirs = withThing(START, 'Apron', 'one');
    const loads = [START, theirs];
    await show(
      <TheList
        io={{ loadChoices: async () => ({ ok: true, choices: loads.shift(), at: 'x', church: 'c' }), keepChoices: async () => ({ ok: false, why: 'moved' }) }}
      />
    );
    await press('Take Purse off the list');
    await press('Yes, take it off');
    expect(button('Take Apron off the list')).toBeTruthy();
    expect(button('Take Purse off the list')).toBeTruthy();
    expect(box.textContent).toMatch(/Somebody else changed the list/);
  });
});
