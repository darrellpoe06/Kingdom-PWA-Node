// @vitest-environment jsdom
// DR-2644 — nothing the clothes ministry wrote down is ever erased. Made-up people.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TakenOff, { offWords } from '../components/clothes/TakenOff.jsx';
import TheList from '../components/clothes/TheList.jsx';
import { START, missingFromStart, withoutThing } from '../lib/clothes-choices.js';

let host, root;
const button = (words) => [...host.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.textContent).trim() === words);
const press = (words) => act(async () => button(words).click());
const show = (el) => act(async () => root.render(el));
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const COAT = {
  id: 'o1',
  kind: 'came',
  off_at: '2027-01-01T16:38:00Z',
  off_by: 'Deacon Dan',
  was: { what: 'Coat', how_many: 2, who_for: 'men', size: 'L', came_on: '2026-12-30' },
};
const GAVE = {
  id: 'o2',
  kind: 'given',
  off_at: '2026-12-31T16:38:00Z',
  back_at: '2027-01-01T18:00:00Z',
  back_by: 'Office Ann',
  who: 'Ruth',
  was: { what: 'Hat', how_many: 1, given_on: '2026-12-30' },
};

describe('the list', () => {
  it('asks before one comes off, and Keep it keeps it', async () => {
    const keepChoices = vi.fn(async () => ({ ok: true, at: 't1' }));
    await show(<TheList io={{ loadChoices: async () => ({ ok: true, choices: START, at: null, church: 'c' }), keepChoices }} />);
    await press('Take Hat off the list');
    expect(keepChoices).not.toHaveBeenCalled();
    await press('Keep it');
    expect(keepChoices).not.toHaveBeenCalled();
    expect(button('Take Hat off the list')).toBeTruthy();
  });
});

describe('taken off', () => {
  const choices = withoutThing(START, 'Scarf');
  const io = () => ({
    loadChoices: async () => ({ ok: true, choices, at: 't0', church: 'c' }),
    keepChoices: vi.fn(async () => ({ ok: true, at: 't1' })),
    takenOff: vi.fn(async () => ({ ok: true, data: [COAT, GAVE] })),
    putBack: vi.fn(async () => ({ ok: true })),
  });
  it('says what it was, who took it off and when, and one tap puts it back', async () => {
    const roads = io();
    const onBack = vi.fn();
    await show(<TakenOff io={roads} onBack={onBack} />);
    expect(host.textContent).toContain('2 · Coat · Men · size L, came Dec 30, 2026');
    expect(host.textContent).toContain('Taken off Jan 1, 2027 by Deacon Dan.');
    expect(host.textContent).toContain('Put back Jan 1, 2027 by Office Ann.');
    expect(button(`Put back ${offWords(GAVE)}`)).toBeUndefined();
    await press(`Put back ${offWords(COAT)}`);
    expect(roads.putBack).toHaveBeenCalledWith('o1');
    expect(onBack).toHaveBeenCalled();
    expect(host.querySelector('[role="status"]').textContent).toBe('Coat is back.');
  });
  it('what came off before a record was kept can go back too', async () => {
    expect(missingFromStart(choices)).toEqual([{ w: 'Scarf', s: 'one' }]);
    const roads = io();
    await show(<TakenOff io={roads} />);
    await press('Put back Scarf');
    expect(roads.keepChoices.mock.calls[0][0].choices.things.at(-1)).toEqual({ w: 'Scarf', s: 'one' });
  });
  it('a list that will not open says so and loses nothing', async () => {
    await show(<TakenOff io={{ ...io(), takenOff: async () => ({ ok: false }) }} />);
    expect(host.textContent).toContain('Nothing is lost.');
  });
});
