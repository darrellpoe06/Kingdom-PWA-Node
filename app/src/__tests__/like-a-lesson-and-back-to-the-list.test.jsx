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
      return H.fail ? { data: null, error: H.fail } : { data: a.p_on ? 6 : 5, error: null };
    },
  };
  return { ...(await real()), supabase: client };
});
vi.mock('../components/AuthModal.jsx', () => ({
  default: ({ onSignedIn }) => createElement('button', { 'data-testid': 'sign-in', onClick: () => onSignedIn({}) }, 'sign in'),
}));
const { default: LikeButton } = await import('../components/LikeButton.jsx');
const { default: LessonNav } = await import('../components/learn-studio/LessonNav.jsx');
const { resetLikes, mostLiked, loadLikes } = await import('../lib/likes.js');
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

describe('the like button', () => {
  it('says Like in words, and how many already do', async () => {
    await show(createElement(LikeButton, { id: 'c/ll2-b' }));
    expect(q('like-button').textContent).toBe('Like5');
    expect(q('like-button').getAttribute('aria-label')).toBe('Like this lesson. 5 people like this');
    await act(async () => q('like-button').click());
    expect(q('like-button').textContent).toBe('Liked6');
    await act(async () => q('like-button').click());
    expect(q('like-button').textContent).toBe('Like5');
  });
  it('a like the server did not take is put back, and says so', async () => {
    H.fail = { message: 'down' };
    await show(createElement(LikeButton, { id: 'c/ll2-b' }));
    await act(async () => q('like-button').click());
    expect(q('like-button').textContent).toBe('Like5');
    expect(box.textContent).toMatch(/did not save/);
  });
  it('signed out, the tap opens the sign-in and then keeps the like that was meant', async () => {
    H.fail = { message: 'permission denied for function like_it' };
    await show(createElement(LikeButton, { id: 'c/ll2-b' }));
    await act(async () => q('like-button').click());
    H.fail = null;
    await act(async () => q('sign-in').click());
    await act(async () => {
      await new Promise((r) => {
        setTimeout(r, 0);
      });
    });
    expect(q('like-button').textContent).toBe('Liked6');
  });
});

describe('what is liked most', () => {
  const lessons = ['ll1-a', 'll2-b', 'll3-c'].map((id) => ({ id, title: id }));
  it('is an order every list offers once something is liked, and never before', async () => {
    expect(courseOrders(lessons, { courseKey: 'c' }).map((o) => o.key)).not.toContain('liked');
    await loadLikes('lesson');
    expect(courseOrders(lessons, { courseKey: 'c' }).map((o) => o.key)).toContain('liked');
    expect(sortLessons(lessons, 'liked', { courseKey: 'c' }).map((l) => l.id)).toEqual(['ll2-b', 'll3-c', 'll1-a']);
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
  it('the words on the button can be seen: the lesson page gives buttons its pale ink, and Like says its own', async () => {
    const { readFileSync } = await import('node:fs');
    const css = readFileSync('src/components/learn-studio/lesson-experience.css', 'utf8');
    expect(css).toMatch(/\.le-root button \{[^}]*color: inherit/);
    expect(css).toMatch(/\.le-root \.le-like button \{\s*color: #1a1815;/);
  });
});
