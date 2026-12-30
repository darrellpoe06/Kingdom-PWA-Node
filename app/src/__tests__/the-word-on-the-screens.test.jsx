// DR-2268. Darrell, 2026-12-23: "We also need to be able to project the Word on
// the screens in the church... choose between slides and the actual Word".
// Each test is a situation from docs/02-modules/PROJECT-THE-WORD.md.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { __setBibleFetcher } from '../lib/bible-kjv.js';
import { parsePassage, pageVerses, loadPassage } from '../lib/project-word.js';
import AudienceSlide from '../components/AudienceSlide.jsx';
import AudienceWindow from '../components/AudienceWindow.jsx';
import ProjectWord from '../components/ProjectWord.jsx';
import Presenter from '../components/Presenter.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const PUBLIC = join(__dirname, '../../public');
const fromDisk = async (url) => {
  const body = readFileSync(join(PUBLIC, String(url).replace(/^.*?bible\//, 'bible/')), 'utf8');
  return { ok: true, json: async () => JSON.parse(body), text: async () => body };
};

// One browser's channel: every window but the sender hears it.
const rooms = new Set();
class Channel extends EventTarget {
  constructor() {
    super();
    rooms.add(this);
  }
  postMessage(data) {
    for (const r of rooms) if (r !== this) r.dispatchEvent(Object.assign(new Event('message'), { data }));
  }
  close() {
    rooms.delete(this);
  }
}

let roots = [];
const mount = (C, props = {}) => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  act(() => root.render(createElement(C, props)));
  roots.push([root, host]);
  return host;
};
const $ = (host, id) => host.querySelector(`[data-testid="${id}"]`);
const settle = () =>
  act(async () => {
    for (let i = 0; i < 8; i += 1) await new Promise((r) => setTimeout(r, 5));
  });
const tap = (el) => act(() => el.click());
const button = (host, words) => [...host.querySelectorAll('button')].find((b) => b.textContent.trim() === words);
const ask = async (host, passage) => {
  const box = $(host, 'word-passage');
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box, passage);
    box.dispatchEvent(new Event('input', { bubbles: true }));
  });
  tap($(host, 'word-show'));
  await settle();
};

beforeEach(() => {
  window.localStorage.clear();
  vi.stubGlobal('BroadcastChannel', Channel);
  __setBibleFetcher(fromDisk);
});
afterEach(() => {
  roots.forEach(([r, h]) => {
    act(() => r.unmount());
    h.remove();
  });
  roots = [];
  rooms.clear();
  __setBibleFetcher(null);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('a passage is named the way it is said', () => {
  it('a verse, a run of verses, a whole chapter, a one-chapter book', () => {
    expect(parsePassage('John 3:16')).toEqual({ book: 'John', chapter: 3, from: 16, to: 16 });
    expect(parsePassage('john 3:16\u201318')).toEqual({ book: 'John', chapter: 3, from: 16, to: 18 });
    expect(parsePassage('Psalm 23')).toMatchObject({ chapter: 23, from: 1, to: null });
    expect(parsePassage('Jude 6')).toMatchObject({ book: 'Jude', chapter: 1, from: 6, to: 6 });
    expect(parsePassage('John 99')).toBe(null);
    expect(parsePassage('nonsense')).toBe(null);
  });
  it('every word of the passage goes up, verbatim, and no verse is cut', async () => {
    for (const edition of ['kjv', 'web']) {
      const got = await loadPassage('Matthew 24', { edition });
      const words = got.slides.flatMap((s) => s.verses.map((v) => v.parts.map((p) => p.text).join('')));
      const file = JSON.parse(readFileSync(join(PUBLIC, `bible/${edition}/Matthew.json`), 'utf8')).chapters[23];
      expect(words).toEqual(file);
    }
    const long = { v: 1, text: 'x'.repeat(900) };
    expect(pageVerses([long, { v: 2, text: 'y' }])).toEqual([[long], [{ v: 2, text: 'y' }]]);
  });
  it('the words of Jesus are marked to the last word (Matthew 24:37, WEB)', async () => {
    const got = await loadPassage('Matthew 24:37', { edition: 'web' });
    const his = got.slides[0].verses[0].parts
      .filter((p) => p.voice === 'jesus')
      .map((p) => p.text)
      .join('');
    expect(his).toMatch(/Son of Man be\.?$/);
  });
});

describe('from the Scripture page to the wall', () => {
  const open = async (passage = 'John 3:16') => {
    const wall = mount(AudienceWindow);
    const desk = mount(ProjectWord, { passage });
    tap($(desk, 'project-word-open'));
    await settle();
    return { wall, desk };
  };
  it('what is being read goes up; next, blank and show again follow the operator', async () => {
    const { wall, desk } = await open('Matthew 24');
    expect($(wall, 'word-slide').textContent).toContain('Matthew 24:1');
    tap($(desk, 'word-next'));
    const second = $(desk, 'word-at').textContent.replace(/ \(.*/, '');
    expect($(wall, 'word-slide').textContent).toContain(second);
    tap(button(desk, 'Blank'));
    expect($(wall, 'word-slide')).toBe(null);
    tap(button(desk, 'Show again'));
    expect($(wall, 'word-slide').textContent).toContain(second);
  });
  it('a mistyped passage says so to the operator and leaves the wall alone', async () => {
    const { wall, desk } = await open();
    await ask(desk, 'Jhon 3:99999');
    expect(desk.querySelector('[role="alert"]').textContent).toMatch(/not a passage/);
    await ask(desk, 'John 3:99');
    expect(desk.querySelector('[role="alert"]').textContent).toBe('John 3 has 36 verses.');
    expect($(wall, 'word-slide').textContent).toContain('John 3:16');
  });
  it('the preacher turns to another passage; only that one is up', async () => {
    const { wall, desk } = await open();
    await ask(desk, 'Psalm 23:1');
    expect($(wall, 'word-slide').textContent).toMatch(/Psalms? 23:1/);
    expect($(wall, 'word-slide').textContent).toContain('my shepherd');
  });
  it('a wall opened late, or refreshed, catches up by itself', async () => {
    const desk = mount(ProjectWord, { passage: 'John 3:16' });
    tap($(desk, 'project-word-open'));
    await settle();
    const wall = mount(AudienceWindow);
    expect($(wall, 'word-slide').textContent).toContain('John 3:16');
    expect(desk.textContent).toContain('On the screen now.');
  });
  it('a blocked window is said, with what to do', async () => {
    vi.spyOn(window, 'open').mockReturnValue(null);
    const { desk } = await open();
    tap($(desk, 'project-word-screen'));
    expect(desk.textContent).toContain('Allow pop-ups');
  });
  it('one tablet, no second screen: the Word fills it and the controls are not on the wall', async () => {
    const { wall, desk } = await open();
    tap($(desk, 'project-word-here'));
    expect($($(desk, 'word-here').parentElement, 'word-slide').textContent).toContain('John 3:16');
    expect(wall.querySelectorAll('input, select').length).toBe(0);
  });
  it('done: the wall goes to the holding slide, not left on a verse', async () => {
    const { wall, desk } = await open();
    tap(button(desk, 'Done'));
    expect($(wall, 'word-slide')).toBe(null);
  });
});

describe('slides or the Word, in the presenter', () => {
  const deck = {
    id: 'deck',
    title: 'The message',
    scenes: ['First point', 'Second point', 'Third point'].map((title, i) => ({
      id: `s${i}`,
      indexLabel: `${i + 1}`,
      audience: { title },
      notes: [{ kind: 'body', heading: 'Note', body: 'SPEAKER ONLY' }],
    })),
  };
  it('switch to a passage and back: the deck is where it was left, and the clicker walks what is up', async () => {
    const wall = mount(AudienceWindow);
    const desk = mount(Presenter, { presentable: deck });
    tap(desk.querySelector('[aria-label="Next"]'));
    expect(wall.textContent).toContain('Second point');
    tap(button(desk, 'The Word'));
    expect(wall.textContent).toContain('Second point'); // nothing changes until a passage is shown
    await ask(desk, 'Matthew 24');
    expect($(wall, 'word-slide').textContent).toContain('Matthew 24:1');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown' })));
    expect($(wall, 'word-slide').textContent).not.toContain('Matthew 24:1\u2013');
    tap(button(desk, 'Slides'));
    expect($(wall, 'word-slide')).toBe(null);
    expect(wall.textContent).toContain('Second point');
    tap(button(desk, 'The Word'));
    expect($(wall, 'word-slide')).toBeTruthy();
    expect(wall.textContent).not.toContain('SPEAKER ONLY');
  });
});

describe('the screen', () => {
  it('draws the passage in the dark-page red, and an ordinary slide as before', async () => {
    const got = await loadPassage('John 3:16', { edition: 'kjv' });
    const host = mount(AudienceSlide, { slide: got.slides[0] });
    expect($(host, 'word-slide').getAttribute('style')).toContain('--voice-red: #FF6161');
    expect(mount(AudienceSlide, { slide: { title: 'A slide' } }).querySelector('h1').textContent).toBe('A slide');
  });
});

describe('a verse too long for the wall', () => {
  it('is drawn smaller until all of it shows, and only on a wall', async () => {
    const got = await loadPassage('Esther 8:9', { edition: 'kjv' });
    // The page's own layout, stood in for: the words are as tall as their size says.
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function rect() {
      if (this.hasAttribute('data-wall')) return { top: 0, bottom: 700, height: 700 };
      const fit = Number(this.style.getPropertyValue('--fit') || 1);
      return { top: 50, bottom: 50 + 1000 * fit, height: 1000 * fit };
    });
    const wall = mount(AudienceWindow);
    act(() => new Channel().postMessage(got.slides[0]));
    const fitted = Number($(wall, 'word-slide').style.getPropertyValue('--fit'));
    expect(50 + 1000 * fitted).toBeLessThanOrEqual(676);
    expect($(mount(AudienceSlide, { slide: got.slides[0] }), 'word-slide').style.getPropertyValue('--fit')).toBe('1');
  });
});
