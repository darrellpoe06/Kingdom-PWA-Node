// @vitest-environment jsdom
// =============================================================================
// Like a lesson, see what is liked most, and get back to the list (DR-2379)
// =============================================================================
// Darrell's family, 2026-12-25: "Is there a way to add a like button to the lessons?"
// Darrell: "it's there users can't tell", "see what others like the most", and "at the
// bottom of the lessons... we need to be able to go to the list again".
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const H = vi.hoisted(() => ({ rows: [], fail: null, calls: [] }));
vi.mock('../lib/supabase.js', async (real) => {
  const client = {
    rpc: async (name, a) => {
      H.calls.push([name, a]);
      if (name === 'liked') return { data: H.rows, error: null };
      return H.fail
        ? { data: null, error: H.fail }
        : {
            data: { id: a.p_id, likes: a.p_key ? 6 : 5, mine: !!a.p_key, my_key: a.p_key, kinds: a.p_key ? { like: 5, [a.p_key]: 1 } : { like: 5 } },
            error: null,
          };
    },
  };
  return { ...(await real()), supabase: client };
});
vi.mock('../components/AuthModal.jsx', () => ({
  default: ({ onSignedIn }) => createElement('button', { 'data-testid': 'sign-in', onClick: () => onSignedIn({}) }, 'sign in'),
}));
const { default: LikeButton, useDoubleTapLike } = await import('../components/LikeButton.jsx');
const { default: LessonNav } = await import('../components/learn-studio/LessonNav.jsx');
const { resetLikes, mostLiked, loadLikes, withReaction } = await import('../lib/likes.js');
const { REACTION_KEYS } = await import('../lib/reactions.js');
const { sortLessons, courseOrders } = await import('../lib/lesson-order.js');
const { likedRecordsFirst } = await import('../components/GovernanceQueue.jsx');

let root;
let box;
const show = async (el) => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(el));
  await act(async () => {
    await new Promise((r) => {
      setTimeout(r, 0);
    });
  });
};
const q = (id) => box.querySelector(`[data-testid="${id}"]`);
beforeEach(() => {
  H.rows = [{ id: 'c/ll2-b', likes: 5, mine: false }];
  H.fail = null;
  H.calls = [];
  resetLikes();
});
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  document.body.innerHTML = '';
});

const hold = async (el, to) => {
  const ev = (t, x) => new MouseEvent(t, { bubbles: true, cancelable: true, clientX: x, clientY: 1 });
  await act(async () => el.dispatchEvent(ev('pointerdown', 1)));
  await act(async () => {
    await new Promise((r) => {
      setTimeout(r, 420);
    });
  });
  if (!to) return;
  document.elementFromPoint = () => document.querySelector(`[data-rx="${to}"]`);
  await act(async () => el.dispatchEvent(ev('pointermove', 9)));
  await act(async () => el.dispatchEvent(ev('pointerup', 9)));
};
const heart = () => q('like-button');
const count = () => q('like-count').textContent;
const lastSent = () => H.calls.filter(([n]) => n === 'react_to').at(-1)[1];

describe('the heart', () => {
  it('one tap fills it and says You and 5 others; another takes it back', async () => {
    await show(createElement(LikeButton, { id: 'c/ll2-b' }));
    expect(q('like-say').textContent).toBe('Like');
    expect(count()).toBe('5 likes');
    await act(async () => heart().click());
    expect(heart().getAttribute('aria-pressed')).toBe('true');
    expect(count()).toBe('You and 5 others');
    expect(lastSent()).toEqual({ p_kind: 'lesson', p_id: 'c/ll2-b', p_key: 'love' });
    await act(async () => heart().click());
    expect(count()).toBe('5 likes');
    expect(lastSent().p_key).toBe(null);
  });
  it('hold it, slide to the Lion of Judah, let go', async () => {
    await show(createElement(LikeButton, { id: 'c/ll2-b' }));
    await hold(heart(), 'lion');
    await act(async () => heart().click()); // the click a phone sends after the finger lifts
    expect(lastSent().p_key).toBe('lion');
    expect(q('like-say').textContent).toBe('Lion of Judah');
    expect(document.querySelector('[data-testid="rx-tray"]')).toBe(null);
  });
  it('the plus opens the same row, and All holds every reaction the app has, each named', async () => {
    await show(createElement(LikeButton, { id: 'c/ll2-b' }));
    await act(async () => q('like-more').click());
    await act(async () => document.querySelector('[data-rx="all"]').click());
    const tray = document.querySelector('[data-testid="rx-tray"]');
    expect([...tray.querySelectorAll('[data-rx]')].map((b) => b.getAttribute('data-rx')).sort()).toEqual([...REACTION_KEYS].sort());
    await act(async () => tray.querySelector('[data-rx="lamb"]').focus());
    expect(tray.textContent).toContain('Behold the Lamb of God');
    await act(async () => tray.querySelector('[data-rx="lamb"]').click());
    expect(lastSent().p_key).toBe('lamb');
  });
  it('a like the server did not take is put back, and says so', async () => {
    H.fail = { message: 'down' };
    await show(createElement(LikeButton, { id: 'c/ll2-b' }));
    await act(async () => heart().click());
    expect(count()).toBe('5 likes');
    expect(box.textContent).toMatch(/did not save/);
  });
  it('signed out, the tap opens the sign-in and then keeps what was meant', async () => {
    H.fail = { message: 'sign-in-required' };
    await show(createElement(LikeButton, { id: 'c/ll2-b' }));
    await act(async () => heart().click());
    H.fail = null;
    await act(async () => document.querySelector('[data-testid="sign-in"]').click());
    await act(async () => {});
    expect(count()).toBe('You and 5 others');
  });
  it('double-tapping the picture likes it once, and never takes it back', async () => {
    const Pic = () => {
      const t = useDoubleTapLike('c/ll2-b');
      return createElement('div', { 'data-testid': 'pic', onDoubleClick: t.onDoubleClick }, t.burst);
    };
    await show(createElement(Pic));
    const twice = () => act(async () => q('pic').dispatchEvent(new MouseEvent('dblclick', { bubbles: true })));
    await twice();
    await twice();
    expect(H.calls.filter(([n]) => n === 'react_to')).toHaveLength(1);
    expect(q('like-burst')).toBeTruthy();
  });
  it('wrestling with it is kept and shown, and is not counted as a like', () => {
    const r = withReaction({ likes: 2, mine: true, key: 'love', kinds: { love: 2 } }, 'thumbs-down');
    expect(r).toEqual({ likes: 1, mine: true, key: 'thumbs-down', kinds: { love: 1, 'thumbs-down': 1 } });
  });
  it('a lesson card holds the heart beside its own button, never inside it', async () => {
    await show(createElement('div', null, createElement(LikeButton, { id: 'c/ll2-b', look: 'card' })));
    expect(count()).toBe('5');
    expect(heart().closest('button button')).toBe(null);
  });
});

describe('what is liked most', () => {
  const lessons = ['ll1-a', 'll2-b', 'll3-c'].map((id) => ({ id, title: id }));
  it('is an order every list offers, and puts the most hearts first', async () => {
    expect(courseOrders(lessons).find((o) => o.key === 'liked').label).toBe('Most hearts');
    await loadLikes('lesson');
    expect(sortLessons(lessons, 'liked', { courseKey: 'c' }).map((l) => l.id)).toEqual(['ll2-b', 'll3-c', 'll1-a']);
  });
  it('All Lessons sorts by newest, most hearts, or your own, and remembers it', async () => {
    H.rows = [{ id: 'c/ll2-b', likes: 5, mine: false }, { id: 'c/ll1-a', likes: 9, mine: true }];
    const { default: LatestLessons } = await import('../components/LatestLessons.jsx');
    const course = { key: 'c', meta: { title: 'C' }, schedule: ['ll1-a', 'll2-b', 'll3-c'].map((id, i) => ({ id, title: id, added: `2026-12-0${i + 1}` })) };
    await show(createElement(LatestLessons, { courses: [course], onOpen: () => {} }));
    const ids = () => [...box.querySelectorAll('li[data-lesson-id]')].map((x) => x.getAttribute('data-lesson-id'));
    expect(ids()).toEqual(['ll3-c', 'll2-b', 'll1-a']);
    await act(async () => q('all-sort-hearts').click());
    expect(ids()).toEqual(['ll1-a', 'll2-b']);
    await act(async () => q('all-sort-mine').click());
    expect(ids()).toEqual(['ll1-a']);
    expect(localStorage.getItem('poe-learn-all-sort')).toBe('mine');
    localStorage.clear();
  });
  it('a tap leaves no square on a touch screen: the ring is for a keyboard and a TV remote', async () => {
    const { readFileSync } = await import('node:fs');
    expect(readFileSync('src/index.css', 'utf8')).toMatch(/@media \(pointer: coarse\) \{\s*:focus:not\(:focus-visible\) \{\s*outline: none !important;/);
    await show(createElement(LikeButton, { id: 'c/ll2-b', look: 'card' }));
    expect(q('like-button').className).not.toMatch(/(^|\s)focus:outline/);
  });
  it('lists only what somebody likes, most first, and works for decisions too', () => {
    const rows = { x: { likes: 1 }, y: { likes: 4 }, z: { likes: 0 } };
    expect(mostLiked(rows)).toEqual(['y', 'x']);
    expect(likedRecordsFirst([{ id: 'z' }, { id: 'x' }, { id: 'y' }], rows).map((d) => d.id)).toEqual(['y', 'x', 'z']);
  });
});

describe('the end of a lesson', () => {
  it('goes back to this course’s list, or to every lesson, beside previous and next', async () => {
    const course = vi.fn();
    const all = vi.fn();
    const open = vi.fn();
    await show(
      createElement(LessonNav, {
        next: { courseKey: 'c', lessonId: 'n', title: 'Next one' },
        onOpen: open,
        courseTitle: 'Living Lessons',
        onCourseList: course,
        onAllLessons: all,
      })
    );
    expect(q('le-course-list').textContent).toMatch(/Back to the list.*Living Lessons/);
    act(() => q('le-course-list').click());
    act(() => q('le-all-lessons').click());
    act(() => q('le-next-lesson').click());
    expect(course).toHaveBeenCalledTimes(1);
    expect(all).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith('c', 'n');
  });
  it('a lesson with no neighbor still has the way back', async () => {
    await show(createElement(LessonNav, { onAllLessons: () => {} }));
    expect(q('le-all-lessons')).toBeTruthy();
  });
});

describe('courses by hearts', () => {
  it('the most hearts first, and the rest keep the order they had', async () => {
    const { byHearts } = await import('../lib/likes-store.js');
    const rows = { b: { likes: 2 }, d: { likes: 9 } };
    expect(byHearts(['a', 'b', 'c', 'd'], rows, (x) => x)).toEqual(['d', 'b', 'a', 'c']);
    expect(byHearts(['a', 'b'], undefined, (x) => x)).toEqual(['a', 'b']);
  });
});
