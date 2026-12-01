// @vitest-environment jsdom
// =============================================================================
// The church channel stays inside the church app, and a story can fill the screen
// =============================================================================
// Darrell 2026-12-01, on the Kids Zone theater: "The church channel should stay
// inside the church app!!!!!!!!! Obviously!!!!!", "The link leaves", and "the
// story needs an option to be full-screen so all of the lesson can be watched
// and so can the words on one screen". Copy and behavior are tested together:
// WATCH is pressed and the door's own Watch is what opens; Full screen is
// pressed and the same page is laid over the screen with its words.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import YouthZone from '../components/YouthZone.jsx';
import Storybook from '../components/kids/Storybook.jsx';
import { COLG_DEFAULT_CHURCH } from '../lib/default-church.js';
import { subscribeChurchHomeSection } from '../lib/church-home-section.js';

vi.mock('../lib/engagement-sync.js', () => ({
  uploadTriviaAnswer: vi.fn(async () => ({})),
  sendMessage: vi.fn(async () => ({})),
  subscribeMessages: vi.fn(() => () => {}),
  getActiveQuestion: vi.fn(async () => null),
  getRecentQuestions: vi.fn(async () => []),
  chooseTriviaSource: vi.fn(() => ({ mode: 'anchor' })),
  checkQuestionFidelity: vi.fn(() => ({ ok: true })),
  retractQuestion: vi.fn(async () => ({})),
}));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const MON = new Date('2026-11-16T15:00:00Z');
const loadVerse = async (ref) => `Words of ${ref} for the test.`;
const flush = () =>
  act(async () => {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  });

let container, root;
beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  window.localStorage.clear();
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});
const q = (sel) => container.querySelector(sel);
const click = (el) => act(() => el.click());
const zone = (props = {}) =>
  act(() => {
    root.render(createElement(YouthZone, { church: COLG_DEFAULT_CHURCH, now: MON, loadVerse, fetchRecords: async () => [], ...props }));
  });

describe('the church channel', () => {
  it('PROVEN-TO-CATCH: in the Kids theater WATCH opens the door’s own Watch and is not a link out', () => {
    const views = [];
    const asked = [];
    const stop = subscribeChurchHomeSection((s) => asked.push(s));
    zone({ setChurchView: (v) => views.push(v), initialDoor: 'kids' });
    click(q('[data-testid="tile-theater"]'));
    const watch = q('[data-testid="theater-channel"]');
    expect(watch.tagName).toBe('BUTTON');
    expect(watch.getAttribute('href')).toBeNull();
    click(watch);
    stop();
    expect(views).toEqual(['home']);
    expect(asked).toEqual(['worship']);
  });

  it('in the Teens zone the channel opens the same Watch', () => {
    const views = [];
    zone({ setChurchView: (v) => views.push(v), initialDoor: 'teens' });
    click(q('[data-testid="kids-tab-events"]'));
    const open = q('[data-testid="youth-channel"]');
    expect(open.tagName).toBe('BUTTON');
    click(open);
    expect(views).toEqual(['home']);
  });

  it('a zone mounted with no way to the Watch tab keeps the outside link, so the row is never dead', () => {
    zone({ initialDoor: 'kids' });
    click(q('[data-testid="tile-theater"]'));
    expect(q('[data-testid="theater-channel"]').getAttribute('href')).toBe(COLG_DEFAULT_CHURCH.media.youtube);
  });
});

describe('a story fills the screen', () => {
  const book = async () => {
    act(() => {
      root.render(createElement(Storybook, { bookId: 'jonah', loadVerse }));
    });
    await flush();
  };

  it('opens as a page in the page, with a Full screen button', async () => {
    await book();
    expect(q('[data-testid="storybook"]').getAttribute('data-full')).toBe('false');
    expect(q('[data-testid="storybook-full"]').textContent).toContain('Full screen');
  });

  it('PROVEN-TO-CATCH: Full screen lays the same page over the screen with its picture, its words and the page turns', async () => {
    await book();
    const page = q('[data-testid="storybook"]').getAttribute('data-page');
    click(q('[data-testid="storybook-full"]'));
    const story = q('[data-testid="storybook"]');
    expect(story.getAttribute('data-full')).toBe('true');
    expect(story.classList.contains('kz-full')).toBe(true);
    expect(story.getAttribute('data-page')).toBe(page);
    expect(story.querySelector('.kz-scene')).toBeTruthy();
    expect(story.querySelector('[data-testid="storybook-verse"], .kz-v')).toBeTruthy();
    expect(story.querySelector('[data-testid="storybook-next"]').closest('.kz-full-hide')).toBeNull();
    expect(story.querySelector('[data-testid="storybook-read-to-me"]').closest('.kz-full-hide')).toBeNull();
    expect(document.body.style.overflow).toBe('hidden');
    expect(q('[data-testid="storybook-full"]').textContent).toContain('Leave full screen');
  });

  it('turning the page keeps the screen full, and both the button and Escape leave it', async () => {
    await book();
    click(q('[data-testid="storybook-full"]'));
    click(q('[data-testid="storybook-next"]'));
    await flush();
    expect(q('[data-testid="storybook"]').getAttribute('data-full')).toBe('true');
    click(q('[data-testid="storybook-full"]'));
    expect(q('[data-testid="storybook"]').getAttribute('data-full')).toBe('false');
    expect(document.body.style.overflow).toBe('');
    click(q('[data-testid="storybook-full"]'));
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(q('[data-testid="storybook"]').getAttribute('data-full')).toBe('false');
  });
});
