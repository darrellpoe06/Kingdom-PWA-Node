// @vitest-environment jsdom
// =============================================================================
// Course page: Pictures or List, in any order (Darrell 2026-11-25: "Is there a
// list view also?... so we can choose chronological or this look").
// =============================================================================
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import CourseLessonsView, { orderCourseItems, COURSE_VIEW_KEY } from '../components/learn-studio/CourseLessonsView.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const items = [
  { lesson: { id: 'a', title: 'Zebra' }, p: { displayTitle: 'Zebra', number: 1 } },
  { lesson: { id: 'b', title: 'Apple' }, p: { displayTitle: 'Apple', number: 2 } },
  { lesson: { id: 'c', title: 'Mango' }, p: { displayTitle: 'Mango', number: 3 } },
];
let container, root;
beforeEach(() => {
  window.localStorage.clear();
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});
const q = (id) => container.querySelector(`[data-testid="${id}"]`);
const click = (el) => act(() => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const mount = (onOpen = vi.fn()) =>
  act(() =>
    root.render(
      createElement(CourseLessonsView, {
        title: 'Made in Time',
        items,
        onOpen,
        renderPictures: (rows) => createElement('div', { 'data-testid': 'pictures' }, rows.map((r) => r.lesson.id).join(',')),
      })
    )
  );

describe('orderCourseItems', () => {
  it('keeps the course order by default and keeps each lesson its own number in every order', () => {
    expect(orderCourseItems(items).map((x) => [x.lesson.id, x.n])).toEqual([
      ['a', 1],
      ['b', 2],
      ['c', 3],
    ]);
    expect(orderCourseItems(items, 'newest').map((x) => x.lesson.id)).toEqual(['c', 'b', 'a']);
    expect(orderCourseItems(items, 'az').map((x) => [x.lesson.id, x.n])).toEqual([
      ['b', 2],
      ['c', 3],
      ['a', 1],
    ]);
    expect(orderCourseItems(items, 'za').map((x) => x.lesson.id)).toEqual(['a', 'c', 'b']);
    expect(orderCourseItems(null)).toEqual([]);
  });
});

describe('the course page switch', () => {
  it('opens on Pictures, switches to a numbered List of every lesson, and remembers the choice on this device', () => {
    mount();
    expect(q('course-lessons-view').getAttribute('data-view')).toBe('pictures');
    expect(q('pictures').textContent).toBe('a,b,c');
    click(q('course-view-list'));
    expect(q('pictures')).toBeNull();
    expect([...q('course-list').querySelectorAll('li')].map((li) => li.textContent)).toEqual(['1Zebra▶', '2Apple▶', '3Mango▶']);
    expect(q('course-view-list').getAttribute('aria-pressed')).toBe('true');
    expect(window.localStorage.getItem(COURSE_VIEW_KEY)).toBe('list');
    act(() => root.unmount());
    root = createRoot(container);
    mount();
    expect(q('course-lessons-view').getAttribute('data-view')).toBe('list');
  });
  it('the order applies to both looks, and a list row opens that lesson', () => {
    const onOpen = vi.fn();
    mount(onOpen);
    const sel = q('course-view-order');
    act(() => {
      sel.value = 'title';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(q('pictures').textContent).toBe('b,c,a');
    click(q('course-view-list'));
    click(q('course-row-c'));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onOpen.mock.calls[0][0].lesson.id).toBe('c');
  });

  // Darrell 2026-12-01, on a course list set to Newest first: "Needs to keep our last choices... make sense?"
  // The pick is kept per course in the classic page's own store (DR-0626), one sorter for every list (DR-1775).
  it('the last order chosen is kept for the course (DR-1775): it opens again in Z to A, and Pictures | List still holds', () => {
    mount();
    const sel = q('course-view-order');
    act(() => {
      sel.value = 'title-desc';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    click(q('course-view-list'));
    expect(JSON.parse(window.localStorage.getItem('poetech.learn.lessonOrder.v1'))['Made in Time']).toBe('title-desc');
    act(() => root.unmount());
    root = createRoot(container);
    mount();
    expect(q('course-view-order').value).toBe('title-desc');
    expect(q('course-view-list').getAttribute('aria-pressed')).toBe('true');
    click(q('course-view-pictures'));
    expect(q('pictures').textContent).toBe('a,c,b');
  });

  it('a kept order this course does not offer opens in course order, and the choice is not lost', () => {
    window.localStorage.setItem('poetech.learn.lessonOrder.v1', JSON.stringify({ 'Made in Time': 'divisions' }));
    mount();
    expect(q('course-view-order').value).toBe('course');
    expect(q('pictures').textContent).toBe('a,b,c');
    expect(JSON.parse(window.localStorage.getItem('poetech.learn.lessonOrder.v1'))['Made in Time']).toBe('divisions');
  });
});

// The switch on the REAL course page: LearnStudio opened on a course shows it, and List lists that course.
describe('on the Learn Studio course page', () => {
  it('a course opened in Learn Studio carries the Pictures | List switch, and List shows its lessons in course order', async () => {
    const { default: LearnStudio } = await import('../components/learn-studio/LearnStudio.jsx');
    const { presentationIndex } = await import('../lib/learn-presentation/presentation.js');
    const course = {
      key: 'demo',
      meta: { key: 'demo', title: 'Demo Course', category: 'Faith' },
      schedule: [
        { id: 'd1', title: 'First lesson', lesson: 'One. Two.' },
        { id: 'd2', title: 'Second lesson', lesson: 'Three. Four.' },
      ],
    };
    await act(async () => {
      root.render(
        createElement(LearnStudio, {
          courses: [course],
          index: presentationIndex([]),
          preview: true,
          initialCourse: 'demo',
          onRead: () => {},
          onListen: () => {},
          onVersion: () => {},
          onExit: () => {},
        })
      );
    });
    expect(q('course-lessons-view')).toBeTruthy();
    click(q('course-view-list'));
    expect([...q('course-list').querySelectorAll('.ls-inorder-t')].map((e) => e.firstChild.textContent)).toEqual(['First lesson', 'Second lesson']);
    // The cold import of the whole Learn Studio tree is most of this test's time (~17 s on a loaded runner).
  }, 60000);
});

// Darrell 2026-11-26, on a course page that opened in words: "Fix learn!!! Images at the top of the page remember?"
describe('the course page: the sorter on top, then its pictures', () => {
  // DR-1775 (Darrell 2026-12-01: "The sorter is still at the bottom of the pages?!... Why would it ever?!").
  it('the sorter sits above the lessons in Pictures too, never after them; a device that chose List before opens in Pictures once', () => {
    window.localStorage.setItem('poe-learn-course-view', 'list'); // the old key: no longer holds a device in words
    mount();
    const view = q('course-lessons-view');
    expect(view.getAttribute('data-view')).toBe('pictures');
    expect(q('course-view-order').compareDocumentPosition(q('pictures')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(q('course-view-list').compareDocumentPosition(q('pictures')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
