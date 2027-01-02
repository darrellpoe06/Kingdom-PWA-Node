// @vitest-environment jsdom
// Who hearted a lesson, by name, and what others hearted that I have not (DR-2670). Made-up people.
import React, { act } from 'react';
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const H = vi.hoisted(() => ({ liked: [], who: [], whoFails: false, shown: true, calls: [] }));
vi.mock('../lib/supabase.js', async (real) => ({
  ...(await real()),
  supabase: {
    rpc: async (name, a) => {
      H.calls.push([name, a]);
      if (name === 'liked') return { data: H.liked, error: null };
      if (name === 'hearted_by') return H.whoFails ? { data: null, error: { message: 'could not find the function' } } : { data: H.who, error: null };
      if (name === 'my_heart_name') {
        if (a.p_shown !== null) H.shown = a.p_shown;
        return { data: H.shown, error: null };
      }
      return { data: { id: a.p_id, likes: 4, mine: true, my_key: 'love', kinds: { love: 4 } }, error: null };
    },
  },
}));
const { default: LatestLessons } = await import('../components/LatestLessons.jsx');
const { default: LikeButton } = await import('../components/LikeButton.jsx');
const { resetLikes, othersLiked, namesLine, ALL_SORTS } = await import('../lib/likes.js');

const course = { key: 'c', meta: { title: 'C' }, schedule: ['l1', 'l2', 'l3', 'l4'].map((id, i) => ({ id, title: id, added: `2026-12-0${i + 1}` })) };
let root, box;
const show = async (el) => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(el));
  await act(async () => {});
};
const q = (id) => box.querySelector(`[data-testid="${id}"]`);
const tap = (el) => act(async () => el.click());
const ids = () => [...box.querySelectorAll('li[data-lesson-id]')].map((x) => x.getAttribute('data-lesson-id'));
beforeEach(() => {
  resetLikes();
  localStorage.clear();
  Object.assign(H, { whoFails: false, shown: true, calls: [] });
  H.liked = [
    { id: 'c/l1', likes: 2, mine: true, my_key: 'love', kinds: { love: 2 } },
    { id: 'c/l2', likes: 1, mine: false, my_key: null, kinds: { love: 1 } },
    { id: 'c/l3', likes: 3, mine: false, my_key: null, kinds: { love: 2, lion: 1 } },
  ];
  H.who = [
    {
      id: 'c/l3',
      names: [
        { name: 'Ann Lee', key: 'love' },
        { name: 'Bo Cole', key: 'lion' },
      ],
      more: 1,
    },
  ];
});
afterEach(async () => {
  await act(async () => root.unmount());
  box.remove();
});

describe('what other people hearted that I have not', () => {
  it('is the fourth choice, the most of their hearts first, and none of mine', async () => {
    expect(ALL_SORTS.map((s) => s.label)).toEqual(['Newest', 'Most hearts', 'Your hearts', 'Others’ hearts']);
    await show(<LatestLessons courses={[course]} onOpen={() => {}} />);
    await tap(q('all-sort-others'));
    expect(ids()).toEqual(['l3', 'l2']);
    expect(box.textContent).toMatch(/Others’ hearts · every course · 2/);
    expect(localStorage.getItem('poe-learn-all-sort')).toBe('others');
  });
  it('one I heart from that list stays under my finger, and is gone the next time it is picked', async () => {
    await show(<LatestLessons courses={[course]} onOpen={() => {}} />);
    await tap(q('all-sort-others'));
    await tap(box.querySelector('li[data-lesson-id="l3"] [data-testid="like-button"]'));
    expect(ids()).toEqual(['l3', 'l2']);
    await tap(q('all-sort-others'));
    expect(ids()).toEqual(['l2']);
  });
  it('says so when there is nothing in it', async () => {
    H.liked = H.liked.slice(0, 1);
    await show(<LatestLessons courses={[course]} onOpen={() => {}} />);
    await tap(q('all-sort-others'));
    expect(q('no-hearts').textContent).toMatch(/Nobody else/);
  });
  it('never counts my own wrestling as somebody else’s heart', () => {
    expect(othersLiked({ a: { likes: 1, mine: true, key: 'love' }, b: { likes: 1, mine: false }, c: { likes: 0, mine: true, key: 'thumbs-down' } })).toEqual([
      'b',
    ]);
  });
});

describe('who hearted it', () => {
  it('is named under the lesson, and a tap shows everybody and how each felt', async () => {
    await show(<LatestLessons courses={[course]} onOpen={() => {}} />);
    const lines = [...box.querySelectorAll('[data-testid="hearted-by"]')];
    expect(lines).toHaveLength(1);
    expect(lines[0].closest('li').getAttribute('data-lesson-id')).toBe('l3');
    expect(lines[0].textContent).toBe('Ann Lee, Bo Cole and 1 more hearted this');
    await tap(lines[0].querySelector('button'));
    await act(async () => {});
    expect([...lines[0].querySelectorAll('li')].map((x) => x.textContent.trim())).toEqual(['Ann Lee', 'Bo Cole Lion of Judah', 'And 1 more person']);
  });
  it('is on the lesson itself, where my own name can be turned off', async () => {
    await show(<LikeButton id="c/l3" />);
    await tap(q('hearted-by').querySelector('button'));
    await act(async () => {});
    expect(q('heart-name-shown').checked).toBe(true);
    await tap(q('heart-name-shown'));
    expect(H.calls.at(-1)).toEqual(['my_heart_name', { p_shown: false }]);
    expect(q('heart-name-shown').checked).toBe(false);
  });
  it('nobody is named when the database will not say, and the count stands', async () => {
    H.whoFails = true;
    await show(<LikeButton id="c/l3" />);
    expect(q('hearted-by')).toBe(null);
    expect(q('like-count').textContent).toBe('3 likes');
  });
  it('reads as a person would say it', () => {
    const n = (...names) => names.map((name) => ({ name }));
    expect(namesLine({ names: n('Ann'), more: 0 })).toBe('Ann hearted this');
    expect(namesLine({ names: n('Ann', 'Bo'), more: 0 })).toBe('Ann and Bo hearted this');
    expect(namesLine({ names: n('Ann', 'Bo', 'Cy'), more: 2 })).toBe('Ann, Bo and 3 more hearted this');
    expect(namesLine({ names: n('Ann'), more: 1 })).toBe('Ann and 1 more hearted this');
    expect(namesLine({ names: [], more: 4 })).toBe('');
  });
});
