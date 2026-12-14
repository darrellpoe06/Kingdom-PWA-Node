// DR-1661: "Where is the lessons!!!" The lessons are first on the Learn home,
// in order, and one tap opens the lesson in the new look.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import LearnStudioPreview from '../components/learn-studio/LearnStudioPreview.jsx';
import { orderedLessons, FIRST_ROWS } from '../components/learn-studio/LessonsInOrder.jsx';
import { learnInventory } from '../lib/learn-presentation/integrity.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const COURSES = learnInventory().map((c) => ({ key: c.key, meta: { ...(c.meta || {}), key: c.key }, schedule: c.lessons }));
const LIVING = COURSES.find((c) => c.key === 'living-lessons');
let container, root;
beforeEach(() => {
  window.speechSynthesis = { speak() {}, cancel() {}, pause() {}, resume() {}, getVoices: () => [], addEventListener() {}, removeEventListener() {} };
  window.SpeechSynthesisUtterance = class {};
  // These cases read the List look (DR-1661's numbered rows); the home now opens on Pictures
  // (learn-functions-in-new-look.test.jsx holds that default), so they pick List as a reader would.
  try {
    window.localStorage.setItem('ls-view:lesson-view-2', 'list');
    // Each case starts on a fresh device: the kept order (per course, DR-0626 / DR-1775) and course are cleared.
    window.localStorage.removeItem('poetech.learn.lessonOrder.v1');
    window.localStorage.removeItem('ls-view:lesson-course');
  } catch {
    /* no storage */
  }
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});
const click = (n) => act(() => n.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const pick = (sel, v) =>
  act(() => {
    Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set.call(sel, v);
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  });

describe('the lessons are first on the Learn home, in order (DR-1661, pictures first DR-1686)', () => {
  it('orderedLessons: in order by default, and every other order', () => {
    const rows = orderedLessons(LIVING, new Map());
    expect(rows.length).toBe(LIVING.schedule.length);
    expect(rows[0].lesson.id).toBe(LIVING.schedule[0].id);
    expect(rows[0].n).toBe(1);
    expect(orderedLessons(LIVING, new Map(), { order: 'newest' })[0].lesson.id).toBe(LIVING.schedule[LIVING.schedule.length - 1].id);
    const az = orderedLessons(LIVING, new Map(), { order: 'az' }).map((x) => x.lesson.title);
    const za = orderedLessons(LIVING, new Map(), { order: 'za' }).map((x) => x.lesson.title);
    expect(za[0]).toBe(az[az.length - 1]);
  });

  it('the pictures lead (DR-1686): the carousel, then the lessons, the latest Living Lesson on top (DR-1808)', () => {
    act(() => root.render(<LearnStudioPreview courses={COURSES} onOpenLesson={vi.fn()} onExit={vi.fn()} ownerDevice />));
    const list = container.querySelector('[data-testid="lessons-in-order"]');
    expect(list).toBeTruthy();
    // Darrell 2026-11-26: "More images at the top of the app." The carousel is first, the lessons right after it.
    const hero = container.querySelector('.ls-hero');
    expect(hero).toBeTruthy();
    expect(hero.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const search = container.querySelector('.ls-top');
    expect(hero.compareDocumentPosition(search) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(container.querySelector('[data-testid="inorder-course"]').value).toBe('living-lessons');
    const rows = container.querySelectorAll('.ls-inorder-row');
    expect(rows.length).toBe(FIRST_ROWS);
    // Unpicked, the list opens on the latest lesson (DR-1808); lesson 1 is one pick away (In order).
    expect(rows[0].getAttribute('data-testid')).toBe(`inorder-${LIVING.schedule[LIVING.schedule.length - 1].id}`);
    // DR-1669: the prototype banner is gone; nothing on the home calls the new look a prototype.
    expect(container.textContent).not.toMatch(/prototype/i);
  });

  it('Show all lists every lesson; Newest first puts the last lesson on top', () => {
    act(() => root.render(<LearnStudioPreview courses={COURSES} onOpenLesson={vi.fn()} onExit={vi.fn()} ownerDevice />));
    click(container.querySelector('[data-testid="inorder-all"]'));
    expect(container.querySelectorAll('.ls-inorder-row').length).toBe(LIVING.schedule.length);
    pick(container.querySelector('[data-testid="inorder-order"]'), 'newest');
    expect(container.querySelector('.ls-inorder-row').getAttribute('data-testid')).toBe(`inorder-${LIVING.schedule[LIVING.schedule.length - 1].id}`);
  });

  it('the last choices are kept (DR-1772): Newest first and the course picked hold after the list is opened again', () => {
    act(() => root.render(<LearnStudioPreview courses={COURSES} onOpenLesson={vi.fn()} onExit={vi.fn()} ownerDevice />));
    pick(container.querySelector('[data-testid="inorder-order"]'), 'newest');
    const last = `inorder-${LIVING.schedule[LIVING.schedule.length - 1].id}`;
    expect(container.querySelector('.ls-inorder-row').getAttribute('data-testid')).toBe(last);
    act(() => root.unmount());
    root = createRoot(container);
    act(() => root.render(<LearnStudioPreview courses={COURSES} onOpenLesson={vi.fn()} onExit={vi.fn()} ownerDevice />));
    expect(container.querySelector('[data-testid="inorder-order"]').value).toBe('newest');
    expect(container.querySelector('.ls-inorder-row').getAttribute('data-testid')).toBe(last);
  });

  it('a kept order a course does not offer falls back to the default (newest first, DR-1808), and a kept course that is gone falls back to the first', () => {
    window.localStorage.setItem('poetech.learn.lessonOrder.v1', JSON.stringify({ 'living-lessons': 'no-such-order' }));
    window.localStorage.setItem('ls-view:lesson-course', 'no-such-course');
    act(() => root.render(<LearnStudioPreview courses={COURSES} onOpenLesson={vi.fn()} onExit={vi.fn()} ownerDevice />));
    expect(container.querySelector('[data-testid="inorder-order"]').value).toBe('newest');
    expect(container.querySelector('[data-testid="inorder-course"]').value).toBe('living-lessons');
  });

  // DR-1775: "The sorter is still at the bottom of the pages?!... Why would it ever?!"
  it('in Pictures the sorter is above the pictures, never after them', () => {
    window.localStorage.setItem('ls-view:lesson-view-2', 'pictures');
    act(() => root.render(<LearnStudioPreview courses={COURSES} onOpenLesson={vi.fn()} onExit={vi.fn()} ownerDevice />));
    const order = container.querySelector('[data-testid="inorder-order"]');
    const pics = container.querySelector('[data-testid="inorder-pictures"]');
    expect(order && pics).toBeTruthy();
    expect(order.compareDocumentPosition(pics) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('one tap on a row opens that lesson in the new look (owner device); elsewhere it opens the classic reader', () => {
    const onOpenLesson = vi.fn();
    act(() => root.render(<LearnStudioPreview courses={COURSES} onOpenLesson={onOpenLesson} onExit={vi.fn()} ownerDevice />));
    click(container.querySelector('.ls-inorder-row'));
    expect(onOpenLesson).not.toHaveBeenCalled();
    expect(container.querySelector('.le-root')).toBeTruthy();
    act(() => root.unmount());
    root = createRoot(container);
    act(() => root.render(<LearnStudioPreview courses={COURSES} onOpenLesson={onOpenLesson} onExit={vi.fn()} ownerDevice={false} />));
    click(container.querySelector('.ls-inorder-row'));
    expect(onOpenLesson).toHaveBeenCalledWith('living-lessons', LIVING.schedule[LIVING.schedule.length - 1].id);
  });
});
