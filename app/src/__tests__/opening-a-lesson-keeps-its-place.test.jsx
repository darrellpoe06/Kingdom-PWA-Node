// @vitest-environment jsdom
// =============================================================================
// OPENING A LESSON NEVER ERASES ITS PLACE (DR-1780)
// =============================================================================
// Darrell 2026-12-01, Pastor Darby paused at ~8:49 (paragraph 19 of 23), opened
// again at ~0:00: "Reader didn't let me pick up where I was..... why?!" The
// player wrote its starting sentence (0) over the saved place on every open.
// =============================================================================
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import LessonExperience from '../components/learn-studio/LessonExperience.jsx';
import LESSON from '../lib/living-lessons/ll338-not-with-eyeservice.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const KEY = `poe-lesson-experience:${LESSON.id}:adult`;
let container, root;
beforeEach(() => {
  window.speechSynthesis = {
    speaking: false,
    pending: false,
    paused: false,
    speak() {},
    cancel() {},
    pause() {},
    resume() {},
    getVoices: () => [],
    addEventListener() {},
    removeEventListener() {},
    onvoiceschanged: null,
  };
  window.SpeechSynthesisUtterance = class {
    constructor(t) {
      this.text = t;
    }
  };
  window.localStorage.clear();
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const open = () => act(() => root.render(<LessonExperience lesson={LESSON} record={null} onExit={vi.fn()} />));
const close = () => {
  act(() => root.unmount());
  root = createRoot(container);
};
const note = () => container.querySelector('[data-testid="le-resume-note"]');

describe('the saved place survives every open', () => {
  it('opening keeps the place, and a second open still offers it', () => {
    window.localStorage.setItem(KEY, '20');
    open();
    expect(window.localStorage.getItem(KEY)).toBe('20');
    expect(note()).toBeTruthy();
    expect(note().textContent).not.toMatch(/~0:00/);
    close();
    open();
    expect(window.localStorage.getItem(KEY)).toBe('20');
    expect(note()).toBeTruthy();
  });
  it('a lesson never begun writes nothing on open', () => {
    open();
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });
});

describe('chapters inside the reader', () => {
  it('the reader bar opens the lesson’s chapters, and a tap closes the list', async () => {
    const { PV_DARBY_MSGS_3 } = await import('../lib/prophetic-voices/darby-3.js');
    const willie = PV_DARBY_MSGS_3.find((m) => m.id === 'pv-darby-willie-lynch-syndrome');
    act(() => root.render(<LessonExperience lesson={willie} record={null} onExit={vi.fn()} initialMode="read" />));
    const toggle = container.querySelector('[data-testid="le-read-chapters-toggle"]');
    expect(toggle).toBeTruthy();
    expect(container.querySelector('[data-testid="le-read-chapters"]')).toBeNull();
    act(() => toggle.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    const list = container.querySelector('[data-testid="le-read-chapters"]');
    expect(list).toBeTruthy();
    const items = [...list.querySelectorAll('button')].map((b) => b.textContent);
    expect(items.length).toBeGreaterThanOrEqual(2);
    expect(items.join(' ')).toMatch(/LIGHTER GIRL/i);
    act(() => list.querySelectorAll('button')[0].dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(container.querySelector('[data-testid="le-read-chapters"]')).toBeNull();
  });
});
