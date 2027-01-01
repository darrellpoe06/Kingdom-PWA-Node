// The clothes ministry speaks it, and keeps the whole record (DR-2648). Everybody here is made up.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const mic = vi.hoisted(() => ({ say: null }));
vi.mock('../lib/voice-dictation.js', () => ({
  useVoiceDictation: ({ onTranscript }) => {
    mic.say = onTranscript;
    return { supported: true, listening: false, toggle: () => {}, interim: '', error: '' };
  },
}));
vi.mock('../lib/supabase.js', () => ({ default: {}, supabase: {} }));
import ClothesMinistry from '../components/clothes/ClothesMinistry.jsx';
import GiveClothes from '../components/clothes/GiveClothes.jsx';
import Notes from '../components/clothes/Notes.jsx';
import PersonForm from '../components/clothes/PersonForm.jsx';
import { recordWords } from '../components/clothes/Record.jsx';
import { START, colorsOf, readChoices, withColor, withoutColor } from '../lib/clothes-choices.js';
import { startPlan } from '../lib/clothes-giving.js';
import { callName, fullName, gaveOut, maybeThem, stretches } from '../lib/clothes-ministry.js';
import { heardClothes, numberOf } from '../lib/clothes-say.js';
import { lookFor } from '../lib/clothes-store.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box, root;
beforeEach(() => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});
const button = (re) => [...box.querySelectorAll('button')].find((b) => re.test(b.textContent));
const press = (b) => act(async () => b.click());
const field = (words) => [...box.querySelectorAll('label')].find((l) => l.textContent.trim().startsWith(words)).querySelector('input, select, textarea');
const type = (el, value) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
const list = async () => ({ ok: true, church: 'c', choices: START, at: null });
const giver = (more) => ({ myGifts: async () => [], lookAt: async () => ({}), loadChoices: list, offerClothes: vi.fn(async () => ({ ok: true })), ...more });

describe('what is said fills the boxes', () => {
  it('hears how many, the color, the size, for whom, and from whom', () => {
    expect(heardClothes('Three black winter coats, size large, for men, and two pairs of boots size ten from pat')).toEqual([
      { what: 'Winter coat', size: 'L', who_for: 'men', colors: ['Black'], how_many: '3' },
      { what: 'Boots', size: '10', from_who: 'Pat', how_many: '2' },
    ]);
    expect(heardClothes("twenty five women's blouses medium")).toEqual([{ what: 'Blouse', size: 'M', who_for: 'women', how_many: '25' }]);
    expect(heardClothes('a dozen t shirts 2XL navy blue and white')[0]).toMatchObject({
      what: 'T-shirt',
      size: '2XL',
      colors: ['Navy blue', 'White'],
      how_many: '12',
    });
    expect(heardClothes('four pairs of jeans 34 by 32')[0]).toMatchObject({ what: 'Jeans', size: '34 by 32', how_many: '4' });
    expect(numberOf('forty two')).toBe(42);
  });
  it('makes nothing up when nothing on the list was named', () => expect(heardClothes('Somebody came by today and was glad')).toEqual([]));
  it('two things said together are given one after the other, and nothing has to be typed', async () => {
    const io = giver();
    await act(async () => root.render(<GiveClothes io={io} signedIn />));
    await act(async () => mic.say('three black winter coats size large and two red hats'));
    expect(field('What is it?').value).toBe('Winter coat');
    expect(field('Size').value).toBe('L');
    expect(button(/^Black$/).getAttribute('aria-pressed')).toBe('true');
    expect(box.textContent).toContain('Next, after this one: Hat.');
    await press(button(/I am giving this/));
    expect(io.offerClothes.mock.calls[0][0]).toMatchObject({ what: 'Winter coat', how_many: 3, colors: ['Black'], size: 'L' });
    expect(field('What is it?').value).toBe('Hat');
    expect(field('How many?').value).toBe('2');
  });
});

describe('what is there already', () => {
  it('starts with today, the next hour and the church; late at night it is tomorrow morning', () => {
    expect(startPlan(new Date('2027-01-01T17:09:00Z'))).toEqual({ day: '2027-01-01', clock: '12:00', where: 'The church' });
    expect(startPlan(new Date('2027-01-02T04:30:00Z'))).toEqual({ day: '2027-01-02', clock: '10:00', where: 'The church' });
  });
  it('to give it now it needs a day; kept here it does not, and everything goes together', async () => {
    const ready = ['a', 'b'].map((id) => ({
      id,
      what: 'Coat',
      how_many: 1,
      status: 'ready',
      colors: ['Red'],
      offered_at: '2027-01-01T17:00:00Z',
      pictures: [],
    }));
    const io = giver({ myGifts: async () => ready, sendReady: vi.fn(async () => ({ ok: true })) });
    await act(async () => root.render(<GiveClothes io={io} signedIn />));
    await type(field('What is it?'), 'Hat');
    await type(field('Bring it which day?'), '');
    expect(button(/I am giving this/).disabled).toBe(true);
    await press(button(/^Keep it here/));
    expect(io.offerClothes.mock.calls[0][0]).toMatchObject({ what: 'Hat', later: true, day: '', clock: '' });
    await press(button(/^Send all 2$/));
    expect(io.sendReady).toHaveBeenCalledWith(
      ['a', 'b'],
      expect.objectContaining({ how: 'dropped_off', where: 'The church', day: expect.stringMatching(/^\d{4}-/) })
    );
  });
  it('takes as many pictures as there are', async () => {
    URL.createObjectURL = () => 'blob:x';
    URL.revokeObjectURL = () => {};
    await act(async () => root.render(<GiveClothes io={giver()} signedIn />));
    const pick = box.querySelector('input[type=file][multiple]');
    Object.defineProperty(pick, 'files', { value: Array.from({ length: 15 }, (_, i) => new File(['x'], `${i}.jpg`)) });
    await act(async () => pick.dispatchEvent(new Event('change', { bubbles: true })));
    expect(box.textContent).toContain('15 pictures so far');
    expect(box.textContent).not.toContain('Up to 6');
  });
});

describe('the colors', () => {
  it('a new color stays on the list for whoever runs it', async () => {
    const keepChoices = vi.fn(async () => ({ ok: true, at: 'x' }));
    await act(async () => root.render(<GiveClothes io={giver({ keepChoices })} signedIn />));
    await press(button(/^Add a color$/));
    await type(field('The new color'), 'Teal');
    await press(button(/^Add it$/));
    expect(keepChoices.mock.calls[0][0].choices.colors).toContain('Teal');
    expect(button(/^Teal$/).getAttribute('aria-pressed')).toBe('true');
  });
  it('an older list with no colors shows the standard ones, and only colors that are there can be picked out', () => {
    expect(readChoices({ things: [{ w: 'Coat', s: 'clothes' }] }).colors).toEqual(START.colors);
    expect(withoutColor(withColor(START, 'Teal'), 'Black').colors).not.toContain('Black');
    const things = [
      { what: 'Coat', who_for: 'men', size: '', colors: ['Red'] },
      { what: 'Hat', who_for: 'men', size: '' },
    ];
    expect(colorsOf(things)).toEqual(['Red']);
    expect(lookFor(things, { color: 'Red' })).toHaveLength(1);
    expect(lookFor(things, { words: 'red coat' })).toHaveLength(1);
  });
});

describe('the people', () => {
  it('a nickname alone is a name, and the same person is kept once', async () => {
    expect(fullName({ first_name: '', last_name: '', nickname: 'Smoke' })).toBe('Smoke');
    expect(callName({ first_name: '', nickname: 'Smoke' })).toBe('Smoke');
    const onThem = vi.fn();
    const onSave = vi.fn(async () => {});
    const people = [{ id: 'p1', first_name: '', last_name: '', nickname: 'Smoke', place: 'Downtown' }];
    await act(async () => root.render(<PersonForm people={people} onThem={onThem} saveWords="Save them" onSave={onSave} onCancel={() => {}} />));
    expect(button(/Save them/).disabled).toBe(true);
    await type(field('Nickname'), 'smoke');
    expect(button(/Save them/).disabled).toBe(false);
    await press(button(/Downtown/));
    expect(onThem).toHaveBeenCalledWith('p1');
    await press(button(/^From our church$/));
    await press(button(/Save them/));
    expect(onSave.mock.calls[0][0]).toMatchObject({ first_name: '', nickname: 'smoke', from_church: true, street: '' });
  });
  it('two people with one first name and different last names are two people', () =>
    expect(maybeThem([{ first_name: 'Ann', last_name: 'One' }], { first_name: 'Ann', last_name: 'Two' })).toEqual([]));
});

describe('what we gave out', () => {
  const had = {
    came: [{ came_on: '2027-01-01', how_many: 40 }],
    people: [
      { id: 'n', from_church: false },
      { id: 'm', from_church: true },
    ],
    given: [
      { neighbor_id: 'n', what: 'Jacket', how_many: 30, given_on: '2027-01-01' },
      { neighbor_id: 'n', what: 'jackets', how_many: 20, given_on: '2026-12-29' },
      { neighbor_id: 'm', what: 'Dress', how_many: 1, given_on: '2026-12-01' },
    ],
    takes: [
      { name: 'Mia', what: 'Hat', how_many: 2, status: 'has-it', done_at: '2027-01-01T18:00:00Z', church: true },
      { name: 'Jo', what: 'Hat', how_many: 9, status: 'wants' },
    ],
  };
  it('thirty jackets today, fifty this week, and the store counts once it is picked up', () => {
    const s = stretches('2027-01-01');
    expect(s).toMatchObject({ week: '2026-12-27', month: '2027-01-01', year: '2027-01-01' });
    const day = gaveOut(had, s.today, '2027-01-01');
    expect(day).toMatchObject({ n: 32, community: 30, church: 2, people: 2, came: 40 });
    expect(gaveOut(had, s.week, '2027-01-01').things[0]).toMatchObject({ what: 'Jacket', n: 50 });
    expect(gaveOut(had, s.all, '2027-01-01').n).toBe(53);
    expect(recordWords(day, 'Today')).toBe('Today: we gave out 32 things to 2 people, 30 to the community and 2 in our church. Jacket: 30, Hat: 2.');
  });
});

describe('the ministry', () => {
  it('a note is spoken and kept, about a person or the work', async () => {
    const io = { lookAt: async () => ({}), addNote: vi.fn(async () => ({ ok: true })) };
    const run = async (go) => go();
    await act(async () => root.render(<Notes io={io} church="c" notes={[]} people={[]} run={run} now="2027-01-01" />));
    expect(button(/Keep this note/).disabled).toBe(true);
    await act(async () => mic.say('We ran out of'));
    await press(button(/Keep this note/));
    expect(io.addNote.mock.calls[0].slice(0, 2)).toEqual(['c', { body: 'We ran out of', noted_on: '2027-01-01', neighbor_id: null }]);
  });
  it('decides where a thing goes, whatever the giver asked', async () => {
    const t = {
      id: 't',
      what: 'Coat',
      who_for: 'men',
      size: 'L',
      colors: ['Red'],
      how_many: 2,
      how_came: 'dropped_off',
      from_who: '',
      note: '',
      came_on: '2027-01-01',
      pictures: [],
    };
    const io = {
      readClothes: async () => ({
        ok: true,
        church: 'c',
        came: [t],
        people: [],
        given: [],
        gifts: [],
        takes: [],
        firsts: [],
        notes: [],
        shows: [{ thing: 't', shown: 'church-first', wish: 'church-first' }],
      }),
      lookAt: async () => ({}),
      showIt: vi.fn(async () => ({ ok: true })),
    };
    await act(async () => root.render(<ClothesMinistry io={io} mine={giver()} now="2027-01-01" />));
    await press(button(/^What came in$/));
    expect(box.textContent).toContain('asked for: our church first, then the community');
    await press(button(/^Not in the store/));
    expect(io.showIt).toHaveBeenCalledWith({ thing: 't' }, 'ministry');
  });
});
