// A title, a first name and a last name, kept once and used everywhere (DR-2457).
// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { byLastName, splitName } from '../lib/person-name.js';
import { wholeName } from '../components/TwoNames.jsx';
import PersonNameForm from '../components/PersonNameForm.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let box;
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
});
const draw = async (p) => {
  box = document.createElement('div');
  document.body.replaceChildren(box);
  root = createRoot(box);
  await act(async () => root.render(<PersonNameForm {...p} />));
};
const values = () => [...box.querySelectorAll('select, input')].map((x) => x.value);

describe('the first guess at a name', () => {
  it.each([
    ['Deacon Sam Hill', 'Deacon', 'Sam', 'Hill'],
    ['assistant pastor Lee Park', 'Assistant Pastor', 'Lee', 'Park'],
    ['Mary Ann Hill', '', 'Mary Ann', 'Hill'],
    ['Sam Van Dyke', '', 'Sam', 'Van Dyke'],
    ['Sam Hill Jr.', '', 'Sam', 'Hill Jr.'],
    ['Sam', '', 'Sam', ''],
    ['Bishop', '', 'Bishop', ''],
    ['', '', '', ''],
  ])('%s', (written, title, first, last) => {
    expect(splitName(written)).toEqual({ title, first, last });
  });
});

describe('the church’s list', () => {
  it('goes by last name, by what was kept before what was guessed', () => {
    const people = [
      { userId: '1', displayName: 'Sam Young' },
      { userId: '2', displayName: 'Lee' },
      { userId: '3', displayName: 'Ann Zeal' },
    ];
    const kept = { 3: { first: 'Ann', last: 'Abel' } };
    expect([...people].sort(byLastName(kept)).map((p) => p.userId)).toEqual(['3', '2', '1']);
  });
});

describe('the office writes a name', () => {
  it('says it is a guess, and saves the three parts', async () => {
    const onSave = vi.fn(async () => ({ shown: 'Deacon Sam Hill' }));
    await draw({ name: 'Deacon Sam Hill', onSave });
    expect(values()).toEqual(['Deacon', 'Sam', 'Hill']);
    expect(box.textContent).toContain('This is a guess');
    await act(async () => box.querySelector('button').click());
    expect(onSave).toHaveBeenCalledWith({ title: 'Deacon', first: 'Sam', last: 'Hill' });
    expect(box.textContent).toContain('Every ministry now says Deacon Sam Hill');
  });
  it('shows what was kept, and says plainly when it did not save', async () => {
    await draw({ name: 'x', kept: { title: 'Elder', first: 'Sam', last: 'Hill' }, onSave: async () => ({ problem: 'That did not save.' }) });
    expect(values()).toEqual(['Elder', 'Sam', 'Hill']);
    expect(box.textContent).not.toContain('This is a guess');
    await act(async () => box.querySelector('button').click());
    expect(box.textContent).toContain('That did not save.');
  });
});

it('a new account sends the whole name', () => {
  expect(wholeName({ name: ' Sam ', last: 'Hill' })).toBe('Sam Hill');
  expect(wholeName({ name: 'Sam', last: '' })).toBe('Sam');
});
