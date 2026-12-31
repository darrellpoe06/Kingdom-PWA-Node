// The people pick the movie (DR-2589): vote, take it back, ask for one, and the church looks at each first.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MovieVote from '../components/movie/MovieVote.jsx';
import MovieVoteOffice from '../components/movie/MovieVoteOffice.jsx';
import { WHY, myMark, placeOf } from '../lib/movie-vote.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box, root;
beforeEach(() => {
  window.localStorage.clear();
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});
const show = (el) => act(async () => root.render(el));
const button = (w) => [...box.querySelectorAll('button')].find((b) => b.textContent.trim() === w || b.getAttribute('aria-label') === w);
const press = (b) => act(async () => b.click());
const type = (el, value) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
const list = () => [
  { id: 'a', title: 'First One', about: '', kind: 'bible', series: false, votes: 5, mine: false },
  { id: 'b', title: 'Second One', about: 'About it', kind: 'kids', series: true, votes: 3, mine: true },
  { id: 'c', title: 'Third One', about: '', kind: 'kids', series: false, votes: 3, mine: false },
];
const make = (over = {}) => ({
  picks: vi.fn(async () => ({ ok: true, data: list() })),
  vote: vi.fn(async () => ({ ok: true, votes: 6 })),
  askFor: vi.fn(async () => ({ ok: true, state: 'asked' })),
  ...over,
});

describe('the vote', () => {
  it('shows the most wanted first, and a tie shares its place', async () => {
    await show(<MovieVote api={make()} />);
    expect([...box.querySelectorAll('ol li')].map((l) => [l.querySelector('span').textContent, l.querySelector('strong').textContent])).toEqual([
      ['1', 'First One'],
      ['2', 'Second One'],
      ['2', 'Third One'],
    ]);
    expect(placeOf(list(), list()[2])).toBe(2);
  });
  it('votes, and takes a vote back', async () => {
    const api = make();
    await show(<MovieVote api={api} />);
    await press(button('Vote for First One'));
    expect(api.vote).toHaveBeenCalledWith('a', true);
    expect(box.querySelector('[role="status"]').textContent).toBe('You voted for First One.');
    await press(button('Take back my vote for Second One'));
    expect(api.vote).toHaveBeenLastCalledWith('b', false);
  });
  it('shows one type at a time', async () => {
    await show(<MovieVote api={make()} />);
    await press(button('For children'));
    expect(box.querySelectorAll('ol li')).toHaveLength(2);
    expect(box.querySelector('ol li').textContent).toMatch(/^1Second One/);
  });
  it('asks for a movie, and says the church looks first', async () => {
    const api = make();
    await show(<MovieVote api={api} />);
    await press(button('Ask for a movie that is not here'));
    await type(box.querySelector('form input'), 'A New One');
    await type(box.querySelector('form select'), 'true');
    await press(button('Ask for it'));
    expect(api.askFor).toHaveBeenCalledWith('A New One', 'true', false);
    expect(box.querySelector('[role="status"]').textContent).toContain('The church looks at each title');
  });
  it('says so when the list cannot be reached', async () => {
    await show(<MovieVote api={make({ picks: async () => ({ ok: false, why: 'offline' }) })} />);
    expect(box.querySelector('[role="status"]').textContent).toBe(WHY.offline);
  });
  it('a phone has one mark and keeps it', () => {
    expect(myMark()).toBe(myMark());
    expect(myMark().length).toBeGreaterThanOrEqual(16);
  });
});
describe('the church looks first', () => {
  it('puts one up, turns one down, and adds its own', async () => {
    const row = (id, title, status) => ({ id, title, status, kind: 'story', series: false, about: '' });
    const api = {
      allPicks: async () => ({ ok: true, data: [row('x', 'Asked One', 'asked'), row('y', 'Up One', 'up')] }),
      changePick: vi.fn(async () => ({ ok: true })),
      addPick: vi.fn(async () => ({ ok: true })),
    };
    const changed = vi.fn();
    await show(<MovieVoteOffice api={api} onChanged={changed} />);
    await press(button('Put it on the list: Asked One'));
    expect(api.changePick).toHaveBeenCalledWith('x', { status: 'up' });
    await press(button('We showed it: Up One'));
    expect(api.changePick).toHaveBeenLastCalledWith('y', { status: 'shown' });
    await type(box.querySelector('input'), ' Ours ');
    await press([...box.querySelectorAll('button')].filter((b) => b.textContent === 'Put it on the list').pop());
    expect(api.addPick.mock.calls[0][0]).toMatchObject({ title: 'Ours', kind: 'story' });
    expect(changed).toHaveBeenCalledTimes(3);
  });
});
