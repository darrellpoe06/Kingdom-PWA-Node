// How people sign in, and which way works (DR-2657). Made-up people.
import { describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
vi.mock('../lib/supabase.js', () => ({ default: {} }));
import HowPeopleSignIn, { inShort } from '../components/HowPeopleSignIn.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const ways = [
  { way: 'phone', people: 8, in: 20, not: 10, last: '2027-01-01T18:00:00Z' },
  { way: 'google', people: 1, in: 1, not: 0, last: '2027-01-01T18:00:00Z' },
];
const show = async (r) => {
  const box = document.createElement('div');
  const root = createRoot(box);
  await act(async () => root.render(<HowPeopleSignIn load={async () => r} />));
  return box;
};
describe('how people sign in', () => {
  it('says what most use and where the trouble is', () => {
    expect(inShort(ways)).toBe(
      'Most people use cell number and pin: 8 people. Cell number and PIN has the most trouble: 10 of 30 tries did not get in.'.replace('and pin', 'and PIN')
    );
    expect(inShort([])).toMatch(/Nobody/);
  });
  it('shows every way and every person', async () => {
    const box = await show({
      data: {
        ways,
        people: [
          {
            name: 'Ann Test',
            ways: [
              { way: 'phone', in: 2, not: 1 },
              { way: 'google', in: 1, not: 0 },
            ],
          },
        ],
      },
    });
    expect(box.querySelectorAll('[data-testid="sign-in-way"]').length).toBe(2);
    expect(box.querySelector('[data-testid="sign-in-person"]').textContent).toBe('Ann Test: Cell number and PIN 2 times (1 try did not get in); Google 1 time');
  });
  it('PROVEN TO CATCH: nobody else sees it, and a failed read never says nobody signs in', async () => {
    expect((await show({ data: null })).textContent).toBe('');
    expect((await show({ bad: true })).textContent).toMatch(/could not be read/);
  });
});
