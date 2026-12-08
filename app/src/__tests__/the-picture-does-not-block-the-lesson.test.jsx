// @vitest-environment jsdom
// =============================================================================
// THE PICTURE DOES NOT BLOCK THE LESSON (DR-1809)
// =============================================================================
// Darrell 2026-12-08, on a Child reading with the voice on: "the picture
// blocks the lessons now". The picture pinned itself over the words for the
// Child and Youth readings, and its switch sat in the lower bar, out of sight.
// Both cases below fail on the code before this record.
// =============================================================================
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import LessonExperience from '../components/learn-studio/LessonExperience.jsx';
import LESSON from '../lib/living-lessons/ll338-not-with-eyeservice.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const RECORD = { courseKey: 'living-lessons', image: { src: '/pictures/x.webp', alt: 'A picture' } };
let container, root;

const fakeNarrator = (opts) => ({
  load() {},
  play: () => opts.onState({ status: 'playing', segmentIndex: 0 }),
  pause: () => opts.onState({ status: 'paused', segmentIndex: 0 }),
  resume: () => opts.onState({ status: 'playing', segmentIndex: 0 }),
  stop: () => opts.onState({ status: 'idle', segmentIndex: 0 }),
  setRate() {},
});

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const readChildAloud = () => {
  act(() =>
    root.render(
      <LessonExperience lesson={LESSON} record={RECORD} onExit={vi.fn()} createNarrator={fakeNarrator} initialMode="read" initialLevel="child" />,
    ),
  );
  act(() => container.querySelector('[aria-label="Read Aloud from this page"]').click());
};
const hero = () => container.querySelector('[data-testid="le-read-hero"]');

describe('the picture while the voice reads (DR-1809)', () => {
  it('does not pin itself over a Child reading', () => {
    readChildAloud();
    expect(hero()).toBeTruthy();
    expect(hero().getAttribute('data-pinned')).toBeNull();
  });

  it('pins and lets go from a Picture chip beside Auto-scroll', () => {
    readChildAloud();
    const chip = container.querySelector('.le-narrate [data-testid="le-pin-picture-dock"]');
    expect(chip).toBeTruthy();
    expect(chip.getAttribute('aria-pressed')).toBe('false');
    act(() => chip.click());
    expect(hero().getAttribute('data-pinned')).toBe('true');
    act(() => container.querySelector('.le-narrate [data-testid="le-pin-picture-dock"]').click());
    expect(hero().getAttribute('data-pinned')).toBeNull();
  });

  it('is at most a fifth of the screen tall when pinned', () => {
    const css = readFileSync('src/components/learn-studio/lesson-experience.css', 'utf8');
    const rule = css.slice(css.indexOf('.le-read-hero--pinned .le-read-hero-img'));
    expect(rule.slice(0, rule.indexOf('}'))).toMatch(/max-height:\s*20vh/);
  });
});
